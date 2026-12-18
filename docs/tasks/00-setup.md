# 00 Setup

Owner: both · Branch: `feature/setup` · Model: **Sonnet 5.5** (step 3 notify.js and step 5 seed: Haiku 5.5) · Depends on: — · Points: none directly, everything needs it

> **Done** (server and web), merged through PRs #2–#4. Read it once to explain it at the demo.

> Since 18 Dec the data is in **PostgreSQL** (`schema.sql`, `db.js` with `q` / `one` / `transaction`); the JSON-file steps below describe the first (demo) version.

## Goal

`npm run dev` in `server/` and `web/` starts two empty apps; the API answers `GET /api/health` and has data in `server/data/`.

## ТЗ points

§2 stack, §4.2 models, seed "от 5 пользователей, 10 постов и 8 вакансий", §6 "нет node_modules и .env".

## Files

- `server/package.json`: `"type": "module"`, scripts `dev` = `node --watch --env-file-if-exists=.env src/index.js`, `start`, `seed` = `node src/seed.js`; deps `express@5`, `cors`, `jsonwebtoken`, `bcryptjs`; `engines.node >= 22`.
- `server/src/index.js`: express app, `cors({ origin: WEB_ORIGIN list })`, `express.json()`, `GET /api/health`, mount points for every route file (commented until the file exists is not allowed: mount only what exists), 404 `{ message: 'Not found' }`, `errorHandler` last.
- `server/src/http.js`: `class HttpError(status, message, errors?)`, `errorHandler(err, req, res, next)` → `{ message, errors? }`, logs and answers 500 for anything else.
- `server/src/db.js`: `readData(name)`, `writeData(name, rows)` (write to `name.json.tmp`, then rename, so a crash never leaves half a file), `nextId(rows)`, `areConnected(a, b)`, `setupData()` that copies seed into `data/` for any missing file.
- `server/src/notify.js`: `createNotification({ userId, type, fromUserId, postId })` per [api.md](../api.md#createnotification).
- `server/src/seed-data.js`, `server/src/seed.js`.
- `web/`: `npx create-next-app@latest web --ts --tailwind --app --no-src-dir --import-alias "@/*"`, then remove the demo page and add `components.json`, `shared/lib/utils.ts` (`cn`). Same `package.json` scripts as cinema-tickets.
- Delete the `.gitkeep` files that now have real files next to them.

## Steps

1. `server/package.json` + `index.js` + `http.js` with `/api/health`. Commit `chore: express app with health check`.
2. `db.js` with read/write/nextId/areConnected. Commit `feat: json file storage`.
3. **Haiku 5.5:** `notify.js`. Commit `feat: createNotification helper`.
4. Web app from create-next-app, cleaned to our folders. Commit `chore: next.js app`.
5. **Haiku 5.5:** `seed-data.js`: 6 users (passwords hashed with bcryptjs at seed time, all `password123`; first two are `ibrohim@test.com` and `fotima@test.com`), 12 posts with some likes and images (picsum.photos URLs), 10 comments, 6 connections (4 accepted, 2 pending incoming to user 1 and 2), 8+ jobs (mixed remote/office/hybrid, Dushanbe / Tashkent / remote), 10 messages between accepted pairs, 5 notifications. Real-looking headlines, no lorem ipsum. Commit `feat: seed data`.
6. `seed.js` + `setupData()` on start. Commit `feat: npm run seed resets data`.

## Done when

- Fresh clone → `npm install && npm run dev` in both folders works with only the `.env.example` copies.
- `server/data/*.json` exists after the first start, is not in `git status`.
- `npm run seed` restores the data after you change it.

## Watch out

- Express 5: async errors reach `errorHandler` without `try/catch`; route params like `/:expId?` are written `{/:expId}` in Express 5 path syntax.
- Don't put `passwordHash` anywhere but `users.json`.
