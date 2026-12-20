import * as notificationsService from '../services/notifications.service.js';

export async function list(req, res) {
  res.json(await notificationsService.list(req.userId));
}

export async function unread(req, res) {
  res.json({ unread: await notificationsService.unreadCount(req.userId) });
}

export async function readAll(req, res) {
  await notificationsService.readAll(req.userId);
  res.json({ unread: 0 });
}

export async function remove(req, res) {
  await notificationsService.remove(req.userId, req.params.id);
  res.json({ unread: await notificationsService.unreadCount(req.userId) });
}
