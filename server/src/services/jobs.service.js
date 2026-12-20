import { one, q } from '../db.js';
import { HttpError } from '../http.js';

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

export function list(meId) {
  return q(`${JOB} ORDER BY created_at DESC`, [meId]);
}

export async function get(meId, id) {
  const job = await findJob(id, meId);
  await q('INSERT INTO job_views (job_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [job.id, meId]);
  return job;
}

export async function toggleSave(meId, id) {
  const job = await findJob(id, meId);
  const removed = await q('DELETE FROM saved_jobs WHERE job_id = $1 AND user_id = $2 RETURNING job_id', [job.id, meId]);
  if (!removed.length) await q('INSERT INTO saved_jobs (job_id, user_id) VALUES ($1, $2)', [job.id, meId]);
  return { saved: !removed.length };
}

export async function getApplication(meId, id) {
  const job = await findJob(id, meId);
  const application = await one(
    `SELECT full_name AS "fullName", email, phone, cover_letter AS "coverLetter", resume_name AS "resumeName",
       created_at AS "createdAt"
     FROM applications WHERE job_id = $1 AND user_id = $2`, [job.id, meId]);
  if (!application) throw new HttpError(404, 'You have not applied to this job');
  return application;
}

export async function apply(meId, id, form) {
  const job = await findJob(id, meId);
  if (job.applied) throw new HttpError(400, 'You already applied');

  await q(
    `INSERT INTO applications (job_id, user_id, full_name, email, phone, cover_letter, resume_url, resume_name)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [job.id, meId, form.fullName, form.email, form.phone, form.coverLetter, form.resumeUrl, form.resumeName]);
}
