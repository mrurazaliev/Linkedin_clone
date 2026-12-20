import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createHash, randomUUID } from 'node:crypto';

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

export function verifyToken(token) {
  try {
    return jwt.verify(token, env.JWT_SECRET);
  } catch {
    return null;
  }
}
