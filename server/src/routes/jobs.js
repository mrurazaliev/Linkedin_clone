import { Router } from 'express';
import { one, q } from '../db.js';
import { requireAuth } from '../auth.js';
import { HttpError } from '../http.js';

export const jobs = Router();
jobs.use(requireAuth);

const text = (value) => String(value ?? '').trim();

// for me ($1): applied (shows "Applied"), saved (the Save button), viewed ("Viewed" in the list),
// and how many people applied ("16 people clicked apply")
const JOB = `SELECT id, title, company, location, type, employment_type AS "employmentType", level,
    description, requirements, created_at AS "createdAt",
    EXISTS (SELECT 1 FROM applications a WHERE a.job_id = jobs.id AND a.user_id = $1) AS applied,
    EXISTS (SELECT 1 FROM saved_jobs s WHERE s.job_id = jobs.id AND s.user_id = $1) AS saved,
    EXISTS (SELECT 1 FROM job_views v WHERE v.job_id = jobs.id AND v.user_id = $1) AS viewed,
    (SELECT count(*)::int FROM applications a WHERE a.job_id = jobs.id) AS "applicantsCount"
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

// opening a job marks it "Viewed" for me (the answer still says viewed: false the first time)
jobs.get('/:id', async (req, res) => {
  const job = await findJob(req.params.id, req.userId);
  await q('INSERT INTO job_views (job_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [job.id, req.userId]);
  res.json(job);
});

// "Save" / "Saved": one button, a second click takes it back
jobs.post('/:id/save', async (req, res) => {
  const job = await findJob(req.params.id, req.userId);
  const removed = await q('DELETE FROM saved_jobs WHERE job_id = $1 AND user_id = $2 RETURNING job_id', [job.id, req.userId]);
  if (!removed.length) await q('INSERT INTO saved_jobs (job_id, user_id) VALUES ($1, $2)', [job.id, req.userId]);
  res.json({ saved: !removed.length });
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
