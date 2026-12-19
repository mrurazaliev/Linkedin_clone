import { Router } from 'express';
import { one, q } from '../db.js';
import { requireAuth, USER_CARD } from '../auth.js';
import { HttpError } from '../http.js';

export const notifications = Router();
notifications.use(requireAuth);

// how many I haven't read yet (the red number in the header)
async function unreadCount(meId) {
  const row = await one('SELECT count(*)::int AS n FROM notifications WHERE user_id = $1 AND read = false', [meId]);
  return row.n;
}

// my notifications, newest first, each with the person who did it
notifications.get('/', async (req, res) => {
  const rows = await q('SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC, id DESC', [req.userId]);
  const items = [];
  for (const row of rows) {
    const from = await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [row.from_user_id]);
    // likes and comments show the start of the post and its counts, like LinkedIn
    let post;
    if (row.post_id) {
      post = await one(
        `SELECT left(text, 120) AS text,
           (SELECT count(*)::int FROM post_likes WHERE post_id = posts.id) AS "likesCount",
           (SELECT count(*)::int FROM comments WHERE post_id = posts.id) AS "commentsCount"
         FROM posts WHERE id = $1`,
        [row.post_id],
      );
    }
    items.push({
      id: row.id,
      type: row.type,
      read: row.read,
      createdAt: row.created_at,
      from,
      ...(row.post_id ? { postId: row.post_id, post } : {}),
    });
  }
  res.json({ items, unread: await unreadCount(req.userId) });
});

// only the number: the header asks every 10 seconds, so it doesn't load the whole list
notifications.get('/unread', async (req, res) => {
  res.json({ unread: await unreadCount(req.userId) });
});

// the "Mark all as read" button: the only way notifications become read (docs/tz.md §3.10)
notifications.put('/read-all', async (req, res) => {
  await q('UPDATE notifications SET read = true WHERE user_id = $1 AND read = false', [req.userId]);
  res.json({ unread: 0 });
});

// the "…" menu of a row: "Delete notification". Only my own
notifications.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const row = Number.isInteger(id) ? await one('DELETE FROM notifications WHERE id = $1 AND user_id = $2 RETURNING id', [id, req.userId]) : null;
  if (!row) throw new HttpError(404, 'Notification not found');
  res.json({ unread: await unreadCount(req.userId) });
});
