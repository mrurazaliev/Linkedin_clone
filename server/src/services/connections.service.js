import { one, q, transaction, USER_CARD } from '../db.js';
import { HttpError } from '../http.js';
import { createNotification } from './notifications.service.js';

async function toCard(row, meId, db) {
  const otherId = row.sender_id === meId ? row.receiver_id : row.sender_id;
  const user = await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [otherId], db);
  return { id: row.id, status: row.status, createdAt: row.created_at, user };
}

async function toCards(rows, meId) {
  const cards = [];
  for (const row of rows) cards.push(await toCard(row, meId));
  return cards;
}

async function findConnection(id, db) {
  const connectionId = Number(id);
  const row = Number.isInteger(connectionId) && connectionId > 0 && connectionId < 2 ** 31
    ? await one('SELECT * FROM connections WHERE id = $1', [connectionId], db) : null;
  if (!row) throw new HttpError(404, 'Connection not found');
  return row;
}

function findPair(a, b, db) {
  return one('SELECT * FROM connections WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)', [a, b], db);
}

async function findRequestForMe(id, meId, db) {
  const row = await findConnection(id, db);
  if (row.receiver_id !== meId) throw new HttpError(403, 'This request is not for you');
  if (row.status !== 'pending') throw new HttpError(400, 'This request is already answered');
  return row;
}

export async function listConnections(meId) {
  const rows = await q("SELECT * FROM connections WHERE status = 'accepted' AND (sender_id = $1 OR receiver_id = $1)", [meId]);
  const cards = await toCards(rows, meId);
  return cards.sort((a, b) => a.user.firstName.localeCompare(b.user.firstName));
}

export async function listRequests(meId) {
  const rows = await q("SELECT * FROM connections WHERE status = 'pending' AND receiver_id = $1 ORDER BY created_at DESC", [meId]);
  return toCards(rows, meId);
}

export async function listSent(meId) {
  const rows = await q("SELECT * FROM connections WHERE status = 'pending' AND sender_id = $1 ORDER BY created_at DESC", [meId]);
  return toCards(rows, meId);
}

export async function sendRequest(meId, userId) {
  const otherId = Number(userId);
  if (otherId === meId) throw new HttpError(400, 'You can’t connect with yourself');
  const other = Number.isInteger(otherId) ? await one('SELECT id FROM users WHERE id = $1', [otherId]) : null;
  if (!other) throw new HttpError(404, 'User not found');

  return transaction(async (db) => {
    const old = await findPair(meId, otherId, db);
    if (old && old.status === 'accepted') throw new HttpError(400, 'You are already connected');
    if (old && old.status === 'pending') throw new HttpError(400, 'Request already sent');
    if (old) await q('DELETE FROM connections WHERE id = $1', [old.id], db);

    const row = await one('INSERT INTO connections (sender_id, receiver_id) VALUES ($1, $2) RETURNING *', [meId, otherId], db);
    await createNotification({ userId: otherId, type: 'request', fromUserId: meId }, db);
    return toCard(row, meId, db);
  });
}

export function accept(meId, id) {
  return transaction(async (db) => {
    const request = await findRequestForMe(id, meId, db);
    const row = await one("UPDATE connections SET status = 'accepted' WHERE id = $1 RETURNING *", [request.id], db);
    await createNotification({ userId: request.sender_id, type: 'accepted', fromUserId: meId }, db);
    return toCard(row, meId, db);
  });
}

export async function decline(meId, id) {
  const request = await findRequestForMe(id, meId);
  const row = await one("UPDATE connections SET status = 'declined' WHERE id = $1 RETURNING *", [request.id]);
  return toCard(row, meId);
}

export async function remove(meId, id) {
  const row = await findConnection(id);
  if (row.sender_id !== meId && row.receiver_id !== meId) throw new HttpError(403, 'Not your connection');
  await q('DELETE FROM connections WHERE id = $1', [row.id]);
}
