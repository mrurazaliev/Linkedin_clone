import { HttpError } from '../http.js';

export function notFound(req, res) {
  res.status(404).json({ message: 'Not found' });
}

export function errorHandler(error, req, res, next) {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message, ...(error.errors ? { errors: error.errors } : {}) });
  }
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });
  if (error.code === '23505') return res.status(400).json({ message: 'This already exists' });
  console.error(error);
  res.status(500).json({ message: 'Server error' });
}
