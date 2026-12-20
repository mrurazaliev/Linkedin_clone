import * as connectionsService from '../services/connections.service.js';

export async function list(req, res) {
  res.json(await connectionsService.listConnections(req.userId));
}

export async function requests(req, res) {
  res.json(await connectionsService.listRequests(req.userId));
}

export async function sent(req, res) {
  res.json(await connectionsService.listSent(req.userId));
}

export async function sendRequest(req, res) {
  res.status(201).json(await connectionsService.sendRequest(req.userId, req.params.userId));
}

export async function accept(req, res) {
  res.json(await connectionsService.accept(req.userId, req.params.id));
}

export async function decline(req, res) {
  res.json(await connectionsService.decline(req.userId, req.params.id));
}

export async function remove(req, res) {
  await connectionsService.remove(req.userId, req.params.id);
  res.json({ ok: true });
}
