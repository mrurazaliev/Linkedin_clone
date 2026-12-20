import { one, q, USER_CARD } from '../db.js';
import { HttpError } from '../http.js';

const TYPES = ['like', 'comment', 'request', 'accepted'];

export async function createNotification({ userId, type, fromUserId, postId = null }, db) {
  if (!TYPES.includes(type)) throw new Error(`Unknown notification type "${type}"`);
  if (userId === fromUserId) return null;
  if (type === 'like' && await one("SELECT 1 FROM notifications WHERE type = 'like' AND post_id = $1 AND from_user_id = $2", [postId, fromUserId], db)) {
    return null;
  }
  return one(
    `INSERT INTO notifications (user_id, type, from_user_id, post_id) VALUES ($1, $2, $3, $4)
     RETURNING id, user_id AS "userId", type, from_user_id AS "fromUserId", post_id AS "postId", read, created_at AS "createdAt"`,
    [userId, type, fromUserId, postId],
    db,
  );
}

export async function unreadCount(meId) {
  const row = await one('SELECT count(*)::int AS n FROM notifications WHERE user_id = $1 AND read = false', [meId]);
  return row.n;
}

export async function list(meId) {
  const rows = await q('SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC, id DESC', [meId]);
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
  return { items, unread: await unreadCount(meId) };
}

export async function readAll(meId) {
  await q('UPDATE notifications SET read = true WHERE user_id = $1 AND read = false', [meId]);
}

export async function remove(meId, id) {
  const notificationId = Number(id);
  const row = Number.isInteger(notificationId)
    ? await one('DELETE FROM notifications WHERE id = $1 AND user_id = $2 RETURNING id', [notificationId, meId]) : null;
  if (!row) throw new HttpError(404, 'Notification not found');
}
