import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createHash, randomUUID } from 'node:crypto';
import { HttpError } from './http.js';

const env = {
  JWT_SECRET: process.env.JWT_SECRET ?? '',
  JWT_ACCESS_TTL: process.env.JWT_ACCESS_TTL || '15m',
  JWT_REFRESH_TTL: process.env.JWT_REFRESH_TTL || '7d',
};

export function checkJwtConfig() {
  if (env.JWT_SECRET.length < 32 || env.JWT_SECRET.includes('change-me')) {
    throw new Error('JWT_SECRET in server/.env is missing, shorter than 32 characters or still the example value (see .env.example). '
      + `Make one with: node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"`);
  }
}

export function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export function checkPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

export function signAccessToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.JWT_SECRET, { expiresIn: env.JWT_ACCESS_TTL });
}

export function signRefreshToken(userId) {
  return jwt.sign({ sub: String(userId), type: 'refresh', jti: randomUUID() }, env.JWT_SECRET, { expiresIn: env.JWT_REFRESH_TTL });
}

export function verifyRefreshToken(token) {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    return payload.type === 'refresh' ? payload : null;
  } catch {
    return null;
  }
}

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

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

export const USER_CARD = `id, first_name AS "firstName", last_name AS "lastName", headline, avatar_url AS "avatarUrl"`;

export function publicUser(user) {
  return { id: user.id, firstName: user.firstName, lastName: user.lastName, headline: user.headline, avatarUrl: user.avatarUrl };
}
