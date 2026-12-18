import { Router } from 'express';
import { readData, writeData, nextId } from '../db.js';
import { requireAuth, publicUser } from '../auth.js';
import { HttpError } from '../http.js';

export const users = Router();
users.use(requireAuth);

const text = (value) => String(value ?? '').trim();

// the row between two users, whoever sent it (declined rows don't count)
function connectionBetween(connections, a, b) {
  return connections.find((c) => c.status !== 'declined'
    && ((c.senderId === a && c.receiverId === b) || (c.senderId === b && c.receiverId === a)));
}

// the full profile page: card, about, experience, education, skills, connections count,
// and the connection between me and this user (for the Connect / Pending / Message button)
function profileView(user, meId) {
  const connections = readData('connections');
  const row = user.id === meId ? null : connectionBetween(connections, user.id, meId);
  return {
    ...publicUser(user),
    location: user.location,
    about: user.about,
    coverUrl: user.coverUrl,
    experience: user.experience,
    education: user.education,
    skills: user.skills,
    connectionsCount: connections.filter((c) => c.status === 'accepted' && (c.senderId === user.id || c.receiverId === user.id)).length,
    connection: row ? { id: row.id, status: row.status, incoming: row.receiverId === meId } : null,
    createdAt: user.createdAt,
  };
}

// find me, let change() edit my row, save, answer with my fresh profile
function updateMe(req, res, change) {
  const rows = readData('users');
  const me = rows.find((u) => u.id === req.userId);
  if (!me) throw new HttpError(401, 'Log in again');
  change(me);
  writeData('users', rows);
  res.json(profileView(me, req.userId));
}

// experience: "2024-09" months, to = null means "Present"
function experienceFrom(body) {
  const item = {
    title: text(body.title),
    company: text(body.company),
    from: text(body.from),
    to: text(body.to) || null,
    description: text(body.description),
  };
  const errors = {};
  if (!item.title) errors.title = 'Title is required';
  if (!item.company) errors.company = 'Company is required';
  if (!item.from) errors.from = 'Start date is required';
  if (item.to && item.to < item.from) errors.to = 'End date is before the start';
  if (Object.keys(errors).length) throw new HttpError(400, 'Check the form', errors);
  return item;
}

// ---------- exact paths first, so "/search" and "/me" are not read as an :id ----------

// ?q= matches first + last name or headline, case-insensitive; empty q -> nobody
users.get('/search', (req, res) => {
  const q = text(req.query.q).toLowerCase();
  if (!q) return res.json([]);
  const found = readData('users').filter((u) => u.id !== req.userId
    && (`${u.firstName} ${u.lastName}`.toLowerCase().includes(q) || u.headline.toLowerCase().includes(q)));
  res.json(found.map(publicUser));
});

// people you may know: up to 5 users with no connection row with me (pending included)
users.get('/suggestions', (req, res) => {
  const connections = readData('connections');
  const known = new Set();
  for (const c of connections) {
    if (c.senderId === req.userId) known.add(c.receiverId);
    if (c.receiverId === req.userId) known.add(c.senderId);
  }
  const people = readData('users').filter((u) => u.id !== req.userId && !known.has(u.id)).slice(0, 5);
  res.json(people.map(publicUser));
});

users.put('/me', (req, res) => {
  const form = {
    firstName: text(req.body.firstName),
    lastName: text(req.body.lastName),
    headline: text(req.body.headline),
    location: text(req.body.location),
    about: text(req.body.about),
    avatarUrl: text(req.body.avatarUrl),
    coverUrl: text(req.body.coverUrl),
  };
  const errors = {};
  if (!form.firstName) errors.firstName = 'First name is required';
  if (!form.lastName) errors.lastName = 'Last name is required';
  if (!form.headline) errors.headline = 'Headline is required';
  for (const key of ['avatarUrl', 'coverUrl']) {
    if (form[key] && !/^https?:\/\//.test(form[key])) errors[key] = 'Use a link that starts with http:// or https://';
  }
  if (Object.keys(errors).length) throw new HttpError(400, 'Check the form', errors);

  updateMe(req, res, (me) => Object.assign(me, form));
});

// ---------- experience ----------

users.post('/me/experience', (req, res) => {
  const item = experienceFrom(req.body);
  updateMe(req, res, (me) => me.experience.push({ id: nextId(me.experience), ...item }));
});

users.put('/me/experience/:expId', (req, res) => {
  const item = experienceFrom(req.body);
  updateMe(req, res, (me) => {
    const old = me.experience.find((e) => e.id === Number(req.params.expId));
    if (!old) throw new HttpError(404, 'Experience not found');
    Object.assign(old, item);
  });
});

users.delete('/me/experience/:expId', (req, res) => {
  updateMe(req, res, (me) => {
    me.experience = me.experience.filter((e) => e.id !== Number(req.params.expId));
  });
});

// ---------- education ----------

users.post('/me/education', (req, res) => {
  const item = { school: text(req.body.school), field: text(req.body.field), from: Number(req.body.from), to: Number(req.body.to) };
  const errors = {};
  if (!item.school) errors.school = 'School is required';
  if (!item.field) errors.field = 'Field of study is required';
  if (!Number.isInteger(item.from) || item.from < 1950) errors.from = 'Enter the start year';
  if (!Number.isInteger(item.to) || item.to < item.from) errors.to = 'End year must be after the start year';
  if (Object.keys(errors).length) throw new HttpError(400, 'Check the form', errors);

  updateMe(req, res, (me) => me.education.push({ id: nextId(me.education), ...item }));
});

users.delete('/me/education/:eduId', (req, res) => {
  updateMe(req, res, (me) => {
    me.education = me.education.filter((e) => e.id !== Number(req.params.eduId));
  });
});

// ---------- skills: plain strings, compared without case ----------

users.post('/me/skills', (req, res) => {
  const skill = text(req.body.skill);
  if (!skill) throw new HttpError(400, 'Skill is required');
  updateMe(req, res, (me) => {
    if (me.skills.some((s) => s.toLowerCase() === skill.toLowerCase())) throw new HttpError(400, 'You already have this skill');
    me.skills.push(skill);
  });
});

users.delete('/me/skills', (req, res) => {
  const skill = text(req.body.skill).toLowerCase();
  updateMe(req, res, (me) => {
    me.skills = me.skills.filter((s) => s.toLowerCase() !== skill);
  });
});

// ---------- anyone's profile (last, so it doesn't catch the paths above) ----------

users.get('/:id', (req, res) => {
  const user = readData('users').find((u) => u.id === Number(req.params.id));
  if (!user) throw new HttpError(404, 'User not found');
  res.json(profileView(user, req.userId));
});
