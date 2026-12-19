import { Router } from 'express';
import { areConnected, one, q, transaction } from '../db.js';
import { requireAuth, USER_CARD } from '../auth.js';
import { HttpError } from '../http.js';
import { createNotification } from '../notify.js';

export const posts = Router();
posts.use(requireAuth);

const text = (value) => String(value ?? '').trim();

// LinkedIn's six reactions, in the order of the popup over the Like button
const REACTIONS = ['like', 'celebrate', 'support', 'love', 'insightful', 'funny'];

// a picture chosen on the computer comes as a data URL; about 2 MB of picture at most
const MAX_IMAGE_LENGTH = 3_000_000;

// ---------- helpers ----------

// A row from the posts table has only author_id. The card also needs the author,
// the counts and "did I like it / is it mine", so we load them with a few small queries.
async function postView(row, meId) {
  const author = await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [row.author_id]);
  const likes = await q('SELECT user_id, type FROM post_likes WHERE post_id = $1', [row.id]);
  const comments = await one('SELECT count(*)::int AS n FROM comments WHERE post_id = $1', [row.id]);
  const myLike = likes.find((like) => like.user_id === meId);

  // the up to 3 icons next to the count: the most used reactions first
  const counts = {};
  for (const like of likes) counts[like.type] = (counts[like.type] ?? 0) + 1;
  const topReactions = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 3);

  // "• You", "• 1st" (connected) or "• 2nd" after the author's name
  let degree = '2nd';
  if (row.author_id === meId) degree = 'you';
  else if (await areConnected(meId, row.author_id)) degree = '1st';

  return {
    id: row.id,
    text: row.text,
    imageUrl: row.image_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    author,
    likesCount: likes.length,
    likedByMe: Boolean(myLike),
    myReaction: myLike ? myLike.type : null,
    topReactions,
    degree,
    commentsCount: comments.n,
    mine: row.author_id === meId,
  };
}

async function commentView(row, meId) {
  const author = await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [row.author_id]);
  return { id: row.id, postId: row.post_id, text: row.text, createdAt: row.created_at, author, mine: row.author_id === meId };
}

async function findPost(id) {
  const row = Number.isInteger(Number(id)) ? await one('SELECT * FROM posts WHERE id = $1', [Number(id)]) : null;
  if (!row) throw new HttpError(404, 'Post not found');
  return row;
}

// text or image, at least one (docs/tz.md §3.10). Text up to 3000 characters, like LinkedIn
function postForm(body) {
  const form = { text: text(body.text), imageUrl: text(body.imageUrl) };
  const errors = {};
  if (!form.text && !form.imageUrl) errors.text = 'Write some text or add an image';
  if (form.text.length > 3000) errors.text = 'Keep it under 3000 characters';
  // a link, or a picture uploaded from the computer (data:image/...)
  const isLink = /^https?:\/\//.test(form.imageUrl);
  const isUpload = /^data:image\/(png|jpeg|webp|gif);base64,/.test(form.imageUrl);
  if (form.imageUrl && !isLink && !isUpload) errors.imageUrl = 'Image link must start with http:// or https://';
  if (form.imageUrl.length > MAX_IMAGE_LENGTH) errors.imageUrl = 'This picture is too big. Choose one under 2 MB';
  if (Object.keys(errors).length) throw new HttpError(400, errors.text ?? errors.imageUrl, errors);
  return form;
}

// ---------- posts ----------

// everyone's posts, newest first (sorted here, not on the page)
posts.get('/', async (req, res) => {
  const rows = await q('SELECT * FROM posts ORDER BY created_at DESC');
  const list = [];
  for (const row of rows) list.push(await postView(row, req.userId));
  res.json(list);
});

posts.post('/', async (req, res) => {
  const form = postForm(req.body);
  const row = await one('INSERT INTO posts (author_id, text, image_url) VALUES ($1, $2, $3) RETURNING *',
    [req.userId, form.text, form.imageUrl]);
  res.status(201).json(await postView(row, req.userId));
});

// only the author can edit; updated_at changes so the page shows "• Edited"
posts.put('/:id', async (req, res) => {
  const post = await findPost(req.params.id);
  if (post.author_id !== req.userId) throw new HttpError(403, 'Not your post');
  const form = postForm(req.body);
  const row = await one('UPDATE posts SET text = $1, image_url = $2, updated_at = now() WHERE id = $3 RETURNING *',
    [form.text, form.imageUrl, post.id]);
  res.json(await postView(row, req.userId));
});

// only the author can delete. Its comments, likes and notifications go too (ON DELETE CASCADE in schema.sql)
posts.delete('/:id', async (req, res) => {
  const post = await findPost(req.params.id);
  if (post.author_id !== req.userId) throw new HttpError(403, 'Not your post');
  await q('DELETE FROM posts WHERE id = $1', [post.id]);
  res.json({ ok: true });
});

// ---------- likes ----------

// one button for all reactions. body.type is the reaction (default 'like').
// Not reacted yet -> add it; the same reaction again -> take it back; another one -> switch to it.
// The like and its notification change together in one transaction.
posts.post('/:id/like', async (req, res) => {
  const post = await findPost(req.params.id);
  const type = req.body?.type ?? 'like';
  if (!REACTIONS.includes(type)) throw new HttpError(400, 'Unknown reaction');

  const reaction = await transaction(async (db) => {
    const old = await one('SELECT type FROM post_likes WHERE post_id = $1 AND user_id = $2', [post.id, req.userId], db);
    if (old && old.type === type) {
      await q('DELETE FROM post_likes WHERE post_id = $1 AND user_id = $2', [post.id, req.userId], db);
      await q("DELETE FROM notifications WHERE type = 'like' AND post_id = $1 AND from_user_id = $2", [post.id, req.userId], db);
      return null;
    }
    if (old) {
      // only the reaction changes; the author already got a notification for the first one
      await q('UPDATE post_likes SET type = $3 WHERE post_id = $1 AND user_id = $2', [post.id, req.userId, type], db);
      return type;
    }
    await q('INSERT INTO post_likes (post_id, user_id, type) VALUES ($1, $2, $3)', [post.id, req.userId, type], db);
    await createNotification({ userId: post.author_id, type: 'like', fromUserId: req.userId, postId: post.id }, db);
    return type;
  });
  const count = await one('SELECT count(*)::int AS n FROM post_likes WHERE post_id = $1', [post.id]);
  res.json({ liked: reaction !== null, reaction, likesCount: count.n });
});

// ---------- comments ----------

// oldest first, like a conversation
posts.get('/:id/comments', async (req, res) => {
  const post = await findPost(req.params.id);
  const rows = await q('SELECT * FROM comments WHERE post_id = $1 ORDER BY created_at, id', [post.id]);
  const list = [];
  for (const row of rows) list.push(await commentView(row, req.userId));
  res.json(list);
});

posts.post('/:id/comments', async (req, res) => {
  const post = await findPost(req.params.id);
  const body = text(req.body.text);
  if (!body) throw new HttpError(400, 'Write a comment first', { text: 'Write a comment first' });
  if (body.length > 1250) throw new HttpError(400, 'Keep it under 1250 characters', { text: 'Keep it under 1250 characters' });

  const row = await transaction(async (db) => {
    const comment = await one('INSERT INTO comments (post_id, author_id, text) VALUES ($1, $2, $3) RETURNING *', [post.id, req.userId, body], db);
    await createNotification({ userId: post.author_id, type: 'comment', fromUserId: req.userId, postId: post.id }, db);
    return comment;
  });
  res.status(201).json(await commentView(row, req.userId));
});

// only the comment's author can delete it (there is no editing of comments)
posts.delete('/:id/comments/:commentId', async (req, res) => {
  const post = await findPost(req.params.id);
  const id = Number(req.params.commentId);
  const comment = Number.isInteger(id) ? await one('SELECT * FROM comments WHERE id = $1 AND post_id = $2', [id, post.id]) : null;
  if (!comment) throw new HttpError(404, 'Comment not found');
  if (comment.author_id !== req.userId) throw new HttpError(403, 'Not your comment');
  await q('DELETE FROM comments WHERE id = $1', [comment.id]);
  res.json({ ok: true });
});
