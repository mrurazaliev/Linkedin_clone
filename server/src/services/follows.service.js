import { one, q, USER_CARD } from '../db.js';
import { HttpError } from '../http.js';

export async function list(meId) {
  const following = await q(
    `SELECT ${USER_CARD} FROM users JOIN follows f ON f.followee_id = users.id WHERE f.follower_id = $1 ORDER BY f.created_at DESC`,
    [meId],
  );
  const followers = await q(
    `SELECT ${USER_CARD} FROM users JOIN follows f ON f.follower_id = users.id WHERE f.followee_id = $1 ORDER BY f.created_at DESC`,
    [meId],
  );
  return { following, followers };
}

export async function toggle(meId, userId) {
  const otherId = Number(userId);
  if (otherId === meId) throw new HttpError(400, 'You can’t follow yourself');
  const other = Number.isInteger(otherId) ? await one('SELECT id FROM users WHERE id = $1', [otherId]) : null;
  if (!other) throw new HttpError(404, 'User not found');

  const removed = await q('DELETE FROM follows WHERE follower_id = $1 AND followee_id = $2 RETURNING followee_id', [meId, otherId]);
  if (!removed.length) await q('INSERT INTO follows (follower_id, followee_id) VALUES ($1, $2)', [meId, otherId]);
  return { following: !removed.length };
}
