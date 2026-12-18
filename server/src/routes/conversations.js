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
