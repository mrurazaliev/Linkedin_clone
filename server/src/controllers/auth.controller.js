import { validate } from '../http.js';
import { loginSchema, passwordSchema, registerSchema } from '../schemas.js';
import * as authService from '../services/auth.service.js';

export async function register(req, res) {
  const form = validate(registerSchema, req.body);
  res.status(201).json(await authService.register(form));
}

export async function login(req, res) {
  const form = validate(loginSchema, req.body);
  res.json(await authService.login(form));
}

export async function me(req, res) {
  res.json(await authService.getMe(req.userId));
}

export async function refresh(req, res) {
  res.json(await authService.refresh(String(req.body?.refreshToken ?? '')));
}

export async function logout(req, res) {
  await authService.logout(String(req.body?.refreshToken ?? ''));
  res.status(204).end();
}

export async function changePassword(req, res) {
  const form = validate(passwordSchema, req.body);
  await authService.changePassword(req.userId, form);
  res.json({ ok: true });
}

export async function sessions(req, res) {
  res.json(await authService.listSessions(req.userId));
}

export async function signOutEverywhere(req, res) {
  await authService.deleteSessions(req.userId);
  res.status(204).end();
}
