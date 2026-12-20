import { verifyToken } from '../auth.js';
import { HttpError } from '../http.js';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) throw new HttpError(401, 'Log in first');
  const payload = verifyToken(token);
  if (!payload) throw new HttpError(401, 'Session expired, log in again');
  if (payload.type === 'refresh') throw new HttpError(401, 'Use the access token here');
  req.userId = Number(payload.sub);
  next();
}
