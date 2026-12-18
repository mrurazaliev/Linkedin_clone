import { one, q } from './db.js';

const TYPES = ['like', 'comment', 'request', 'accepted'];

// one helper for both developers: posts.js calls it on like and comment, connections.js on request and accept
//   userId      who gets it
//   type        'like' | 'comment' | 'request' | 'accepted'
//   fromUserId  who did it
//   postId      only for like and comment
//   db          pass the transaction's client when called inside one
export async function createNotification({ userId, type, fromUserId, postId = null }, db) {
  if (!TYPES.includes(type)) throw new Error(`Unknown notification type "${type}"`);
  // liking or commenting on your own post doesn't notify you
  if (userId === fromUserId) return null;
  // like, unlike, like again: still one notification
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
