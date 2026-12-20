import { Router } from 'express';
import { requireAuth } from '../middleware/require-auth.js';
import * as conversationsController from '../controllers/conversations.controller.js';

export const conversations = Router();
conversations.use(requireAuth);

conversations.get('/', conversationsController.list);
conversations.get('/:userId/messages', conversationsController.messages);
conversations.post('/:userId/star', conversationsController.toggleStar);
conversations.post('/:userId/messages', conversationsController.send);
