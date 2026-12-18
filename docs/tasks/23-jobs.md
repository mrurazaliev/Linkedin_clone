# 23 Jobs

Owner: **D1 Fotima** · Branch: `feature/jobs` · Model: **Haiku 5.5** (apply endpoint + modal: Sonnet 5.5) · Depends on: 01, 02 (8 jobs come from 00's seed) · Points: 8

> **Server part is already done** (`server/src/routes/jobs.js`, checked with curl). Start from the web steps; read the route file once so you can explain it at the demo.

## Goal

`/jobs` lists jobs, `/jobs/[id]` shows one, and Apply saves a cover letter and CV link once per job.

## ТЗ points (§3.6)

Список (title, company, location, type, дата) · детали: описание и требования · Apply modal (cover letter + CV link), сохраняется · нельзя дважды («Вы откликнулись») · seed от 8.
Bonus later: filter by type and location, saved jobs.

## Files

- `server/src/routes/jobs.js` (mount `/api/jobs`), `applications.json`
- `web/shared/api/types.ts`: `Job`
- `web/features/jobs/`: `actions.ts` (`applyToJob`), `components/` `job-card`, `apply-modal`, `index.ts`
- `web/app/(main)/jobs/page.tsx`, `web/app/(main)/jobs/[id]/page.tsx`

## Endpoints

[api.md → Jobs](../api.md#jobs-d1-23-jobs)

## Steps

1. `GET /jobs`, `GET /jobs/:id` with `applied` for me. Commit.
2. **Sonnet 5.5:** `POST /jobs/:id/apply` with the duplicate check. Commit.
3. List page: company logo letter, title, company · location, type badge, "2d ago". Commit.
4. Detail page: description, requirements as a list. Commit.
5. **Sonnet 5.5:** apply modal (cover letter textarea, CV URL `type="url"`), after sending the button turns into a disabled "Applied" / «Вы откликнулись». Commit.

## Done when

- 8+ jobs listed; detail shows requirements.
- Apply once → reload → still "Applied"; calling the API again → 400.
