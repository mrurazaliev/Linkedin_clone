import { HttpError, validate } from '../http.js';
import { educationSchema, experienceSchema, jobPreferencesSchema, languageSchema, profileSchema, skillSchema } from '../schemas.js';
import * as usersService from '../services/users.service.js';

const text = (value) => String(value ?? '').trim();

const idFrom = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id < 2 ** 31 ? id : 0;
};

export async function search(req, res) {
  res.json(await usersService.search(req.userId, text(req.query.q)));
}

export async function suggestions(req, res) {
  res.json(await usersService.suggestions(req.userId));
}

export async function getProfile(req, res) {
  const id = idFrom(req.params.id);
  if (!id) throw new HttpError(404, 'User not found');
  res.json(await usersService.getProfile(id, req.userId));
}

export async function updateProfile(req, res) {
  const form = validate(profileSchema, req.body);
  res.json(await usersService.updateProfile(req.userId, form));
}

export async function updateJobPreferences(req, res) {
  const form = validate(jobPreferencesSchema, req.body);
  res.json(await usersService.updateJobPreferences(req.userId, form));
}

export async function addExperience(req, res) {
  const form = validate(experienceSchema, req.body);
  res.json(await usersService.addExperience(req.userId, form));
}

export async function updateExperience(req, res) {
  const form = validate(experienceSchema, req.body);
  res.json(await usersService.updateExperience(req.userId, idFrom(req.params.expId), form));
}

export async function deleteExperience(req, res) {
  res.json(await usersService.deleteExperience(req.userId, idFrom(req.params.expId)));
}

export async function addEducation(req, res) {
  const form = validate(educationSchema, req.body);
  res.json(await usersService.addEducation(req.userId, form));
}

export async function deleteEducation(req, res) {
  res.json(await usersService.deleteEducation(req.userId, idFrom(req.params.eduId)));
}

export async function addSkill(req, res) {
  const { skill } = validate(skillSchema, req.body);
  res.json(await usersService.addSkill(req.userId, skill));
}

export async function removeSkill(req, res) {
  res.json(await usersService.removeSkill(req.userId, text(req.body?.skill)));
}

export async function addLanguage(req, res) {
  const form = validate(languageSchema, req.body);
  res.json(await usersService.addLanguage(req.userId, form));
}

export async function deleteLanguage(req, res) {
  res.json(await usersService.deleteLanguage(req.userId, idFrom(req.params.langId)));
}
