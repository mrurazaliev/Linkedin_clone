import { Router } from 'express';
import { one, q } from '../db.js';
import { requireAuth, USER_CARD } from '../auth.js';
import { HttpError } from '../http.js';

export const users = Router();
users.use(requireAuth);

const text = (value) => String(value ?? '').trim();

const EXPERIENCE = `id, title, company, from_month AS "from", to_month AS "to", description`;
const EDUCATION = `id, school, field, from_year AS "from", to_year AS "to"`;

// the full profile page: card, about, experience, education, skills, connections count,
// and the connection between me and this user (for the Connect / Pending / Message button)
async function profileView(userId, meId) {
  const user = await one(
    `SELECT ${USER_CARD}, location, about, cover_url AS "coverUrl", skills, created_at AS "createdAt" FROM users WHERE id = $1`,
    [userId],
  );
  if (!user) throw new HttpError(404, 'User not found');

  const experience = await q(`SELECT ${EXPERIENCE} FROM experience WHERE user_id = $1 ORDER BY from_month DESC, id`, [userId]);
  const education = await q(`SELECT ${EDUCATION} FROM education WHERE user_id = $1 ORDER BY from_year DESC, id`, [userId]);
  const count = await one(
    "SELECT count(*)::int AS n FROM connections WHERE status = 'accepted' AND (sender_id = $1 OR receiver_id = $1)",
    [userId],
  );

  // the row between me and this user; declined rows don't count, so the button shows "Connect" again
  let connection = null;
  if (userId !== meId) {
    const row = await one(
      `SELECT * FROM connections
       WHERE status <> 'declined' AND ((sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1))`,
      [userId, meId],
    );
    // incoming: they sent it to me, so I see "Accept" instead of "Pending"
    if (row) connection = { id: row.id, status: row.status, incoming: row.receiver_id === meId };
  }

  const languages = await q('SELECT id, name, level FROM languages WHERE user_id = $1 ORDER BY id', [userId]);

  return { ...user, experience, education, languages, connectionsCount: count.n, connection };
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
users.get('/search', async (req, res) => {
  const search = text(req.query.q);
  if (!search) return res.json([]);
  const found = await q(
    `SELECT ${USER_CARD} FROM users
     WHERE id <> $1 AND (first_name || ' ' || last_name ILIKE $2 OR headline ILIKE $2)
     ORDER BY first_name, last_name`,
    [req.userId, `%${search}%`],
  );
  res.json(found);
});

// people you may know: up to 8 users with no connection with me yet.
// A request I sent and they haven't answered keeps the card, so it can say "Pending" (requestId = that request)
users.get('/suggestions', async (req, res) => {
  const people = await q(
    `SELECT ${USER_CARD} FROM users u
     WHERE u.id <> $1 AND NOT EXISTS (
       SELECT 1 FROM connections c
       WHERE ((c.sender_id = $1 AND c.receiver_id = u.id) OR (c.sender_id = u.id AND c.receiver_id = $1))
         AND NOT (c.sender_id = $1 AND c.status = 'pending'))
     ORDER BY u.id LIMIT 8`,
    [req.userId],
  );
  for (const person of people) {
    const sent = await one("SELECT id FROM connections WHERE sender_id = $1 AND receiver_id = $2 AND status = 'pending'", [req.userId, person.id]);
    person.requestId = sent ? sent.id : null;
  }
  // "2 mutual connections" on the card: people connected both to me and to them
  for (const person of people) {
    const row = await one(
      `SELECT count(*)::int AS n FROM users x
       WHERE EXISTS (SELECT 1 FROM connections c WHERE c.status = 'accepted'
                     AND ((c.sender_id = x.id AND c.receiver_id = $1) OR (c.sender_id = $1 AND c.receiver_id = x.id)))
         AND EXISTS (SELECT 1 FROM connections c WHERE c.status = 'accepted'
                     AND ((c.sender_id = x.id AND c.receiver_id = $2) OR (c.sender_id = $2 AND c.receiver_id = x.id)))`,
      [req.userId, person.id],
    );
    person.mutualCount = row.n;
  }
  res.json(people);
});

users.put('/me', async (req, res) => {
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
  // a picture is a link, or one picked on the computer (data:image/..., about 2 MB at most)
  for (const key of ['avatarUrl', 'coverUrl']) {
    const isLink = /^https?:\/\//.test(form[key]);
    const isUpload = /^data:image\/(png|jpeg|webp|gif);base64,/.test(form[key]);
    if (form[key] && !isLink && !isUpload) errors[key] = 'Choose a picture from your computer';
    if (form[key].length > 3_000_000) errors[key] = 'This picture is too big. Choose one under 2 MB';
  }
  if (Object.keys(errors).length) throw new HttpError(400, 'Check the form', errors);

  await q(
    `UPDATE users SET first_name = $2, last_name = $3, headline = $4, location = $5, about = $6, avatar_url = $7, cover_url = $8
     WHERE id = $1`,
    [req.userId, form.firstName, form.lastName, form.headline, form.location, form.about, form.avatarUrl, form.coverUrl],
  );
  res.json(await profileView(req.userId, req.userId));
});

// ---------- experience ----------

users.post('/me/experience', async (req, res) => {
  const e = experienceFrom(req.body);
  await q('INSERT INTO experience (user_id, title, company, from_month, to_month, description) VALUES ($1, $2, $3, $4, $5, $6)',
    [req.userId, e.title, e.company, e.from, e.to, e.description]);
  res.json(await profileView(req.userId, req.userId));
});

users.put('/me/experience/:expId', async (req, res) => {
  const e = experienceFrom(req.body);
  // "AND user_id = me": nobody can change someone else's experience by guessing an id
  const changed = await one(
    `UPDATE experience SET title = $3, company = $4, from_month = $5, to_month = $6, description = $7
     WHERE id = $1 AND user_id = $2 RETURNING id`,
    [Number(req.params.expId), req.userId, e.title, e.company, e.from, e.to, e.description],
  );
  if (!changed) throw new HttpError(404, 'Experience not found');
  res.json(await profileView(req.userId, req.userId));
});

users.delete('/me/experience/:expId', async (req, res) => {
  await q('DELETE FROM experience WHERE id = $1 AND user_id = $2', [Number(req.params.expId), req.userId]);
  res.json(await profileView(req.userId, req.userId));
});

// ---------- education ----------

users.post('/me/education', async (req, res) => {
  const item = { school: text(req.body.school), field: text(req.body.field), from: Number(req.body.from), to: Number(req.body.to) };
  const errors = {};
  if (!item.school) errors.school = 'School is required';
  if (!item.field) errors.field = 'Field of study is required';
  if (!Number.isInteger(item.from) || item.from < 1950) errors.from = 'Enter the start year';
  if (!Number.isInteger(item.to) || item.to < item.from) errors.to = 'End year must be after the start year';
  if (Object.keys(errors).length) throw new HttpError(400, 'Check the form', errors);

  await q('INSERT INTO education (user_id, school, field, from_year, to_year) VALUES ($1, $2, $3, $4, $5)',
    [req.userId, item.school, item.field, item.from, item.to]);
  res.json(await profileView(req.userId, req.userId));
});

users.delete('/me/education/:eduId', async (req, res) => {
  await q('DELETE FROM education WHERE id = $1 AND user_id = $2', [Number(req.params.eduId), req.userId]);
  res.json(await profileView(req.userId, req.userId));
});

// ---------- skills: a text[] column, compared without case ----------

users.post('/me/skills', async (req, res) => {
  const skill = text(req.body.skill);
  if (!skill) throw new HttpError(400, 'Skill is required');
  const { skills } = await one('SELECT skills FROM users WHERE id = $1', [req.userId]);
  if (skills.some((s) => s.toLowerCase() === skill.toLowerCase())) throw new HttpError(400, 'You already have this skill');
  await q('UPDATE users SET skills = $2 WHERE id = $1', [req.userId, [...skills, skill]]);
  res.json(await profileView(req.userId, req.userId));
});

users.delete('/me/skills', async (req, res) => {
  const skill = text(req.body.skill).toLowerCase();
  const { skills } = await one('SELECT skills FROM users WHERE id = $1', [req.userId]);
  const left = skills.filter((s) => s.toLowerCase() !== skill);
  await q('UPDATE users SET skills = $2 WHERE id = $1', [req.userId, left]);
  res.json(await profileView(req.userId, req.userId));
});

// ---------- languages: "English · Professional working" ----------

const LANGUAGE_LEVELS = ['Elementary', 'Limited working', 'Professional working', 'Full professional', 'Native or bilingual'];

users.post('/me/languages', async (req, res) => {
  const form = { name: text(req.body.name), level: text(req.body.level) };
  const errors = {};
  if (!form.name) errors.name = 'Language is required';
  if (form.name.length > 40) errors.name = 'Keep it under 40 characters';
  if (!LANGUAGE_LEVELS.includes(form.level)) errors.level = 'Choose a level';
  if (Object.keys(errors).length) throw new HttpError(400, 'Check the form', errors);

  const same = await one('SELECT id FROM languages WHERE user_id = $1 AND lower(name) = lower($2)', [req.userId, form.name]);
  if (same) throw new HttpError(400, 'You already added this language', { name: 'You already added this language' });
  await q('INSERT INTO languages (user_id, name, level) VALUES ($1, $2, $3)', [req.userId, form.name, form.level]);
  res.json(await profileView(req.userId, req.userId));
});

users.delete('/me/languages/:langId', async (req, res) => {
  await q('DELETE FROM languages WHERE id = $1 AND user_id = $2', [Number(req.params.langId), req.userId]);
  res.json(await profileView(req.userId, req.userId));
});

// ---------- anyone's profile (last, so it doesn't catch the paths above) ----------

users.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new HttpError(404, 'User not found');
  res.json(await profileView(id, req.userId));
});
