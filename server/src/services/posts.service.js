import { areConnected, one, q, transaction, USER_CARD } from '../db.js';
import { HttpError } from '../http.js';
import { createNotification } from './notifications.service.js';

const REACTIONS = ['like', 'celebrate', 'support', 'love', 'insightful', 'funny'];

function eventView(row) {
  if (!row.event_title) return null;
  return { title: row.event_title, startsAt: row.event_starts_at, place: row.event_place };
}

async function jobView(row) {
  if (!row.job_id) return null;
  const job = await one('SELECT id, title, company, location, type FROM jobs WHERE id = $1', [row.job_id]);
  return job ?? null;
}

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

async function postView(row, meId) {
  const author = await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [row.author_id]);
  const likes = await q('SELECT user_id, type FROM post_likes WHERE post_id = $1', [row.id]);
  const comments = await one('SELECT count(*)::int AS n FROM comments WHERE post_id = $1', [row.id]);
  const myLike = likes.find((like) => like.user_id === meId);

  const counts = {};
  for (const like of likes) counts[like.type] = (counts[like.type] ?? 0) + 1;
  const topReactions = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 3);

  let degree = '2nd';
  if (row.author_id === meId) degree = 'you';
  else if (await areConnected(meId, row.author_id)) degree = '1st';

  const follow = await one('SELECT 1 FROM follows WHERE follower_id = $1 AND followee_id = $2', [meId, row.author_id]);
  const originalId = row.repost_of ?? row.id;
  const reposts = await one('SELECT count(*)::int AS n FROM posts WHERE repost_of = $1', [originalId]);
  const myRepost = await one("SELECT id FROM posts WHERE repost_of = $1 AND author_id = $2 AND text = ''", [originalId, meId]);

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
    canRepost: (original ?? row).visibility === 'anyone',
  };
}

async function canComment(row, meId) {
  if (row.comments_setting === 'off') return false;
  if (row.author_id === meId) return true;
  if (row.comments_setting === 'connections') return areConnected(meId, row.author_id);
  return true;
}

async function canSee(row, meId) {
  if (row.visibility === 'anyone' || row.author_id === meId) return true;
  return areConnected(meId, row.author_id);
}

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

async function findPost(id, meId) {
  const postId = Number(id);
  const row = Number.isInteger(postId) && postId > 0 && postId < 2 ** 31
    ? await one('SELECT * FROM posts WHERE id = $1', [postId]) : null;
  if (!row || !(await canSee(row, meId))) throw new HttpError(404, 'Post not found');
  return row;
}

function visibleTo(alias) {
  return `(${alias}.visibility = 'anyone' OR ${alias}.author_id = $1
    OR EXISTS (SELECT 1 FROM connections c WHERE c.status = 'accepted'
      AND ((c.sender_id = $1 AND c.receiver_id = ${alias}.author_id) OR (c.sender_id = ${alias}.author_id AND c.receiver_id = $1))))`;
}

function checkContent(form, canBeEmpty) {
  if (!form.text && !form.imageUrl && !canBeEmpty) {
    throw new HttpError(400, 'Write some text or add an image', { text: 'Write some text or add an image' });
  }
}

export async function feed(meId, offset, limit) {
  const rows = await q(
    `SELECT * FROM posts p
     WHERE ${visibleTo('p')}
       AND (p.repost_of IS NULL OR EXISTS (SELECT 1 FROM posts o WHERE o.id = p.repost_of AND ${visibleTo('o')}))
     ORDER BY p.created_at DESC, p.id DESC
     LIMIT $2 OFFSET $3`,
    [meId, limit + 1, offset],
  );
  const list = [];
  for (const row of rows.slice(0, limit)) list.push(await postView(row, meId));
  return { posts: list, hasMore: rows.length > limit };
}

export async function create(meId, form, extra) {
  checkContent(form, Boolean(extra.kind));
  if (extra.kind) form.imageUrl = '';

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
        meId, form.text, form.imageUrl, form.visibility, form.commentsSetting,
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
  return postView(row, meId);
}

export async function repost(meId, id, thoughts) {
  const post = await findPost(id, meId);
  const originalId = post.repost_of ?? post.id;
  const original = post.repost_of ? await findPost(post.repost_of, meId) : post;
  if (original.visibility !== 'anyone') throw new HttpError(403, 'Only public posts can be reposted');
  if (!thoughts) {
    const mine = await one("SELECT * FROM posts WHERE repost_of = $1 AND author_id = $2 AND text = ''", [originalId, meId]);
    if (mine) return { created: false, post: await postView(mine, meId) };
  }
  const row = await one('INSERT INTO posts (author_id, text, repost_of) VALUES ($1, $2, $3) RETURNING *', [meId, thoughts, originalId]);
  return { created: true, post: await postView(row, meId) };
}

export async function undoRepost(meId, id) {
  const post = await findPost(id, meId);
  const originalId = post.repost_of ?? post.id;
  await q("DELETE FROM posts WHERE repost_of = $1 AND author_id = $2 AND text = ''", [originalId, meId]);
}

export async function vote(meId, id, optionId) {
  const post = await findPost(id, meId);
  if (!post.poll_question) throw new HttpError(400, 'This post has no poll');
  if (new Date(post.poll_ends_at) < new Date()) throw new HttpError(400, 'This poll has ended');
  const option = Number.isInteger(optionId) ? await one('SELECT id FROM poll_options WHERE id = $1 AND post_id = $2', [optionId, post.id]) : null;
  if (!option) throw new HttpError(400, 'Choose one of the options');
  await q(
    'INSERT INTO poll_votes (post_id, user_id, option_id) VALUES ($1, $2, $3) ON CONFLICT (post_id, user_id) DO UPDATE SET option_id = $3',
    [post.id, meId, option.id],
  );
  return postView(post, meId);
}

export async function update(meId, id, form) {
  const post = await findPost(id, meId);
  if (post.author_id !== meId) throw new HttpError(403, 'Not your post');
  const hasExtra = Boolean(post.event_title || post.job_id || post.poll_question || post.document_url);
  checkContent(form, Boolean(post.repost_of) || hasExtra);
  const row = await one(
    'UPDATE posts SET text = $1, image_url = $2, visibility = $3, comments_setting = $4, updated_at = now() WHERE id = $5 RETURNING *',
    [form.text, form.imageUrl, form.visibility, form.commentsSetting, post.id],
  );
  return postView(row, meId);
}

export async function remove(meId, id) {
  const post = await findPost(id, meId);
  if (post.author_id !== meId) throw new HttpError(403, 'Not your post');
  await q('DELETE FROM posts WHERE id = $1', [post.id]);
}

export async function react(meId, id, type) {
  const post = await findPost(id, meId);
  if (!REACTIONS.includes(type)) throw new HttpError(400, 'Unknown reaction');

  const reaction = await transaction(async (db) => {
    const old = await one('SELECT type FROM post_likes WHERE post_id = $1 AND user_id = $2', [post.id, meId], db);
    if (old && old.type === type) {
      await q('DELETE FROM post_likes WHERE post_id = $1 AND user_id = $2', [post.id, meId], db);
      await q("DELETE FROM notifications WHERE type = 'like' AND post_id = $1 AND from_user_id = $2", [post.id, meId], db);
      return null;
    }
    if (old) {
      await q('UPDATE post_likes SET type = $3 WHERE post_id = $1 AND user_id = $2', [post.id, meId, type], db);
      return type;
    }
    await q('INSERT INTO post_likes (post_id, user_id, type) VALUES ($1, $2, $3)', [post.id, meId, type], db);
    await createNotification({ userId: post.author_id, type: 'like', fromUserId: meId, postId: post.id }, db);
    return type;
  });
  const count = await one('SELECT count(*)::int AS n FROM post_likes WHERE post_id = $1', [post.id]);
  return { liked: reaction !== null, reaction, likesCount: count.n };
}

export async function comments(meId, id) {
  const post = await findPost(id, meId);
  const rows = await q('SELECT * FROM comments WHERE post_id = $1 ORDER BY created_at, id', [post.id]);
  const list = [];
  for (const row of rows) list.push(await commentView(row, meId));
  return list;
}

export async function addComment(meId, id, form) {
  const post = await findPost(id, meId);
  if (!(await canComment(post, meId))) {
    throw new HttpError(403, post.comments_setting === 'off' ? 'Comments are turned off for this post' : 'Only the author\u2019s connections can comment');
  }

  let parentId = null;
  if (form.parentId) {
    const parent = await one('SELECT * FROM comments WHERE id = $1 AND post_id = $2', [form.parentId, post.id]);
    if (!parent) throw new HttpError(404, 'Comment not found');
    parentId = parent.parent_id ?? parent.id;
  }

  const row = await transaction(async (db) => {
    const comment = await one('INSERT INTO comments (post_id, author_id, text, parent_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [post.id, meId, form.text, parentId], db);
    await createNotification({ userId: post.author_id, type: 'comment', fromUserId: meId, postId: post.id }, db);
    return comment;
  });
  return commentView(row, meId);
}

async function findComment(postId, commentId) {
  const id = Number(commentId);
  const comment = Number.isInteger(id) ? await one('SELECT * FROM comments WHERE id = $1 AND post_id = $2', [id, postId]) : null;
  if (!comment) throw new HttpError(404, 'Comment not found');
  return comment;
}

export async function likeComment(meId, id, commentId) {
  const post = await findPost(id, meId);
  const comment = await findComment(post.id, commentId);
  const removed = await q('DELETE FROM comment_likes WHERE comment_id = $1 AND user_id = $2 RETURNING comment_id', [comment.id, meId]);
  if (!removed.length) await q('INSERT INTO comment_likes (comment_id, user_id) VALUES ($1, $2)', [comment.id, meId]);
  const count = await one('SELECT count(*)::int AS n FROM comment_likes WHERE comment_id = $1', [comment.id]);
  return { liked: !removed.length, likesCount: count.n };
}

export async function deleteComment(meId, id, commentId) {
  const post = await findPost(id, meId);
  const comment = await findComment(post.id, commentId);
  if (comment.author_id !== meId) throw new HttpError(403, 'Not your comment');
  await q('DELETE FROM comments WHERE id = $1', [comment.id]);
}
