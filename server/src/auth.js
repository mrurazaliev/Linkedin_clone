import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createHash, randomUUID } from 'node:crypto';
import { HttpError } from './http.js';

const env = {
  JWT_SECRET: process.env.JWT_SECRET ?? '',
  JWT_ACCESS_TTL: process.env.JWT_ACCESS_TTL || '15m',
  JWT_REFRESH_TTL: process.env.JWT_REFRESH_TTL || '7d',
};

// called once when the API starts: fail fast instead of signing tokens with an empty secret
// The example value from .env.example is refused too: it is public on GitHub, so anyone could sign tokens with it
export function checkJwtConfig() {
  if (env.JWT_SECRET.length < 32 || env.JWT_SECRET.includes('change-me')) {
    throw new Error('JWT_SECRET in server/.env is missing, shorter than 32 characters or still the example value (see .env.example). '
      + `Make one with: node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"`);
  }
}

// ---------- passwords ----------

// bcrypt with 10 rounds: slow on purpose, so a stolen users table is hard to crack
export function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export function checkPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

// ---------- tokens (docs/tz.md → «Токены») ----------
// access token:  { sub: userId }, lives JWT_ACCESS_TTL (15m). Sent with every request, not kept in the database.
// refresh token: { sub: userId, type: 'refresh', jti: random }, lives JWT_REFRESH_TTL (7d).
//                Only its sha256 hash is kept in refresh_tokens, so a stolen database can't be used to log in,
//                and deleting the row logs that device out.
// Both are signed with JWT_SECRET; the type field stops a refresh token from working as an access token.

export function signAccessToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.JWT_SECRET, { expiresIn: env.JWT_ACCESS_TTL });
}

// jti: a random id, so two tokens made in the same second are still different
export function signRefreshToken(userId) {
  return jwt.sign({ sub: String(userId), type: 'refresh', jti: randomUUID() }, env.JWT_SECRET, { expiresIn: env.JWT_REFRESH_TTL });
}

// payload of a good refresh token, or null when it is wrong, expired or not a refresh token
export function verifyRefreshToken(token) {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    return payload.type === 'refresh' ? payload : null;
  } catch {
    return null;
  }
}

// what goes into refresh_tokens.token_hash. sha256, not bcrypt: the token is already long and random,
// and we need to find the row by it
export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

// middleware: "Authorization: Bearer <access token>" -> req.userId (a number), else 401
export function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) throw new HttpError(401, 'Log in first');
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Session expired, log in again');
  }
  if (payload.type === 'refresh') throw new HttpError(401, 'Use the access token here');
  req.userId = Number(payload.sub);
  next();
}

// ---------- what leaves the API ----------

// the columns of a user card, named the way the web app expects them (camelCase)
export const USER_CARD = `id, first_name AS "firstName", last_name AS "lastName", headline, avatar_url AS "avatarUrl"`;

// a user as other people see them: never passwordHash, never email
export function publicUser(user) {
  return { id: user.id, firstName: user.firstName, lastName: user.lastName, headline: user.headline, avatarUrl: user.avatarUrl };
}
