import { Router } from 'express';
import { one, q, transaction } from '../db.js';
import { requireAuth } from '../auth.js';
import { HttpError } from '../http.js';
import { createNotification } from '../notify.js';

export const connections = Router();
connections.use(requireAuth);

// a row as the page needs it: the other person ($1 = me) instead of two ids
const VIEW = `SELECT c.id, c.status, c.created_at AS "createdAt",
    json_build_object('id', u.id, 'firstName', u.first_name, 'lastName', u.last_name, 'headline', u.headline, 'avatarUrl', u.avatar_url) AS "user"
  FROM connections c
  JOIN users u ON u.id = CASE WHEN c.sender_id = $1 THEN c.receiver_id ELSE c.sender_id END`;

const view = (id, meId, db) => one(`${VIEW} WHERE c.id = $2`, [meId, id], db);

// find a row by :id, or 404
async function findRow(id, db) {
  const row = await one('SELECT id, sender_id AS "senderId", receiver_id AS "receiverId", status FROM connections WHERE id = $1', [Number(id)], db);
  if (!row) throw new HttpError(404, 'Connection not found');
  return row;
}

// my connections: accepted rows where I'm on either side
connections.get('/', async (req, res) => {
  res.json(await q(`${VIEW} WHERE c.status = 'accepted' AND $1 IN (c.sender_id, c.receiver_id) ORDER BY u.first_name`, [req.userId]));
});

// incoming requests: pending rows sent to me, newest first
connections.get('/requests', async (req, res) => {
  res.json(await q(`${VIEW} WHERE c.status = 'pending' AND c.receiver_id = $1 ORDER BY c.created_at DESC`, [req.userId]));
});

// send a request to :userId
connections.post('/:userId', async (req, res) => {
  const otherId = Number(req.params.userId);
  if (otherId === req.userId) throw new HttpError(400, 'You can’t connect with yourself');
  if (!Number.isInteger(otherId) || !(await one('SELECT 1 FROM users WHERE id = $1', [otherId]))) throw new HttpError(404, 'User not found');

  const row = await transaction(async (db) => {
    const old = await one(
      'SELECT id, status FROM connections WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)',
      [req.userId, otherId], db,
    );
    if (old && old.status !== 'declined') throw new HttpError(400, old.status === 'accepted' ? 'You are already connected' : 'Request already sent');
    // a declined request can be sent again: drop the old row first
    if (old) await q('DELETE FROM connections WHERE id = $1', [old.id], db);

    const created = await one('INSERT INTO connections (sender_id, receiver_id) VALUES ($1, $2) RETURNING id', [req.userId, otherId], db);
    await createNotification({ userId: otherId, type: 'request', fromUserId: req.userId }, db);
    return view(created.id, req.userId, db);
  });
  res.status(201).json(row);
});

// accept or decline: only the receiver of a pending request can answer it
function answer(status) {
  return async (req, res) => {
    const row = await transaction(async (db) => {
      const found = await findRow(req.params.id, db);
      if (found.receiverId !== req.userId) throw new HttpError(403, 'This request is not for you');
      if (found.status !== 'pending') throw new HttpError(400, 'This request is already answered');
      await q('UPDATE connections SET status = $2 WHERE id = $1', [found.id, status], db);
      if (status === 'accepted') await createNotification({ userId: found.senderId, type: 'accepted', fromUserId: req.userId }, db);
      return view(found.id, req.userId, db);
    });
    res.json(row);
  };
}

connections.put('/:id/accept', answer('accepted'));
connections.put('/:id/decline', answer('declined'));

// remove a connection (or take back my request): only the two people in it
connections.delete('/:id', async (req, res) => {
  const row = await findRow(req.params.id);
  if (row.senderId !== req.userId && row.receiverId !== req.userId) throw new HttpError(403, 'Not your connection');
  await q('DELETE FROM connections WHERE id = $1', [row.id]);
  res.json({ ok: true });
});
