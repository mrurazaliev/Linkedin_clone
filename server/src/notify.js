import { one, q } from './db.js';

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
