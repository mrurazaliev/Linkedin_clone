import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { one, q, transaction } from '../db.js';
import {
  hashPassword, checkPassword, signAccessToken, signRefreshToken, verifyRefreshToken, hashToken, requireAuth, USER_CARD,
} from '../auth.js';
import { HttpError, validate } from '../http.js';
import { loginSchema, passwordSchema, registerSchema } from '../schemas.js';

export const auth = Router();

// the logged-in user sees their own email too
const ME = `${USER_CARD}, email`;

// ---------- login limit: 5 wrong passwords, then a 15 minute pause ----------
// Kept in memory per email (all requests come from the Next.js server, so the IP would be the same for everyone).
// A restart of the API forgets it, which is fine for this project.
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
const fails = new Map(); // email -> { count, lockedUntil }

function checkLock(email) {
  const entry = fails.get(email);
  if (!entry || entry.lockedUntil < Date.now()) return;
  const minutes = Math.ceil((entry.lockedUntil - Date.now()) / 60000);
  throw new HttpError(429, `Too many wrong tries. Try again in ${minutes} min`);
}

function countFail(email) {
  const entry = fails.get(email) ?? { count: 0, lockedUntil: 0 };
  // the last pause is over: start counting again
  if (entry.lockedUntil && entry.lockedUntil < Date.now()) entry.count = 0;
  entry.count += 1;
  entry.lockedUntil = entry.count >= MAX_FAILS ? Date.now() + LOCK_MS : 0;
  fails.set(email, entry);
}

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
  // Zod checks every field (one message per field, so the page shows each under its input)
  const form = validate(registerSchema, req.body);
  if (await one('SELECT 1 FROM users WHERE email = $1', [form.email])) {
    throw new HttpError(400, 'This email is already taken', { email: 'This email is already taken' });
  }

  const user = await one(
    `INSERT INTO users (first_name, last_name, email, password_hash, headline) VALUES ($1, $2, $3, $4, $5) RETURNING ${ME}`,
    [form.firstName, form.lastName, form.email, await hashPassword(form.password), form.headline],
  );
  res.status(201).json({ ...(await newTokens(user.id)), user });
});

auth.post('/login', async (req, res) => {
  const { email, password } = validate(loginSchema, req.body);
  checkLock(email);

  const user = await one(`SELECT ${ME}, password_hash AS "passwordHash" FROM users WHERE email = $1`, [email]);
  // same answer for "no such email" and "wrong password": don't tell which emails exist
  if (!user || !(await checkPassword(password, user.passwordHash))) {
    countFail(email);
    throw new HttpError(401, 'Wrong email or password');
  }

  fails.delete(email);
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
  const token = String(req.body?.refreshToken ?? '');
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
  const token = String(req.body?.refreshToken ?? '');
  if (token) await one('DELETE FROM refresh_tokens WHERE token_hash = $1', [hashToken(token)]);
  res.status(204).end();
});

// ---------- Settings → Sign in & security ----------

// "Change password": the current one first, so a stranger at an open laptop can't change it.
// Then every other device is signed out: people change a password when they think someone else knows it,
// and that someone may already be logged in. The device in body.refreshToken stays logged in.
auth.put('/password', requireAuth, async (req, res) => {
  const form = validate(passwordSchema, req.body);

  const user = await one('SELECT password_hash AS "passwordHash" FROM users WHERE id = $1', [req.userId]);
  if (!user) throw new HttpError(401, 'Log in again');
  if (!(await checkPassword(form.currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'This is not your current password', { currentPassword: 'This is not your current password' });
  }
  await transaction(async (db) => {
    await one('UPDATE users SET password_hash = $2 WHERE id = $1', [req.userId, await hashPassword(form.newPassword)], db);
    await one('DELETE FROM refresh_tokens WHERE user_id = $1 AND token_hash <> $2', [req.userId, hashToken(form.refreshToken)], db);
  });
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
