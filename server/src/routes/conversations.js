import { Router } from 'express';
import { areConnected, one, q } from '../db.js';
import { requireAuth, USER_CARD } from '../auth.js';
import { HttpError, validate } from '../http.js';
import { messageSchema } from '../schemas.js';

export const conversations = Router();
conversations.use(requireAuth);

// ---------- helpers ----------

// a row from the messages table as the chat shows it: mine = I sent it (right side, blue)
function messageView(row, meId) {
  return { id: row.id, text: row.text, imageUrl: row.image_url, fileUrl: row.file_url, fileName: row.file_name, createdAt: row.created_at, mine: row.sender_id === meId, read: row.read };
}

// the other person of a chat, or 404
async function findUser(id) {
  const userId = Number(id);
  const user = Number.isInteger(userId) && userId > 0 && userId < 2 ** 31 ? await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [userId]) : null;
  if (!user) throw new HttpError(404, 'User not found');
  return user;
}

// ---------- routes (exact paths first, so "/unread" is not read as a :userId) ----------

// my chats: one per person I have messages with, the newest last message first
conversations.get('/', async (req, res) => {
  const rows = await q('SELECT * FROM messages WHERE sender_id = $1 OR receiver_id = $1 ORDER BY created_at DESC, id DESC', [req.userId]);

  // rows are newest first, so the first row we see for a person is the last message with them
  const byUser = new Map();
  for (const row of rows) {
    const otherId = row.sender_id === req.userId ? row.receiver_id : row.sender_id;
    if (!byUser.has(otherId)) {
      byUser.set(otherId, { userId: otherId, lastMessage: { text: row.text || (row.image_url ? 'Sent a photo' : row.file_name ? `Sent ${row.file_name}` : ''), createdAt: row.created_at, mine: row.sender_id === req.userId }, unread: 0 });
    }
    // their messages to me that I haven't opened yet
    if (row.receiver_id === req.userId && !row.read) byUser.get(otherId).unread += 1;
  }

  const starred = await q('SELECT other_id FROM starred_chats WHERE user_id = $1', [req.userId]);
  const starredIds = starred.map((row) => row.other_id);

  const list = [];
  for (const chat of byUser.values()) {
    const user = await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [chat.userId]);
    const connected = await areConnected(req.userId, chat.userId);
    list.push({ user, lastMessage: chat.lastMessage, unread: chat.unread, starred: starredIds.includes(chat.userId), connected });
  }
  res.json(list);
});

// the chat with one person, oldest first. Opening it marks their messages to me as read.
// ?after=<id of the last message I have>: only the newer ones. The chat asks every 4 seconds,
// so it gets just what's new instead of the whole history with its photos and files each time.
// canSend: only connections can write; after a connection is removed the history stays, but sending stops
conversations.get('/:userId/messages', async (req, res) => {
  const other = await findUser(req.params.userId);
  const after = Math.max(0, Number.parseInt(req.query.after, 10) || 0);
  await q('UPDATE messages SET read = true WHERE sender_id = $1 AND receiver_id = $2 AND read = false', [other.id, req.userId]);
  const rows = await q(
    `SELECT * FROM messages
     WHERE ((sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)) AND id > $3
     ORDER BY created_at, id`,
    [req.userId, other.id, after],
  );
  const star = await one('SELECT 1 FROM starred_chats WHERE user_id = $1 AND other_id = $2', [req.userId, other.id]);
  res.json({ messages: rows.map((row) => messageView(row, req.userId)), canSend: await areConnected(req.userId, other.id), starred: Boolean(star) });
});

// ☆ / ★ on a chat: one button, a second click takes the star off
conversations.post('/:userId/star', async (req, res) => {
  const other = await findUser(req.params.userId);
  const removed = await q('DELETE FROM starred_chats WHERE user_id = $1 AND other_id = $2 RETURNING other_id', [req.userId, other.id]);
  if (!removed.length) await q('INSERT INTO starred_chats (user_id, other_id) VALUES ($1, $2)', [req.userId, other.id]);
  res.json({ starred: !removed.length });
});

conversations.post('/:userId/messages', async (req, res) => {
  const other = await findUser(req.params.userId);
  if (!(await areConnected(req.userId, other.id))) throw new HttpError(403, 'You can only message your connections');
  // text, a photo, a file (any type, as a data URL with its name), or text with one of them (schemas.js)
  const { text: body, imageUrl, fileUrl, fileName } = validate(messageSchema, req.body);

  const row = await one('INSERT INTO messages (sender_id, receiver_id, text, image_url, file_url, file_name) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
    [req.userId, other.id, body, imageUrl, fileUrl, fileName]);
  res.status(201).json(messageView(row, req.userId));
});
