import { Router } from 'express';
import { requireAuth } from '../middleware/require-auth.js';
import * as authController from '../controllers/auth.controller.js';

export const auth = Router();

auth.post('/register', authController.register);
auth.post('/login', authController.login);
auth.post('/refresh', authController.refresh);
auth.post('/logout', authController.logout);
auth.get('/me', requireAuth, authController.me);
auth.put('/password', requireAuth, authController.changePassword);
auth.get('/sessions', requireAuth, authController.sessions);
auth.delete('/sessions', requireAuth, authController.signOutEverywhere);
