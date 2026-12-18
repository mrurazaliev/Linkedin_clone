import { Router } from 'express';
import { readData, writeData, nextId } from '../db.js';
import { hashPassword, checkPassword, signToken, requireAuth, publicUser } from '../auth.js';
import { HttpError } from '../http.js';

export const auth = Router();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// the logged-in user sees their own email too
const me = (user) => ({ ...publicUser(user), email: user.email });

const text = (value) => String(value ?? '').trim();

auth.post('/register', async (req, res) => {
  const form = {
    firstName: text(req.body.firstName),
    lastName: text(req.body.lastName),
    email: text(req.body.email).toLowerCase(),
    password: String(req.body.password ?? ''),
    headline: text(req.body.headline),
  };

  // one message per field, in the form's order, so the page can show each under its input
  const errors = {};
  if (!form.firstName) errors.firstName = 'First name is required';
  if (!form.lastName) errors.lastName = 'Last name is required';
  if (!EMAIL.test(form.email)) errors.email = 'Enter a valid email';
  if (form.password.length < 6) errors.password = 'Password must be at least 6 characters';
  if (!form.headline) errors.headline = 'Headline is required';

  const users = readData('users');
  if (!errors.email && users.some((u) => u.email === form.email)) errors.email = 'This email is already taken';
  if (Object.keys(errors).length) throw new HttpError(400, 'Check the form', errors);

  const user = {
    id: nextId(users),
    firstName: form.firstName,
    lastName: form.lastName,
    email: form.email,
    passwordHash: await hashPassword(form.password),
    headline: form.headline,
    location: '',
    about: '',
    avatarUrl: '',
    coverUrl: '',
    experience: [],
    education: [],
    skills: [],
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  writeData('users', users);

  res.status(201).json({ token: signToken(user.id), user: me(user) });
});

auth.post('/login', async (req, res) => {
  const email = text(req.body.email).toLowerCase();
  const password = String(req.body.password ?? '');
  if (!email || !password) throw new HttpError(400, 'Enter email and password');

  const user = readData('users').find((u) => u.email === email);
  // same answer for "no such email" and "wrong password": don't tell which emails exist
  if (!user || !(await checkPassword(password, user.passwordHash))) throw new HttpError(401, 'Wrong email or password');

  res.json({ token: signToken(user.id), user: me(user) });
});

auth.get('/me', requireAuth, (req, res) => {
  const user = readData('users').find((u) => u.id === req.userId);
  // a valid token for a user that is gone (npm run seed) counts as logged out
  if (!user) throw new HttpError(401, 'Log in again');
  res.json(me(user));
});
