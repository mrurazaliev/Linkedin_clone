import { Router } from 'express';
import { one, q, transaction } from '../db.js';
import { requireAuth, USER_CARD } from '../auth.js';
import { HttpError } from '../http.js';
import { createNotification } from '../notify.js';

export const connections = Router();
connections.use(requireAuth);

async function toCard(row, meId, db) {
  const otherId = row.sender_id === meId ? row.receiver_id : row.sender_id;
  const user = await one(`SELECT ${USER_CARD} FROM users WHERE id = $1`, [otherId], db);
  return { id: row.id, status: row.status, createdAt: row.created_at, user };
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

connections.get('/', async (req, res) => {
  const rows = await q(
    "SELECT * FROM connections WHERE status = 'accepted' AND (sender_id = $1 OR receiver_id = $1)",
    [req.userId],
  );
  const cards = [];
  for (const row of rows) cards.push(await toCard(row, req.userId));
  cards.sort((a, b) => a.user.firstName.localeCompare(b.user.firstName));
  res.json(cards);
});

connections.get('/requests', async (req, res) => {
  const rows = await q(
    "SELECT * FROM connections WHERE status = 'pending' AND receiver_id = $1 ORDER BY created_at DESC",
    [req.userId],
  );
  const cards = [];
  for (const row of rows) cards.push(await toCard(row, req.userId));
  res.json(cards);
});

connections.get('/sent', async (req, res) => {
  const rows = await q(
    "SELECT * FROM connections WHERE status = 'pending' AND sender_id = $1 ORDER BY created_at DESC",
    [req.userId],
  );
  const cards = [];
  for (const row of rows) cards.push(await toCard(row, req.userId));
  res.json(cards);
});

connections.post('/:userId', async (req, res) => {
  const otherId = Number(req.params.userId);
  if (otherId === req.userId) throw new HttpError(400, 'You can’t connect with yourself');
  const other = Number.isInteger(otherId) ? await one('SELECT id FROM users WHERE id = $1', [otherId]) : null;
  if (!other) throw new HttpError(404, 'User not found');

  const card = await transaction(async (db) => {
    const old = await findPair(req.userId, otherId, db);
    if (old && old.status === 'accepted') throw new HttpError(400, 'You are already connected');
    if (old && old.status === 'pending') throw new HttpError(400, 'Request already sent');
    if (old) await q('DELETE FROM connections WHERE id = $1', [old.id], db);

    const row = await one('INSERT INTO connections (sender_id, receiver_id) VALUES ($1, $2) RETURNING *', [req.userId, otherId], db);
    await createNotification({ userId: otherId, type: 'request', fromUserId: req.userId }, db);
    return toCard(row, req.userId, db);
  });
  res.status(201).json(card);
});

connections.put('/:id/accept', async (req, res) => {
  const card = await transaction(async (db) => {
    const request = await findRequestForMe(req.params.id, req.userId, db);
    const row = await one("UPDATE connections SET status = 'accepted' WHERE id = $1 RETURNING *", [request.id], db);
    await createNotification({ userId: request.sender_id, type: 'accepted', fromUserId: req.userId }, db);
    return toCard(row, req.userId, db);
  });
  res.json(card);
});

connections.put('/:id/decline', async (req, res) => {
  const request = await findRequestForMe(req.params.id, req.userId);
  const row = await one("UPDATE connections SET status = 'declined' WHERE id = $1 RETURNING *", [request.id]);
  res.json(await toCard(row, req.userId));
});

connections.delete('/:id', async (req, res) => {
  const row = await findConnection(req.params.id);
  if (row.sender_id !== req.userId && row.receiver_id !== req.userId) throw new HttpError(403, 'Not your connection');
  await q('DELETE FROM connections WHERE id = $1', [row.id]);
  res.json({ ok: true });
});
