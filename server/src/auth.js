import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { HttpError } from './http.js';

const env = {
  JWT_SECRET: process.env.JWT_SECRET ?? '',
  JWT_TTL: process.env.JWT_TTL || '7d',
};

// called once when the API starts: fail fast instead of signing tokens with an empty secret
export function checkJwtConfig() {
  if (env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET in server/.env is missing or shorter than 32 characters (see .env.example). '
      + `Make one with: node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"`);
  }
}

// ---------- passwords ----------

// bcrypt with 10 rounds: slow on purpose, so a stolen users.json is hard to crack
export function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export function checkPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

// ---------- token ----------

// { sub: userId } signed with JWT_SECRET, lives JWT_TTL (7d)
export function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.JWT_SECRET, { expiresIn: env.JWT_TTL });
}

// middleware: "Authorization: Bearer <token>" -> req.userId (a number), else 401
export function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) throw new HttpError(401, 'Log in first');
  try {
    req.userId = Number(jwt.verify(token, env.JWT_SECRET).sub);
  } catch {
    throw new HttpError(401, 'Session expired, log in again');
  }
  next();
}

// ---------- what leaves the API ----------

// the columns of a user card, named the way the web app expects them (camelCase)
export const USER_CARD = `id, first_name AS "firstName", last_name AS "lastName", headline, avatar_url AS "avatarUrl"`;

// a user as other people see them: never passwordHash, never email
export function publicUser(user) {
  return { id: user.id, firstName: user.firstName, lastName: user.lastName, headline: user.headline, avatarUrl: user.avatarUrl };
}
