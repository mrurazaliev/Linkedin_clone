import { Router } from 'express';
import { requireAuth } from '../middleware/require-auth.js';
import * as notificationsController from '../controllers/notifications.controller.js';

export const notifications = Router();
notifications.use(requireAuth);

notifications.get('/', notificationsController.list);
notifications.get('/unread', notificationsController.unread);
notifications.put('/read-all', notificationsController.readAll);
notifications.delete('/:id', notificationsController.remove);
