import { areConnected, one, q, USER_CARD } from '../db.js';
import { HttpError } from '../http.js';

function messageView(row, meId) {
  return { id: row.id, text: row.text, imageUrl: row.image_url, fileUrl: row.file_url, fileName: row.file_name, createdAt: row.created_at, mine: row.sender_id === meId, read: row.read };
}

async function findUser(id) {
  const userId = Number(id);
  const user = Number.isInteger(userId) && userId > 0 && userId < 2 ** 31 ? await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [userId]) : null;
  if (!user) throw new HttpError(404, 'User not found');
  return user;
}

export async function list(meId) {
  const rows = await q('SELECT * FROM messages WHERE sender_id = $1 OR receiver_id = $1 ORDER BY created_at DESC, id DESC', [meId]);

  const byUser = new Map();
  for (const row of rows) {
    const otherId = row.sender_id === meId ? row.receiver_id : row.sender_id;
    if (!byUser.has(otherId)) {
      byUser.set(otherId, { userId: otherId, lastMessage: { text: row.text || (row.image_url ? 'Sent a photo' : row.file_name ? `Sent ${row.file_name}` : ''), createdAt: row.created_at, mine: row.sender_id === meId }, unread: 0 });
    }
    if (row.receiver_id === meId && !row.read) byUser.get(otherId).unread += 1;
  }

  const starred = await q('SELECT other_id FROM starred_chats WHERE user_id = $1', [meId]);
  const starredIds = starred.map((row) => row.other_id);

  const chats = [];
  for (const chat of byUser.values()) {
    const user = await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [chat.userId]);
    const connected = await areConnected(meId, chat.userId);
    chats.push({ user, lastMessage: chat.lastMessage, unread: chat.unread, starred: starredIds.includes(chat.userId), connected });
  }
  return chats;
}

export async function messages(meId, userId, after) {
  const other = await findUser(userId);
  await q('UPDATE messages SET read = true WHERE sender_id = $1 AND receiver_id = $2 AND read = false', [other.id, meId]);
  const rows = await q(
    `SELECT * FROM messages
     WHERE ((sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)) AND id > $3
     ORDER BY created_at, id`,
    [meId, other.id, after],
  );
  const star = await one('SELECT 1 FROM starred_chats WHERE user_id = $1 AND other_id = $2', [meId, other.id]);
  return { messages: rows.map((row) => messageView(row, meId)), canSend: await areConnected(meId, other.id), starred: Boolean(star) };
}

export async function toggleStar(meId, userId) {
  const other = await findUser(userId);
  const removed = await q('DELETE FROM starred_chats WHERE user_id = $1 AND other_id = $2 RETURNING other_id', [meId, other.id]);
  if (!removed.length) await q('INSERT INTO starred_chats (user_id, other_id) VALUES ($1, $2)', [meId, other.id]);
  return { starred: !removed.length };
}

export async function send(meId, userId, form) {
  const other = await findUser(userId);
  if (!(await areConnected(meId, other.id))) throw new HttpError(403, 'You can only message your connections');

  const row = await one('INSERT INTO messages (sender_id, receiver_id, text, image_url, file_url, file_name) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
    [meId, other.id, form.text, form.imageUrl, form.fileUrl, form.fileName]);
  return messageView(row, meId);
}
