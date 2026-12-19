import { Router } from 'express';
import { areConnected, one, q, transaction } from '../db.js';
import { requireAuth, USER_CARD } from '../auth.js';
import { HttpError, validate } from '../http.js';
import { createNotification } from '../notify.js';
import {
  commentSchema, documentSchema, eventSchema, jobPostSchema, pollSchema, postSchema, repostSchema,
} from '../schemas.js';

export const posts = Router();
posts.use(requireAuth);

// LinkedIn's six reactions, in the order of the popup over the Like button
const REACTIONS = ['like', 'celebrate', 'support', 'love', 'insightful', 'funny'];

// how many posts the feed gets at once; the page asks for the next ones while you scroll
const PAGE_SIZE = 10;

// ---------- helpers ----------

// The post window's extra tools. Each returns null when the post doesn't have it.

function eventView(row) {
  if (!row.event_title) return null;
  return { title: row.event_title, startsAt: row.event_starts_at, place: row.event_place };
}

async function jobView(row) {
  if (!row.job_id) return null;
  const job = await one('SELECT id, title, company, location, type FROM jobs WHERE id = $1', [row.job_id]);
  return job ?? null;
}

// the answers with their vote counts, my vote, and whether the poll has ended
async function pollView(row, meId) {
  if (!row.poll_question) return null;
  const options = await q('SELECT id, text FROM poll_options WHERE post_id = $1 ORDER BY id', [row.id]);
  const votes = await q('SELECT user_id, option_id FROM poll_votes WHERE post_id = $1', [row.id]);
  const mine = votes.find((vote) => vote.user_id === meId);
  return {
    question: row.poll_question,
    endsAt: row.poll_ends_at,
    ended: new Date(row.poll_ends_at) < new Date(),
    totalVotes: votes.length,
    myVote: mine ? mine.option_id : null,
    options: options.map((option) => ({
      id: option.id,
      text: option.text,
      votes: votes.filter((vote) => vote.option_id === option.id).length,
    })),
  };
}

function documentView(row) {
  if (!row.document_url) return null;
  return { url: row.document_url, name: row.document_name };
}

async function extras(row, meId) {
  return { event: eventView(row), job: await jobView(row), poll: await pollView(row, meId), document: documentView(row) };
}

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

  const follow = await one('SELECT 1 FROM follows WHERE follower_id = $1 AND followee_id = $2', [meId, row.author_id]);
  // a repost card counts the reposts of its original, so both cards show the same number
  const originalId = row.repost_of ?? row.id;
  const reposts = await one('SELECT count(*)::int AS n FROM posts WHERE repost_of = $1', [originalId]);
  // my quick repost (no text) of the original: the menu then offers "Undo repost"
  const myRepost = await one("SELECT id FROM posts WHERE repost_of = $1 AND author_id = $2 AND text = ''", [originalId, meId]);

  // a repost shows the original inside its card: who wrote it, the text and the picture
  // If the original is "Connections only" and I'm not one of them, I see the repost without it
  let repostOf = null;
  const original = row.repost_of ? await one('SELECT * FROM posts WHERE id = $1', [row.repost_of]) : null;
  if (original && await canSee(original, meId)) {
    const originalAuthor = await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [original.author_id]);
    repostOf = { id: original.id, text: original.text, imageUrl: original.image_url, createdAt: original.created_at, author: originalAuthor, ...(await extras(original, meId)) };
  }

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
    repostsCount: reposts.n,
    repostedByMe: Boolean(myRepost),
    repostOf,
    ...(await extras(row, meId)),
    visibility: row.visibility,
    commentsSetting: row.comments_setting,
    canComment: await canComment(row, meId),
    followingAuthor: Boolean(follow),
    mine: row.author_id === meId,
    // only public posts can be reposted (POST /:id/repost says the same)
    canRepost: (original ?? row).visibility === 'anyone',
  };
}

// "Comment settings": anyone, only the author's connections, or nobody
async function canComment(row, meId) {
  // "Off" closes comments for everyone, the author too (like LinkedIn)
  if (row.comments_setting === 'off') return false;
  if (row.author_id === meId) return true;
  if (row.comments_setting === 'connections') return areConnected(meId, row.author_id);
  return true;
}

// "Post to Connections only": the author and their connections see it, nobody else
async function canSee(row, meId) {
  if (row.visibility === 'anyone' || row.author_id === meId) return true;
  return areConnected(meId, row.author_id);
}

// parentId: null for a comment, the comment's id for a reply. likes: the thumbs on the comment
async function commentView(row, meId) {
  const author = await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [row.author_id]);
  const likes = await q('SELECT user_id FROM comment_likes WHERE comment_id = $1', [row.id]);
  return {
    id: row.id,
    postId: row.post_id,
    parentId: row.parent_id,
    text: row.text,
    createdAt: row.created_at,
    author,
    likesCount: likes.length,
    likedByMe: likes.some((like) => like.user_id === meId),
    mine: row.author_id === meId,
  };
}

// a post I may see, or 404. "Connections only" posts of strangers answer 404 too, as if they didn't exist:
// someone who can't see a post can't like it, comment on it or read its comments either
async function findPost(id, meId) {
  const postId = Number(id);
  const row = Number.isInteger(postId) && postId > 0 && postId < 2 ** 31
    ? await one('SELECT * FROM posts WHERE id = $1', [postId]) : null;
  if (!row || !(await canSee(row, meId))) throw new HttpError(404, 'Post not found');
  return row;
}

// text or image, at least one (docs/tz.md §3.10); a repost or a post with an event, job, poll or document
// may have neither. The rules for each field are in schemas.js
function postForm(body, { isRepost = false } = {}) {
  const form = validate(postSchema, body);
  if (!form.text && !form.imageUrl && !isRepost) {
    throw new HttpError(400, 'Write some text or add an image', { text: 'Write some text or add an image' });
  }
  return form;
}

// what the post window adds besides text and picture: kind = 'event' | 'job' | 'poll' | 'document' | ''
function extraForm(body) {
  const kind = String(body.kind ?? '').trim();
  if (kind === 'event') {
    const event = validate(eventSchema, body);
    return { kind, title: event.eventTitle, startsAt: event.eventStartsAt, place: event.eventPlace };
  }
  if (kind === 'job') {
    const job = validate(jobPostSchema, body);
    return {
      kind, title: job.jobTitle, company: job.jobCompany, location: job.jobLocation,
      type: job.jobType, employment: job.jobEmployment, level: job.jobLevel, description: job.jobDescription,
    };
  }
  if (kind === 'poll') {
    const poll = validate(pollSchema, body);
    const options = [poll.pollOption1, poll.pollOption2, poll.pollOption3, poll.pollOption4].filter(Boolean);
    return { kind, question: poll.pollQuestion, options, days: poll.pollDays };
  }
  if (kind === 'document') {
    const document = validate(documentSchema, body);
    return { kind, url: document.documentUrl, name: document.documentName };
  }
  if (kind) throw new HttpError(400, 'Unknown post type', { kind: 'Unknown post type' });
  return { kind };
}

// ---------- posts ----------

// the same rule as canSee, as SQL for a posts row called `alias`; $1 is my id
function visibleTo(alias) {
  return `(${alias}.visibility = 'anyone' OR ${alias}.author_id = $1
    OR EXISTS (SELECT 1 FROM connections c WHERE c.status = 'accepted'
      AND ((c.sender_id = $1 AND c.receiver_id = ${alias}.author_id) OR (c.sender_id = ${alias}.author_id AND c.receiver_id = $1))))`;
}

// The posts I may see, newest first, 10 at a time: ?offset=0 the first 10, ?offset=10 the next 10...
// The page loads more while you scroll (infinite scroll). hasMore = there are older posts left.
// "I may see": public posts, my own, and "Connections only" posts of my connections
posts.get('/', async (req, res) => {
  const offset = Math.max(0, Number.parseInt(req.query.offset, 10) || 0);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || PAGE_SIZE));
  // one extra row tells us whether there is another page
  // a repost counts only if I may see its original too (the original may have become "Connections only" later)
  const rows = await q(
    `SELECT * FROM posts p
     WHERE ${visibleTo('p')}
       AND (p.repost_of IS NULL OR EXISTS (SELECT 1 FROM posts o WHERE o.id = p.repost_of AND ${visibleTo('o')}))
     ORDER BY p.created_at DESC, p.id DESC
     LIMIT $2 OFFSET $3`,
    [req.userId, limit + 1, offset],
  );
  const list = [];
  for (const row of rows.slice(0, limit)) list.push(await postView(row, req.userId));
  res.json({ posts: list, hasMore: rows.length > limit });
});

posts.post('/', async (req, res) => {
  const extra = extraForm(req.body);
  // an event, job, poll or document is enough, even with no text
  const form = postForm(req.body, { isRepost: Boolean(extra.kind) });
  if (extra.kind) form.imageUrl = '';

  // the post and its job or poll answers go in together, or not at all
  const row = await transaction(async (client) => {
    let jobId = null;
    if (extra.kind === 'job') {
      const job = await client.query(
        'INSERT INTO jobs (title, company, location, type, description, employment_type, level) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
        [extra.title, extra.company, extra.location, extra.type, extra.description, extra.employment, extra.level],
      );
      jobId = job.rows[0].id;
    }
    const result = await client.query(
      `INSERT INTO posts (author_id, text, image_url, visibility, comments_setting,
         event_title, event_starts_at, event_place, job_id, poll_question, poll_ends_at, document_url, document_name)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *`,
      [
        req.userId, form.text, form.imageUrl, form.visibility, form.commentsSetting,
        extra.kind === 'event' ? extra.title : '', extra.kind === 'event' ? extra.startsAt : null, extra.kind === 'event' ? extra.place : '',
        jobId,
        extra.kind === 'poll' ? extra.question : '', extra.kind === 'poll' ? new Date(Date.now() + extra.days * 86_400_000) : null,
        extra.kind === 'document' ? extra.url : '', extra.kind === 'document' ? extra.name : '',
      ],
    );
    const post = result.rows[0];
    if (extra.kind === 'poll') {
      for (const option of extra.options) {
        await client.query('INSERT INTO poll_options (post_id, text) VALUES ($1, $2)', [post.id, option]);
      }
    }
    return post;
  });
  res.status(201).json(await postView(row, req.userId));
});

// "Repost": a new post of mine that shows the original inside it; text is my optional thoughts.
// Reposting a repost reposts its original, like LinkedIn
posts.post('/:id/repost', async (req, res) => {
  const post = await findPost(req.params.id, req.userId);
  const originalId = post.repost_of ?? post.id;
  const original = post.repost_of ? await findPost(post.repost_of, req.userId) : post;
  // a "Connections only" post stays with the author's connections: a repost would show it to everyone
  if (original.visibility !== 'anyone') throw new HttpError(403, 'Only public posts can be reposted');
  const thoughts = validate(repostSchema, req.body).text;
  // a quick repost (no text) happens once per post, like LinkedIn: a second click gives back the first one
  if (!thoughts) {
    const mine = await one("SELECT * FROM posts WHERE repost_of = $1 AND author_id = $2 AND text = ''", [originalId, req.userId]);
    if (mine) return res.json(await postView(mine, req.userId));
  }
  const row = await one('INSERT INTO posts (author_id, text, repost_of) VALUES ($1, $2, $3) RETURNING *', [req.userId, thoughts, originalId]);
  res.status(201).json(await postView(row, req.userId));
});

// a vote in a poll: { optionId }. Voting again moves my vote; an ended poll takes no votes
posts.post('/:id/vote', async (req, res) => {
  const post = await findPost(req.params.id, req.userId);
  if (!post.poll_question) throw new HttpError(400, 'This post has no poll');
  if (new Date(post.poll_ends_at) < new Date()) throw new HttpError(400, 'This poll has ended');
  const optionId = Number(req.body?.optionId);
  const option = Number.isInteger(optionId) ? await one('SELECT id FROM poll_options WHERE id = $1 AND post_id = $2', [optionId, post.id]) : null;
  if (!option) throw new HttpError(400, 'Choose one of the options');
  await q(
    'INSERT INTO poll_votes (post_id, user_id, option_id) VALUES ($1, $2, $3) ON CONFLICT (post_id, user_id) DO UPDATE SET option_id = $3',
    [post.id, req.userId, option.id],
  );
  res.json(await postView(post, req.userId));
});

// "Undo repost": deletes my quick repost of this post (or of its original)
posts.delete('/:id/repost', async (req, res) => {
  const post = await findPost(req.params.id, req.userId);
  const originalId = post.repost_of ?? post.id;
  await q("DELETE FROM posts WHERE repost_of = $1 AND author_id = $2 AND text = ''", [originalId, req.userId]);
  res.json({ reposted: false });
});

// only the author can edit; updated_at changes so the page shows "• Edited"
posts.put('/:id', async (req, res) => {
  const post = await findPost(req.params.id, req.userId);
  if (post.author_id !== req.userId) throw new HttpError(403, 'Not your post');
  // a repost keeps the original inside, and an event, job, poll or document stays as it was,
  // so those may have no text and no picture of their own
  const hasExtra = Boolean(post.event_title || post.job_id || post.poll_question || post.document_url);
  const form = postForm(req.body, { isRepost: Boolean(post.repost_of) || hasExtra });
  const row = await one(
    'UPDATE posts SET text = $1, image_url = $2, visibility = $3, comments_setting = $4, updated_at = now() WHERE id = $5 RETURNING *',
    [form.text, form.imageUrl, form.visibility, form.commentsSetting, post.id],
  );
  res.json(await postView(row, req.userId));
});

// only the author can delete. Its comments, likes and notifications go too (ON DELETE CASCADE in schema.sql)
posts.delete('/:id', async (req, res) => {
  const post = await findPost(req.params.id, req.userId);
  if (post.author_id !== req.userId) throw new HttpError(403, 'Not your post');
  await q('DELETE FROM posts WHERE id = $1', [post.id]);
  res.json({ ok: true });
});

// ---------- likes ----------

// one button for all reactions. body.type is the reaction (default 'like').
// Not reacted yet -> add it; the same reaction again -> take it back; another one -> switch to it.
// The like and its notification change together in one transaction.
posts.post('/:id/like', async (req, res) => {
  const post = await findPost(req.params.id, req.userId);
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
  const post = await findPost(req.params.id, req.userId);
  const rows = await q('SELECT * FROM comments WHERE post_id = $1 ORDER BY created_at, id', [post.id]);
  const list = [];
  for (const row of rows) list.push(await commentView(row, req.userId));
  res.json(list);
});

// a comment, or a reply when parentId is given. Checks "Comment settings" first
posts.post('/:id/comments', async (req, res) => {
  const post = await findPost(req.params.id, req.userId);
  if (!(await canComment(post, req.userId))) {
    throw new HttpError(403, post.comments_setting === 'off' ? 'Comments are turned off for this post' : 'Only the author\u2019s connections can comment');
  }
  const form = validate(commentSchema, req.body);
  const body = form.text;

  // a reply to a reply goes under the same top comment: LinkedIn shows one level of replies
  let parentId = null;
  if (form.parentId) {
    const parent = await one('SELECT * FROM comments WHERE id = $1 AND post_id = $2', [form.parentId, post.id]);
    if (!parent) throw new HttpError(404, 'Comment not found');
    parentId = parent.parent_id ?? parent.id;
  }

  const row = await transaction(async (db) => {
    const comment = await one('INSERT INTO comments (post_id, author_id, text, parent_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [post.id, req.userId, body, parentId], db);
    await createNotification({ userId: post.author_id, type: 'comment', fromUserId: req.userId, postId: post.id }, db);
    return comment;
  });
  res.status(201).json(await commentView(row, req.userId));
});

// like / unlike a comment: one button for both, like the post's
posts.post('/:id/comments/:commentId/like', async (req, res) => {
  const post = await findPost(req.params.id, req.userId);
  const id = Number(req.params.commentId);
  const comment = Number.isInteger(id) ? await one('SELECT * FROM comments WHERE id = $1 AND post_id = $2', [id, post.id]) : null;
  if (!comment) throw new HttpError(404, 'Comment not found');
  const removed = await q('DELETE FROM comment_likes WHERE comment_id = $1 AND user_id = $2 RETURNING comment_id', [comment.id, req.userId]);
  if (!removed.length) await q('INSERT INTO comment_likes (comment_id, user_id) VALUES ($1, $2)', [comment.id, req.userId]);
  const count = await one('SELECT count(*)::int AS n FROM comment_likes WHERE comment_id = $1', [comment.id]);
  res.json({ liked: !removed.length, likesCount: count.n });
});

// only the comment's author can delete it (there is no editing of comments)
posts.delete('/:id/comments/:commentId', async (req, res) => {
  const post = await findPost(req.params.id, req.userId);
  const id = Number(req.params.commentId);
  const comment = Number.isInteger(id) ? await one('SELECT * FROM comments WHERE id = $1 AND post_id = $2', [id, post.id]) : null;
  if (!comment) throw new HttpError(404, 'Comment not found');
  if (comment.author_id !== req.userId) throw new HttpError(403, 'Not your comment');
  await q('DELETE FROM comments WHERE id = $1', [comment.id]);
  res.json({ ok: true });
});
