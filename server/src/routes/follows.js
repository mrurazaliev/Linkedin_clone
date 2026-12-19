import { Router } from 'express';
import { one, q } from '../db.js';
import { requireAuth, USER_CARD } from '../auth.js';
import { HttpError } from '../http.js';

// "Follow": one way, no approval. A connection needs both people to agree; a follow only needs me
export const follows = Router();
follows.use(requireAuth);

// who I follow and who follows me (the "Following & followers" page), newest first
follows.get('/', async (req, res) => {
  const following = await q(
    `SELECT ${USER_CARD} FROM users JOIN follows f ON f.followee_id = users.id WHERE f.follower_id = $1 ORDER BY f.created_at DESC`,
    [req.userId],
  );
  const followers = await q(
    `SELECT ${USER_CARD} FROM users JOIN follows f ON f.follower_id = users.id WHERE f.followee_id = $1 ORDER BY f.created_at DESC`,
    [req.userId],
  );
  res.json({ following, followers });
});

// one button for both: not following -> follow, following -> unfollow
follows.post('/:userId', async (req, res) => {
  const otherId = Number(req.params.userId);
  if (otherId === req.userId) throw new HttpError(400, 'You can’t follow yourself');
  const other = Number.isInteger(otherId) ? await one('SELECT id FROM users WHERE id = $1', [otherId]) : null;
  if (!other) throw new HttpError(404, 'User not found');

  const removed = await q('DELETE FROM follows WHERE follower_id = $1 AND followee_id = $2 RETURNING followee_id', [req.userId, otherId]);
  if (!removed.length) await q('INSERT INTO follows (follower_id, followee_id) VALUES ($1, $2)', [req.userId, otherId]);
  res.json({ following: !removed.length });
});
