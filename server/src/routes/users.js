import { Router } from 'express';
import { one, q } from '../db.js';
import { requireAuth, USER_CARD } from '../auth.js';
import { HttpError, validate } from '../http.js';
import { educationSchema, experienceSchema, jobPreferencesSchema, languageSchema, profileSchema, skillSchema } from '../schemas.js';

export const users = Router();
users.use(requireAuth);

const text = (value) => String(value ?? '').trim();

// an id from the URL as a number Postgres accepts, or 0 (no row has id 0, so the query finds nothing)
const idFrom = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id < 2 ** 31 ? id : 0;
};

const EXPERIENCE = `id, title, company, from_month AS "from", to_month AS "to", description`;
const EDUCATION = `id, school, field, from_year AS "from", to_year AS "to"`;

// the full profile page: card, about, experience, education, skills, connections count,
// and the connection between me and this user (for the Connect / Pending / Message button)
async function profileView(userId, meId) {
  const user = await one(
    `SELECT ${USER_CARD}, location, about, cover_url AS "coverUrl", skills, created_at AS "createdAt",
       json_build_object('titles', open_to_titles, 'locations', open_to_locations, 'remote', open_to_remote) AS "openTo"
     FROM users WHERE id = $1`,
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

// ---------- exact paths first, so "/search" and "/me" are not read as an :id ----------

// ?q= matches first + last name or headline, case-insensitive; empty q -> nobody
users.get('/search', async (req, res) => {
  const search = text(req.query.q);
  if (!search) return res.json([]);
  const found = await q(
    `SELECT ${USER_CARD} FROM users
     WHERE id <> $1 AND (first_name || ' ' || last_name ILIKE $2 OR headline ILIKE $2)
     ORDER BY first_name, last_name`,
    // % and _ typed by the user are letters here, not ILIKE wildcards
    [req.userId, `%${search.replace(/[\\%_]/g, '\\$&')}%`],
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
  // a picture is a link, or one picked on the computer (data:image/..., about 2 MB at most): see schemas.js
  const form = validate(profileSchema, req.body);

  await q(
    `UPDATE users SET first_name = $2, last_name = $3, headline = $4, location = $5, about = $6, avatar_url = $7, cover_url = $8
     WHERE id = $1`,
    [req.userId, form.firstName, form.lastName, form.headline, form.location, form.about, form.avatarUrl, form.coverUrl],
  );
  res.json(await profileView(req.userId, req.userId));
});

// "Open to work": the onboarding's "What kind of jobs are you interested in?" and the profile's "Open to" button.
// { titles: [], locations: [], remote: false } turns it off
users.put('/me/job-preferences', async (req, res) => {
  const form = validate(jobPreferencesSchema, req.body);
  await q('UPDATE users SET open_to_titles = $2, open_to_locations = $3, open_to_remote = $4 WHERE id = $1',
    [req.userId, form.titles, form.locations, form.remote]);
  res.json(await profileView(req.userId, req.userId));
});

// ---------- experience ----------

users.post('/me/experience', async (req, res) => {
  const e = validate(experienceSchema, req.body);
  await q('INSERT INTO experience (user_id, title, company, from_month, to_month, description) VALUES ($1, $2, $3, $4, $5, $6)',
    [req.userId, e.title, e.company, e.from, e.to, e.description]);
  res.json(await profileView(req.userId, req.userId));
});

users.put('/me/experience/:expId', async (req, res) => {
  const e = validate(experienceSchema, req.body);
  // "AND user_id = me": nobody can change someone else's experience by guessing an id
  const changed = await one(
    `UPDATE experience SET title = $3, company = $4, from_month = $5, to_month = $6, description = $7
     WHERE id = $1 AND user_id = $2 RETURNING id`,
    [idFrom(req.params.expId), req.userId, e.title, e.company, e.from, e.to, e.description],
  );
  if (!changed) throw new HttpError(404, 'Experience not found');
  res.json(await profileView(req.userId, req.userId));
});

users.delete('/me/experience/:expId', async (req, res) => {
  await q('DELETE FROM experience WHERE id = $1 AND user_id = $2', [idFrom(req.params.expId), req.userId]);
  res.json(await profileView(req.userId, req.userId));
});

// ---------- education ----------

users.post('/me/education', async (req, res) => {
  const item = validate(educationSchema, req.body);

  await q('INSERT INTO education (user_id, school, field, from_year, to_year) VALUES ($1, $2, $3, $4, $5)',
    [req.userId, item.school, item.field, item.from, item.to]);
  res.json(await profileView(req.userId, req.userId));
});

users.delete('/me/education/:eduId', async (req, res) => {
  await q('DELETE FROM education WHERE id = $1 AND user_id = $2', [idFrom(req.params.eduId), req.userId]);
  res.json(await profileView(req.userId, req.userId));
});

// ---------- skills: a text[] column, compared without case ----------

users.post('/me/skills', async (req, res) => {
  const { skill } = validate(skillSchema, req.body);
  const { skills } = await one('SELECT skills FROM users WHERE id = $1', [req.userId]);
  if (skills.some((s) => s.toLowerCase() === skill.toLowerCase())) throw new HttpError(400, 'You already have this skill');
  await q('UPDATE users SET skills = $2 WHERE id = $1', [req.userId, [...skills, skill]]);
  res.json(await profileView(req.userId, req.userId));
});

users.delete('/me/skills', async (req, res) => {
  const skill = text(req.body?.skill).toLowerCase();
  const { skills } = await one('SELECT skills FROM users WHERE id = $1', [req.userId]);
  const left = skills.filter((s) => s.toLowerCase() !== skill);
  await q('UPDATE users SET skills = $2 WHERE id = $1', [req.userId, left]);
  res.json(await profileView(req.userId, req.userId));
});

// ---------- languages: "English · Professional working" ----------

// the levels are LANGUAGE_LEVELS in schemas.js
users.post('/me/languages', async (req, res) => {
  const form = validate(languageSchema, req.body);

  const same = await one('SELECT id FROM languages WHERE user_id = $1 AND lower(name) = lower($2)', [req.userId, form.name]);
  if (same) throw new HttpError(400, 'You already added this language', { name: 'You already added this language' });
  await q('INSERT INTO languages (user_id, name, level) VALUES ($1, $2, $3)', [req.userId, form.name, form.level]);
  res.json(await profileView(req.userId, req.userId));
});

users.delete('/me/languages/:langId', async (req, res) => {
  await q('DELETE FROM languages WHERE id = $1 AND user_id = $2', [idFrom(req.params.langId), req.userId]);
  res.json(await profileView(req.userId, req.userId));
});

// ---------- anyone's profile (last, so it doesn't catch the paths above) ----------

users.get('/:id', async (req, res) => {
  const id = idFrom(req.params.id);
  if (!id) throw new HttpError(404, 'User not found');
  res.json(await profileView(id, req.userId));
});
