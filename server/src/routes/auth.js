import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { one, q, transaction } from '../db.js';
import {
  hashPassword, checkPassword, signAccessToken, signRefreshToken, verifyRefreshToken, hashToken, requireAuth, USER_CARD,
} from '../auth.js';
import { HttpError } from '../http.js';

export const auth = Router();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// the logged-in user sees their own email too
const ME = `${USER_CARD}, email`;

const text = (value) => String(value ?? '').trim();

// a new access + refresh pair for the user. The refresh token's hash goes into the database.
// db: the transaction's client on /refresh, so the old token is revoked and the new one saved together
async function newTokens(userId, db) {
  const refreshToken = signRefreshToken(userId);
  const { exp } = jwt.decode(refreshToken); // the same expiry time as inside the token
  await one(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, to_timestamp($3))',
    [userId, hashToken(refreshToken), exp],
    db,
  );
  return { accessToken: signAccessToken(userId), refreshToken };
}

auth.post('/register', async (req, res) => {
  const form = {
    firstName: text(req.body.firstName),
    lastName: text(req.body.lastName),
    email: text(req.body.email).toLowerCase(),
    password: String(req.body.password ?? ''),
    headline: text(req.body.headline),
  };

  // one message per field, in the form's order, so the page can show each under its input
  const errors = {};
  if (!form.firstName) errors.firstName = 'First name is required';
  if (!form.lastName) errors.lastName = 'Last name is required';
  if (!EMAIL.test(form.email)) errors.email = 'Enter a valid email';
  if (form.password.length < 6) errors.password = 'Password must be at least 6 characters';
  if (!form.headline) errors.headline = 'Headline is required';
  if (!errors.email && await one('SELECT 1 FROM users WHERE email = $1', [form.email])) errors.email = 'This email is already taken';
  if (Object.keys(errors).length) throw new HttpError(400, 'Check the form', errors);

  const user = await one(
    `INSERT INTO users (first_name, last_name, email, password_hash, headline) VALUES ($1, $2, $3, $4, $5) RETURNING ${ME}`,
    [form.firstName, form.lastName, form.email, await hashPassword(form.password), form.headline],
  );
  res.status(201).json({ ...(await newTokens(user.id)), user });
});

auth.post('/login', async (req, res) => {
  const email = text(req.body.email).toLowerCase();
  const password = String(req.body.password ?? '');
  if (!email || !password) throw new HttpError(400, 'Enter email and password');

  const user = await one(`SELECT ${ME}, password_hash AS "passwordHash" FROM users WHERE email = $1`, [email]);
  // same answer for "no such email" and "wrong password": don't tell which emails exist
  if (!user || !(await checkPassword(password, user.passwordHash))) throw new HttpError(401, 'Wrong email or password');

  const { passwordHash, ...me } = user;
  res.json({ ...(await newTokens(me.id)), user: me });
});

auth.get('/me', requireAuth, async (req, res) => {
  const user = await one(`SELECT ${ME} FROM users WHERE id = $1`, [req.userId]);
  // a valid token for a user that is gone (npm run seed) counts as logged out
  if (!user) throw new HttpError(401, 'Log in again');
  res.json(user);
});

// { refreshToken } -> a new pair. The old refresh token is revoked (rotation), so each one works once.
// 10 seconds of grace: the browser can open two pages at the same moment with the same old token,
// and the second one must not log the user out.
auth.post('/refresh', async (req, res) => {
  const token = String(req.body.refreshToken ?? '');
  if (!verifyRefreshToken(token)) throw new HttpError(401, 'Session expired, log in again');

  const tokens = await transaction(async (db) => {
    const row = await one(
      `UPDATE refresh_tokens SET revoked_at = coalesce(revoked_at, now())
       WHERE token_hash = $1 AND expires_at > now()
         AND (revoked_at IS NULL OR revoked_at > now() - interval '10 seconds')
       RETURNING user_id AS "userId"`,
      [hashToken(token)],
      db,
    );
    // no row: logged out, already used, or the user is gone (npm run seed)
    if (!row) throw new HttpError(401, 'Session expired, log in again');
    // tidy up: rows that can't be used any more
    await one(`DELETE FROM refresh_tokens WHERE expires_at < now() OR revoked_at < now() - interval '1 day'`, [], db);
    return newTokens(row.userId, db);
  });
  res.json(tokens);
});

// { refreshToken } -> its row is deleted, so it can't make new tokens. The access token just runs out (15 min).
// No requireAuth: logging out must work with an expired access token too.
auth.post('/logout', async (req, res) => {
  const token = String(req.body.refreshToken ?? '');
  if (token) await one('DELETE FROM refresh_tokens WHERE token_hash = $1', [hashToken(token)]);
  res.status(204).end();
});

// ---------- Settings → Sign in & security ----------

// "Change password": the current one first, so a stranger at an open laptop can't change it
auth.put('/password', requireAuth, async (req, res) => {
  const current = String(req.body.currentPassword ?? '');
  const next = String(req.body.newPassword ?? '');
  const errors = {};
  if (!current) errors.currentPassword = 'Enter your current password';
  if (next.length < 6) errors.newPassword = 'Use at least 6 characters';
  if (Object.keys(errors).length) throw new HttpError(400, 'Check the form', errors);

  const user = await one('SELECT password_hash AS "passwordHash" FROM users WHERE id = $1', [req.userId]);
  if (!(await checkPassword(current, user.passwordHash))) {
    throw new HttpError(400, 'Check the form', { currentPassword: 'This is not your current password' });
  }
  await one('UPDATE users SET password_hash = $2 WHERE id = $1', [req.userId, await hashPassword(next)]);
  res.json({ ok: true });
});

// "Where you're signed in": one row per refresh token that still works (one per browser that logged in)
auth.get('/sessions', requireAuth, async (req, res) => {
  const rows = await q(
    `SELECT id, created_at AS "createdAt", expires_at AS "expiresAt" FROM refresh_tokens
     WHERE user_id = $1 AND revoked_at IS NULL AND expires_at > now() ORDER BY created_at DESC`,
    [req.userId],
  );
  res.json(rows);
});

// "Sign out of all sessions": every refresh token goes, so no browser gets new tokens (access tokens run out in 15 min)
auth.delete('/sessions', requireAuth, async (req, res) => {
  await q('DELETE FROM refresh_tokens WHERE user_id = $1', [req.userId]);
  res.status(204).end();
});
