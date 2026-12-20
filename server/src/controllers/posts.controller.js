import { HttpError, validate } from '../http.js';
import {
  commentSchema, documentSchema, eventSchema, jobPostSchema, pollSchema, postSchema, repostSchema,
} from '../schemas.js';
import * as postsService from '../services/posts.service.js';

const PAGE_SIZE = 10;

function extraForm(body) {
  const kind = String(body.kind ?? '').trim();
  if (kind === 'event') {
    const event = validate(eventSchema, body);
    return { kind, title: event.eventTitle, startsAt: event.eventStartsAt, place: event.eventPlace };
  }
  if (kind === 'job') {
    const job = validate(jobPostSchema, body);
    return {
      kind, title: job.jobTitle, company: job.jobCompany, location: job.jobLocation,
      type: job.jobType, employment: job.jobEmployment, level: job.jobLevel, description: job.jobDescription,
    };
  }
  if (kind === 'poll') {
    const poll = validate(pollSchema, body);
    const options = [poll.pollOption1, poll.pollOption2, poll.pollOption3, poll.pollOption4].filter(Boolean);
    return { kind, question: poll.pollQuestion, options, days: poll.pollDays };
  }
  if (kind === 'document') {
    const document = validate(documentSchema, body);
    return { kind, url: document.documentUrl, name: document.documentName };
  }
  if (kind) throw new HttpError(400, 'Unknown post type', { kind: 'Unknown post type' });
  return { kind };
}

export async function feed(req, res) {
  const offset = Math.max(0, Number.parseInt(req.query.offset, 10) || 0);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || PAGE_SIZE));
  res.json(await postsService.feed(req.userId, offset, limit));
}

export async function create(req, res) {
  const extra = extraForm(req.body ?? {});
  const form = validate(postSchema, req.body);
  res.status(201).json(await postsService.create(req.userId, form, extra));
}

export async function repost(req, res) {
  const { text } = validate(repostSchema, req.body);
  const { created, post } = await postsService.repost(req.userId, req.params.id, text);
  res.status(created ? 201 : 200).json(post);
}

export async function undoRepost(req, res) {
  await postsService.undoRepost(req.userId, req.params.id);
  res.json({ reposted: false });
}

export async function vote(req, res) {
  res.json(await postsService.vote(req.userId, req.params.id, Number(req.body?.optionId)));
}

export async function update(req, res) {
  const form = validate(postSchema, req.body);
  res.json(await postsService.update(req.userId, req.params.id, form));
}

export async function remove(req, res) {
  await postsService.remove(req.userId, req.params.id);
  res.json({ ok: true });
}

export async function react(req, res) {
  res.json(await postsService.react(req.userId, req.params.id, req.body?.type ?? 'like'));
}

export async function comments(req, res) {
  res.json(await postsService.comments(req.userId, req.params.id));
}

export async function addComment(req, res) {
  const form = validate(commentSchema, req.body);
  res.status(201).json(await postsService.addComment(req.userId, req.params.id, form));
}

export async function likeComment(req, res) {
  res.json(await postsService.likeComment(req.userId, req.params.id, req.params.commentId));
}

export async function deleteComment(req, res) {
  await postsService.deleteComment(req.userId, req.params.id, req.params.commentId);
  res.json({ ok: true });
}
