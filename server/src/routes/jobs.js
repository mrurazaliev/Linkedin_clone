import { Router } from 'express';
import { requireAuth } from '../middleware/require-auth.js';
import * as jobsController from '../controllers/jobs.controller.js';

export const jobs = Router();
jobs.use(requireAuth);

jobs.get('/', jobsController.list);
jobs.get('/:id', jobsController.get);
jobs.post('/:id/save', jobsController.toggleSave);
jobs.get('/:id/application', jobsController.getApplication);
jobs.post('/:id/apply', jobsController.apply);
