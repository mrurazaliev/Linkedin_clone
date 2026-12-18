import { Router } from 'express';
import { areConnected, one, q } from '../db.js';
import { requireAuth, USER_CARD } from '../auth.js';
import { HttpError } from '../http.js';

export const conversations = Router();
conversations.use(requireAuth);

const text = (value) => String(value ?? '').trim();

// ---------- helpers ----------

// a row from the messages table as the chat shows it: mine = I sent it (right side, blue)
function messageView(row, meId) {
  return { id: row.id, text: row.text, createdAt: row.created_at, mine: row.sender_id === meId, read: row.read };
}

// the other person of a chat, or 404
async function findUser(id) {
  const user = Number.isInteger(Number(id)) ? await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [Number(id)]) : null;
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
      byUser.set(otherId, { userId: otherId, lastMessage: { text: row.text, createdAt: row.created_at, mine: row.sender_id === req.userId }, unread: 0 });
    }
    // their messages to me that I haven't opened yet
    if (row.receiver_id === req.userId && !row.read) byUser.get(otherId).unread += 1;
  }

  const list = [];
  for (const chat of byUser.values()) {
    const user = await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [chat.userId]);
    list.push({ user, lastMessage: chat.lastMessage, unread: chat.unread });
  }
  res.json(list);
});

// the whole chat with one person, oldest first. Opening it marks their messages to me as read.
// canSend: only connections can write; after a connection is removed the history stays, but sending stops
conversations.get('/:userId/messages', async (req, res) => {
  const other = await findUser(req.params.userId);
  await q('UPDATE messages SET read = true WHERE sender_id = $1 AND receiver_id = $2 AND read = false', [other.id, req.userId]);
  const rows = await q(
    `SELECT * FROM messages
     WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)
     ORDER BY created_at, id`,
    [req.userId, other.id],
  );
  res.json({ messages: rows.map((row) => messageView(row, req.userId)), canSend: await areConnected(req.userId, other.id) });
});

conversations.post('/:userId/messages', async (req, res) => {
  const other = await findUser(req.params.userId);
  if (!(await areConnected(req.userId, other.id))) throw new HttpError(403, 'You can only message your connections');
  const body = text(req.body.text);
  if (!body) throw new HttpError(400, 'Write a message first', { text: 'Write a message first' });
  if (body.length > 2000) throw new HttpError(400, 'Keep it under 2000 characters', { text: 'Keep it under 2000 characters' });

  const row = await one('INSERT INTO messages (sender_id, receiver_id, text) VALUES ($1, $2, $3) RETURNING *', [req.userId, other.id, body]);
  res.status(201).json(messageView(row, req.userId));
});
