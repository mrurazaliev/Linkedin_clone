import * as followsService from '../services/follows.service.js';

export async function list(req, res) {
  res.json(await followsService.list(req.userId));
}

export async function toggle(req, res) {
  res.json(await followsService.toggle(req.userId, req.params.userId));
}
