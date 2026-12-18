import { readData, writeData, nextId } from './db.js';

const TYPES = ['like', 'comment', 'request', 'accepted'];

// one helper for both developers: posts.js calls it on like and comment, connections.js on request and accept
//   userId      who gets it
//   type        'like' | 'comment' | 'request' | 'accepted'
//   fromUserId  who did it
//   postId      only for like and comment
export function createNotification({ userId, type, fromUserId, postId }) {
  if (!TYPES.includes(type)) throw new Error(`Unknown notification type "${type}"`);
  // liking or commenting on your own post doesn't notify you
  if (userId === fromUserId) return null;

  const rows = readData('notifications');
  // like, unlike, like again: still one notification
  if (type === 'like' && rows.some((n) => n.type === 'like' && n.postId === postId && n.fromUserId === fromUserId)) return null;

  const notification = {
    id: nextId(rows),
    userId,
    type,
    fromUserId,
    ...(postId ? { postId } : {}),
    read: false,
    createdAt: new Date().toISOString(),
  };
  rows.push(notification);
  writeData('notifications', rows);
  return notification;
}
