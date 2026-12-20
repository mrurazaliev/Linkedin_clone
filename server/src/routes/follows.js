import { Router } from 'express';
import { requireAuth } from '../middleware/require-auth.js';
import * as followsController from '../controllers/follows.controller.js';

export const follows = Router();
follows.use(requireAuth);

follows.get('/', followsController.list);
follows.post('/:userId', followsController.toggle);
