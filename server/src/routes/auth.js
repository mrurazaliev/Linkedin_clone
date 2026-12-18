import { Router } from 'express';
import { one } from '../db.js';
import { hashPassword, checkPassword, signToken, requireAuth, USER_CARD } from '../auth.js';
import { HttpError } from '../http.js';

export const auth = Router();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// the logged-in user sees their own email too
const ME = `${USER_CARD}, email`;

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
  if (!errors.email && await one('SELECT 1 FROM users WHERE email = $1', [form.email])) errors.email = 'This email is already taken';
  if (Object.keys(errors).length) throw new HttpError(400, 'Check the form', errors);

  const user = await one(
    `INSERT INTO users (first_name, last_name, email, password_hash, headline) VALUES ($1, $2, $3, $4, $5) RETURNING ${ME}`,
    [form.firstName, form.lastName, form.email, await hashPassword(form.password), form.headline],
  );
  res.status(201).json({ token: signToken(user.id), user });
});

auth.post('/login', async (req, res) => {
  const email = text(req.body.email).toLowerCase();
  const password = String(req.body.password ?? '');
  if (!email || !password) throw new HttpError(400, 'Enter email and password');

  const user = await one(`SELECT ${ME}, password_hash AS "passwordHash" FROM users WHERE email = $1`, [email]);
  // same answer for "no such email" and "wrong password": don't tell which emails exist
  if (!user || !(await checkPassword(password, user.passwordHash))) throw new HttpError(401, 'Wrong email or password');

  const { passwordHash, ...me } = user;
  res.json({ token: signToken(me.id), user: me });
});

auth.get('/me', requireAuth, async (req, res) => {
  const user = await one(`SELECT ${ME} FROM users WHERE id = $1`, [req.userId]);
  // a valid token for a user that is gone (npm run seed) counts as logged out
  if (!user) throw new HttpError(401, 'Log in again');
  res.json(user);
});
