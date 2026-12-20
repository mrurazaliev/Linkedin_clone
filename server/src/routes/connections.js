import { Router } from 'express';
import { requireAuth } from '../middleware/require-auth.js';
import * as connectionsController from '../controllers/connections.controller.js';

export const connections = Router();
connections.use(requireAuth);

connections.get('/', connectionsController.list);
connections.get('/requests', connectionsController.requests);
connections.get('/sent', connectionsController.sent);
connections.post('/:userId', connectionsController.sendRequest);
connections.put('/:id/accept', connectionsController.accept);
connections.put('/:id/decline', connectionsController.decline);
connections.delete('/:id', connectionsController.remove);
