import { one, q, USER_CARD } from '../db.js';
import { HttpError } from '../http.js';

const EXPERIENCE = `id, title, company, from_month AS "from", to_month AS "to", description`;
const EDUCATION = `id, school, field, from_year AS "from", to_year AS "to"`;

export async function getProfile(userId, meId) {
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

  let connection = null;
  if (userId !== meId) {
    const row = await one(
      `SELECT * FROM connections
       WHERE status <> 'declined' AND ((sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1))`,
      [userId, meId],
    );
    if (row) connection = { id: row.id, status: row.status, incoming: row.receiver_id === meId };
  }

  const languages = await q('SELECT id, name, level FROM languages WHERE user_id = $1 ORDER BY id', [userId]);

  return { ...user, experience, education, languages, connectionsCount: count.n, connection };
}

export async function search(meId, text) {
  if (!text) return [];
  return q(
    `SELECT ${USER_CARD} FROM users
     WHERE id <> $1 AND (first_name || ' ' || last_name ILIKE $2 OR headline ILIKE $2)
     ORDER BY first_name, last_name`,
    [meId, `%${text.replace(/[\\%_]/g, '\\$&')}%`],
  );
}

export async function suggestions(meId) {
  const people = await q(
    `SELECT ${USER_CARD} FROM users u
     WHERE u.id <> $1 AND NOT EXISTS (
       SELECT 1 FROM connections c
       WHERE ((c.sender_id = $1 AND c.receiver_id = u.id) OR (c.sender_id = u.id AND c.receiver_id = $1))
         AND NOT (c.sender_id = $1 AND c.status = 'pending'))
     ORDER BY u.id LIMIT 8`,
    [meId],
  );
  for (const person of people) {
    const sent = await one("SELECT id FROM connections WHERE sender_id = $1 AND receiver_id = $2 AND status = 'pending'", [meId, person.id]);
    person.requestId = sent ? sent.id : null;
  }
  for (const person of people) {
    const row = await one(
      `SELECT count(*)::int AS n FROM users x
       WHERE EXISTS (SELECT 1 FROM connections c WHERE c.status = 'accepted'
                     AND ((c.sender_id = x.id AND c.receiver_id = $1) OR (c.sender_id = $1 AND c.receiver_id = x.id)))
         AND EXISTS (SELECT 1 FROM connections c WHERE c.status = 'accepted'
                     AND ((c.sender_id = x.id AND c.receiver_id = $2) OR (c.sender_id = $2 AND c.receiver_id = x.id)))`,
      [meId, person.id],
    );
    person.mutualCount = row.n;
  }
  return people;
}

export async function updateProfile(meId, form) {
  await q(
    `UPDATE users SET first_name = $2, last_name = $3, headline = $4, location = $5, about = $6, avatar_url = $7, cover_url = $8
     WHERE id = $1`,
    [meId, form.firstName, form.lastName, form.headline, form.location, form.about, form.avatarUrl, form.coverUrl],
  );
  return getProfile(meId, meId);
}

export async function updateJobPreferences(meId, form) {
  await q('UPDATE users SET open_to_titles = $2, open_to_locations = $3, open_to_remote = $4 WHERE id = $1',
    [meId, form.titles, form.locations, form.remote]);
  return getProfile(meId, meId);
}

export async function addExperience(meId, e) {
  await q('INSERT INTO experience (user_id, title, company, from_month, to_month, description) VALUES ($1, $2, $3, $4, $5, $6)',
    [meId, e.title, e.company, e.from, e.to, e.description]);
  return getProfile(meId, meId);
}

export async function updateExperience(meId, expId, e) {
  const changed = await one(
    `UPDATE experience SET title = $3, company = $4, from_month = $5, to_month = $6, description = $7
     WHERE id = $1 AND user_id = $2 RETURNING id`,
    [expId, meId, e.title, e.company, e.from, e.to, e.description],
  );
  if (!changed) throw new HttpError(404, 'Experience not found');
  return getProfile(meId, meId);
}

export async function deleteExperience(meId, expId) {
  await q('DELETE FROM experience WHERE id = $1 AND user_id = $2', [expId, meId]);
  return getProfile(meId, meId);
}

export async function addEducation(meId, item) {
  await q('INSERT INTO education (user_id, school, field, from_year, to_year) VALUES ($1, $2, $3, $4, $5)',
    [meId, item.school, item.field, item.from, item.to]);
  return getProfile(meId, meId);
}

export async function deleteEducation(meId, eduId) {
  await q('DELETE FROM education WHERE id = $1 AND user_id = $2', [eduId, meId]);
  return getProfile(meId, meId);
}

export async function addSkill(meId, skill) {
  const { skills } = await one('SELECT skills FROM users WHERE id = $1', [meId]);
  if (skills.some((s) => s.toLowerCase() === skill.toLowerCase())) throw new HttpError(400, 'You already have this skill');
  await q('UPDATE users SET skills = $2 WHERE id = $1', [meId, [...skills, skill]]);
  return getProfile(meId, meId);
}

export async function removeSkill(meId, skill) {
  const { skills } = await one('SELECT skills FROM users WHERE id = $1', [meId]);
  const left = skills.filter((s) => s.toLowerCase() !== skill.toLowerCase());
  await q('UPDATE users SET skills = $2 WHERE id = $1', [meId, left]);
  return getProfile(meId, meId);
}

export async function addLanguage(meId, form) {
  const same = await one('SELECT id FROM languages WHERE user_id = $1 AND lower(name) = lower($2)', [meId, form.name]);
  if (same) throw new HttpError(400, 'You already added this language', { name: 'You already added this language' });
  await q('INSERT INTO languages (user_id, name, level) VALUES ($1, $2, $3)', [meId, form.name, form.level]);
  return getProfile(meId, meId);
}

export async function deleteLanguage(meId, langId) {
  await q('DELETE FROM languages WHERE id = $1 AND user_id = $2', [langId, meId]);
  return getProfile(meId, meId);
}
