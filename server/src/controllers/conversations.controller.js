import { validate } from '../http.js';
import { messageSchema } from '../schemas.js';
import * as conversationsService from '../services/conversations.service.js';

export async function list(req, res) {
  res.json(await conversationsService.list(req.userId));
}

export async function messages(req, res) {
  const after = Math.max(0, Number.parseInt(req.query.after, 10) || 0);
  res.json(await conversationsService.messages(req.userId, req.params.userId, after));
}

export async function toggleStar(req, res) {
  res.json(await conversationsService.toggleStar(req.userId, req.params.userId));
}

export async function send(req, res) {
  const form = validate(messageSchema, req.body);
  res.status(201).json(await conversationsService.send(req.userId, req.params.userId, form));
}
