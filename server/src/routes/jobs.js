import { Router } from 'express';
import { readData, writeData, nextId } from '../db.js';
import { requireAuth } from '../auth.js';
import { HttpError } from '../http.js';

export const jobs = Router();
jobs.use(requireAuth);

const text = (value) => String(value ?? '').trim();

// did I already apply? the page shows "Applied" instead of the button
function jobView(job, meId, applications) {
  return { ...job, applied: applications.some((a) => a.jobId === job.id && a.userId === meId) };
}

function findJob(id) {
  const job = readData('jobs').find((j) => j.id === Number(id));
  if (!job) throw new HttpError(404, 'Job not found');
  return job;
}

// newest first
jobs.get('/', (req, res) => {
  const applications = readData('applications');
  const list = readData('jobs').sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(list.map((job) => jobView(job, req.userId, applications)));
});

jobs.get('/:id', (req, res) => {
  res.json(jobView(findJob(req.params.id), req.userId, readData('applications')));
});

// one application per job and user
jobs.post('/:id/apply', (req, res) => {
  const job = findJob(req.params.id);
  const form = { coverLetter: text(req.body.coverLetter), cvUrl: text(req.body.cvUrl) };
  const errors = {};
  if (!form.coverLetter) errors.coverLetter = 'Write a few words about yourself';
  if (!/^https?:\/\//.test(form.cvUrl)) errors.cvUrl = 'Add a link to your CV (http:// or https://)';
  if (Object.keys(errors).length) throw new HttpError(400, 'Check the form', errors);

  const applications = readData('applications');
  if (applications.some((a) => a.jobId === job.id && a.userId === req.userId)) throw new HttpError(400, 'You already applied');

  applications.push({ id: nextId(applications), jobId: job.id, userId: req.userId, ...form, createdAt: new Date().toISOString() });
  writeData('applications', applications);
  res.status(201).json({ ok: true });
});
