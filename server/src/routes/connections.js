import { Router } from 'express';
import { readData, writeData, nextId } from '../db.js';
import { requireAuth, publicUser } from '../auth.js';
import { HttpError } from '../http.js';
import { createNotification } from '../notify.js';

export const connections = Router();
connections.use(requireAuth);

// a row as the page needs it: the other person instead of two ids
function connectionView(row, meId, usersById) {
  const otherId = row.senderId === meId ? row.receiverId : row.senderId;
  return { id: row.id, status: row.status, createdAt: row.createdAt, user: publicUser(usersById.get(otherId)) };
}

function usersMap() {
  return new Map(readData('users').map((u) => [u.id, u]));
}

// find a row by :id, or 404
function findRow(rows, id) {
  const row = rows.find((c) => c.id === Number(id));
  if (!row) throw new HttpError(404, 'Connection not found');
  return row;
}

// my connections: accepted rows where I'm on either side
connections.get('/', (req, res) => {
  const byId = usersMap();
  const mine = readData('connections').filter((c) => c.status === 'accepted' && (c.senderId === req.userId || c.receiverId === req.userId));
  res.json(mine.map((c) => connectionView(c, req.userId, byId)));
});

// incoming requests: pending rows sent to me, newest first
connections.get('/requests', (req, res) => {
  const byId = usersMap();
  const incoming = readData('connections')
    .filter((c) => c.status === 'pending' && c.receiverId === req.userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(incoming.map((c) => connectionView(c, req.userId, byId)));
});

// send a request to :userId
connections.post('/:userId', (req, res) => {
  const otherId = Number(req.params.userId);
  if (otherId === req.userId) throw new HttpError(400, 'You can’t connect with yourself');
  const byId = usersMap();
  if (!byId.has(otherId)) throw new HttpError(404, 'User not found');

  let rows = readData('connections');
  const between = (c) => (c.senderId === req.userId && c.receiverId === otherId) || (c.senderId === otherId && c.receiverId === req.userId);
  const old = rows.find(between);
  if (old && old.status !== 'declined') throw new HttpError(400, old.status === 'accepted' ? 'You are already connected' : 'Request already sent');
  // a declined request can be sent again: drop the old row first
  rows = rows.filter((c) => !between(c));

  const row = { id: nextId(rows), senderId: req.userId, receiverId: otherId, status: 'pending', createdAt: new Date().toISOString() };
  rows.push(row);
  writeData('connections', rows);
  createNotification({ userId: otherId, type: 'request', fromUserId: req.userId });

  res.status(201).json(connectionView(row, req.userId, byId));
});

// accept or decline: only the receiver of a pending request can answer it
function answer(status) {
  return (req, res) => {
    const rows = readData('connections');
    const row = findRow(rows, req.params.id);
    if (row.receiverId !== req.userId) throw new HttpError(403, 'This request is not for you');
    if (row.status !== 'pending') throw new HttpError(400, 'This request is already answered');
    row.status = status;
    writeData('connections', rows);
    if (status === 'accepted') createNotification({ userId: row.senderId, type: 'accepted', fromUserId: req.userId });
    res.json(connectionView(row, req.userId, usersMap()));
  };
}

connections.put('/:id/accept', answer('accepted'));
connections.put('/:id/decline', answer('declined'));

// remove a connection (or take back my request): only the two people in it
connections.delete('/:id', (req, res) => {
  const rows = readData('connections');
  const row = findRow(rows, req.params.id);
  if (row.senderId !== req.userId && row.receiverId !== req.userId) throw new HttpError(403, 'Not your connection');
  writeData('connections', rows.filter((c) => c.id !== row.id));
  res.json({ ok: true });
});
