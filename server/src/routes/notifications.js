import { Router } from 'express';
import { one, q } from '../db.js';
import { requireAuth, USER_CARD } from '../auth.js';
import { HttpError } from '../http.js';

export const notifications = Router();
notifications.use(requireAuth);

async function unreadCount(meId) {
  const row = await one('SELECT count(*)::int AS n FROM notifications WHERE user_id = $1 AND read = false', [meId]);
  return row.n;
}

notifications.get('/', async (req, res) => {
  const rows = await q('SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC, id DESC', [req.userId]);
  const items = [];
  for (const row of rows) {
    const from = await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [row.from_user_id]);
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

notifications.get('/unread', async (req, res) => {
  res.json({ unread: await unreadCount(req.userId) });
});

notifications.put('/read-all', async (req, res) => {
  await q('UPDATE notifications SET read = true WHERE user_id = $1 AND read = false', [req.userId]);
  res.json({ unread: 0 });
});

notifications.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const row = Number.isInteger(id) ? await one('DELETE FROM notifications WHERE id = $1 AND user_id = $2 RETURNING id', [id, req.userId]) : null;
  if (!row) throw new HttpError(404, 'Notification not found');
  res.json({ unread: await unreadCount(req.userId) });
});
