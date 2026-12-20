import { validate } from '../http.js';
import { applySchema } from '../schemas.js';
import * as jobsService from '../services/jobs.service.js';

export async function list(req, res) {
  res.json(await jobsService.list(req.userId));
}

export async function get(req, res) {
  res.json(await jobsService.get(req.userId, req.params.id));
}

export async function toggleSave(req, res) {
  res.json(await jobsService.toggleSave(req.userId, req.params.id));
}

export async function getApplication(req, res) {
  res.json(await jobsService.getApplication(req.userId, req.params.id));
}

export async function apply(req, res) {
  const form = validate(applySchema, req.body);
  await jobsService.apply(req.userId, req.params.id, form);
  res.status(201).json({ ok: true });
}
