import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { one, q, transaction } from '../db.js';
import {
  hashPassword, checkPassword, signAccessToken, signRefreshToken, verifyRefreshToken, hashToken, requireAuth, USER_CARD,
} from '../auth.js';
import { HttpError, validate } from '../http.js';
import { loginSchema, passwordSchema, registerSchema } from '../schemas.js';

export const auth = Router();

const ME = `${USER_CARD}, email`;

const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
const fails = new Map();

function checkLock(email) {
  const entry = fails.get(email);
  if (!entry || entry.lockedUntil < Date.now()) return;
  const minutes = Math.ceil((entry.lockedUntil - Date.now()) / 60000);
  throw new HttpError(429, `Too many wrong tries. Try again in ${minutes} min`);
}

function countFail(email) {
  const entry = fails.get(email) ?? { count: 0, lockedUntil: 0 };
  if (entry.lockedUntil && entry.lockedUntil < Date.now()) entry.count = 0;
  entry.count += 1;
  entry.lockedUntil = entry.count >= MAX_FAILS ? Date.now() + LOCK_MS : 0;
  fails.set(email, entry);
}

async function newTokens(userId, db) {
  const refreshToken = signRefreshToken(userId);
  const { exp } = jwt.decode(refreshToken);
  await one(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, to_timestamp($3))',
    [userId, hashToken(refreshToken), exp],
    db,
  );
  return { accessToken: signAccessToken(userId), refreshToken };
}

auth.post('/register', async (req, res) => {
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
  if (!user) throw new HttpError(401, 'Log in again');
  res.json(user);
});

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
    if (!row) throw new HttpError(401, 'Session expired, log in again');
    await one(`DELETE FROM refresh_tokens WHERE expires_at < now() OR revoked_at < now() - interval '1 day'`, [], db);
    return newTokens(row.userId, db);
  });
  res.json(tokens);
});

auth.post('/logout', async (req, res) => {
  const token = String(req.body?.refreshToken ?? '');
  if (token) await one('DELETE FROM refresh_tokens WHERE token_hash = $1', [hashToken(token)]);
  res.status(204).end();
});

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

auth.get('/sessions', requireAuth, async (req, res) => {
  const rows = await q(
    `SELECT id, created_at AS "createdAt", expires_at AS "expiresAt" FROM refresh_tokens
     WHERE user_id = $1 AND revoked_at IS NULL AND expires_at > now() ORDER BY created_at DESC`,
    [req.userId],
  );
  res.json(rows);
});

auth.delete('/sessions', requireAuth, async (req, res) => {
  await q('DELETE FROM refresh_tokens WHERE user_id = $1', [req.userId]);
  res.status(204).end();
});
