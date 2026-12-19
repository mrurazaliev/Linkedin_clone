import { Router } from 'express';
import { one, q } from '../db.js';
import { requireAuth } from '../auth.js';
import { HttpError, validate } from '../http.js';
import { applySchema } from '../schemas.js';

export const jobs = Router();
jobs.use(requireAuth);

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
  const jobId = Number(id);
  const job = Number.isInteger(jobId) && jobId > 0 && jobId < 2 ** 31 ? await one(`${JOB} WHERE id = $2`, [meId, jobId]) : null;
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

// my application to this job, for the job page after I applied ("You applied on …", my resume). 404 when I didn't
jobs.get('/:id/application', async (req, res) => {
  const job = await findJob(req.params.id, req.userId);
  const application = await one(
    `SELECT full_name AS "fullName", email, phone, cover_letter AS "coverLetter", resume_name AS "resumeName",
       created_at AS "createdAt"
     FROM applications WHERE job_id = $1 AND user_id = $2`, [job.id, req.userId]);
  if (!application) throw new HttpError(404, 'You have not applied to this job');
  res.json(application);
});

// one application per job and user (the table has UNIQUE (job_id, user_id) too):
// name, e-mail, phone, a cover letter and the resume file
jobs.post('/:id/apply', async (req, res) => {
  const job = await findJob(req.params.id, req.userId);
  // name, e-mail, phone, cover letter and a pdf/doc/docx resume: the rules are in schemas.js
  const form = validate(applySchema, req.body);
  if (job.applied) throw new HttpError(400, 'You already applied');

  await q(
    `INSERT INTO applications (job_id, user_id, full_name, email, phone, cover_letter, resume_url, resume_name)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [job.id, req.userId, form.fullName, form.email, form.phone, form.coverLetter, form.resumeUrl, form.resumeName]);
  res.status(201).json({ ok: true });
});
