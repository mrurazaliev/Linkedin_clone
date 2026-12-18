import { Router } from 'express';
import { one, q } from '../db.js';
import { requireAuth } from '../auth.js';
import { HttpError } from '../http.js';

export const jobs = Router();
jobs.use(requireAuth);

const text = (value) => String(value ?? '').trim();

// "applied": did I ($1) already apply? the page shows "Applied" instead of the button
const JOB = `SELECT id, title, company, location, type, description, requirements, created_at AS "createdAt",
    EXISTS (SELECT 1 FROM applications a WHERE a.job_id = jobs.id AND a.user_id = $1) AS applied
  FROM jobs`;

async function findJob(id, meId) {
  const job = Number.isInteger(Number(id)) ? await one(`${JOB} WHERE id = $2`, [meId, Number(id)]) : null;
  if (!job) throw new HttpError(404, 'Job not found');
  return job;
}

// newest first
jobs.get('/', async (req, res) => {
  res.json(await q(`${JOB} ORDER BY created_at DESC`, [req.userId]));
});

jobs.get('/:id', async (req, res) => {
  res.json(await findJob(req.params.id, req.userId));
});

// one application per job and user (the table has UNIQUE (job_id, user_id) too)
jobs.post('/:id/apply', async (req, res) => {
  const job = await findJob(req.params.id, req.userId);
  const form = { coverLetter: text(req.body.coverLetter), cvUrl: text(req.body.cvUrl) };
  const errors = {};
  if (!form.coverLetter) errors.coverLetter = 'Write a few words about yourself';
  if (!/^https?:\/\//.test(form.cvUrl)) errors.cvUrl = 'Add a link to your CV (http:// or https://)';
  if (Object.keys(errors).length) throw new HttpError(400, 'Check the form', errors);
  if (job.applied) throw new HttpError(400, 'You already applied');

  await q('INSERT INTO applications (job_id, user_id, cover_letter, cv_url) VALUES ($1, $2, $3, $4)',
    [job.id, req.userId, form.coverLetter, form.cvUrl]);
  res.status(201).json({ ok: true });
});
