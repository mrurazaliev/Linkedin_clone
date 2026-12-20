import { Router } from 'express';
import { requireAuth } from '../middleware/require-auth.js';
import * as usersController from '../controllers/users.controller.js';

export const users = Router();
users.use(requireAuth);

users.get('/search', usersController.search);
users.get('/suggestions', usersController.suggestions);
users.put('/me', usersController.updateProfile);
users.put('/me/job-preferences', usersController.updateJobPreferences);
users.post('/me/experience', usersController.addExperience);
users.put('/me/experience/:expId', usersController.updateExperience);
users.delete('/me/experience/:expId', usersController.deleteExperience);
users.post('/me/education', usersController.addEducation);
users.delete('/me/education/:eduId', usersController.deleteEducation);
users.post('/me/skills', usersController.addSkill);
users.delete('/me/skills', usersController.removeSkill);
users.post('/me/languages', usersController.addLanguage);
users.delete('/me/languages/:langId', usersController.deleteLanguage);
users.get('/:id', usersController.getProfile);
