# AGENTS.md

Linkup, a LinkedIn-style network for a course: Next.js (web) + Express API (server), data in PostgreSQL. Two developers, two days.
Read this file first. It is short on purpose: everything else is one link away.

## 60 seconds to get your bearings

1. **What to build:** [docs/tz.md](docs/tz.md), the course ТЗ (Russian). It wins over everything else.
2. **Your task:** [docs/tasks/](docs/tasks/README.md). One file per module: owner, branch, model, files, endpoints, steps, done-when.
3. **Where files go:** [docs/structure.md](docs/structure.md). The tree with an owner on every file.
4. **How code looks:** [docs/conventions.md](docs/conventions.md). Copied from our earlier project, cinema-tickets.
5. **How it looks:** [docs/design.md](docs/design.md). We copy the real LinkedIn's look; only the logo is ours.
6. **API and JSON shapes:** [docs/api.md](docs/api.md). Endpoints, response bodies, and the contracts both developers share.
7. **How to do one task, step by step:** [SKILL.md](SKILL.md).
8. **Project skills** (Claude Code loads them by itself): [.claude/skills/](.claude/skills/): `module-task`, `express-route`, `web-feature`, `commit-and-pr`.
9. **Starter prompts** for each developer's agent: [docs/prompts/](docs/prompts/) (Dev 1 Fotima, Dev 2 Ibrohim).

## Who is who

| | Person | GitHub | Modules | Branches |
|---|---|---|---|---|
| Dev 1 | Fotima | (add login) | Profile, Network, Search, Jobs | `feature/profile`, `feature/network`, `feature/search`, `feature/jobs` |
| Dev 2 | Ibrohim | `mrurazaliev` | Feed, Messaging, Notifications | `feature/feed`, `feature/messaging`, `feature/notifications` |
| Together | both | | Setup, Auth, Layout, seed, final polish | `feature/setup`, `feature/auth`, `feature/layout`, `feature/final` |

Ask who you are working for if it isn't clear. Then touch only that person's files (owners are in [docs/structure.md](docs/structure.md)).

## Stack (decided)

- **server/**: Node 22+, Express 5, plain JavaScript (ES modules), `pg`, `jsonwebtoken`, `bcryptjs`, `cors`, `zod`. Data in **PostgreSQL**: tables in `server/src/schema.sql`, plain SQL through `server/src/db.js` (`q`, `one`, `transaction`). No ORM, no TypeScript. (The JSON-file version was the demo; its data lives on in `seed-data.js`.)
- **web/**: Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui-style components in `shared/ui`. Pages are Server Components that fetch through `shared/api/server.ts`; forms post through server actions. Zustand only if a client store is really needed.
- **Validation: Zod on both sides.** Server: schemas in `server/src/schemas.js`, `req.body` parsed with them, failures → 400 `{ message, errors: { field: text } }`. Web: the same rules in `web/shared/lib/schemas.ts`, checked in the server action before calling the API. Code written before 18 Dec (auth, users, connections, jobs) still validates by hand and moves to Zod in its own task.
- **Auth:** access JWT (15 min) + refresh JWT (7 days, sha256 hash in the `refresh_tokens` table, rotated on every refresh), both signed with `JWT_SECRET`, see docs/tz.md → «Токены». The web keeps them in httpOnly cookies `access_token` and `refresh_token` (`web/shared/api/tokens.ts`). `web/proxy.ts` gets a new pair before a page when the access token is gone, and sends pages without a session to `/login`. The browser never calls the API directly; polling (messages, badge) calls server actions.
- **Dev tools:** `node --watch` instead of nodemon. Postman collection in `docs/postman.json` (made on the final day).

## Commands

```bash
createdb -U postgres linkedin                                      # once: the database (PostgreSQL 14+)
cd server && cp .env.example .env && npm install && npm run dev   # API on :4000, creates tables + sample data on first start
cd server && npm run seed                                         # drop all tables and fill them again
cd web && cp .env.example .env.local && npm install && npm run dev # site on :3000
```

These work once [00-setup](docs/tasks/00-setup.md) is merged. Until then the repo is docs and empty folders.

## Rules for every agent

1. **One task, one branch, one PR into `main`.** Branch from fresh `main`. Never push to `main`.
2. **Stay in your lane.** Only files your task lists. Shared files (`server/src/index.js`, `db.js`, `auth.js`, `http.js`, `notify.js`, `shared/*`) change only in a "together" task, or with one line in the PR saying why.
3. **ТЗ first, bonus last.** No bonus until every `[ ]` of the module works end-to-end.
4. **Small commits, all day.** Each developer needs 10+ commits. Format: `feat: like and unlike a post`, `fix: ...`, `docs: ...`, `chore: ...`. Lower case, says what the user gets.
5. **Simple code the owner can explain.** The demo grade drops if the developer can't explain a line. No clever one-liners, no extra libraries, no abstractions "for later". A short comment says why, not what.
6. **Never return `passwordHash`.** Use `publicUser()`. Errors are `{ message }` with 400/401/403/404.
7. **No secrets, no `node_modules` in Git.**
8. **Tick the ТЗ.** When a point works end-to-end, change its `[ ]` to `[x]` in [docs/tz.md](docs/tz.md) in the same PR.
9. **Update the docs you broke.** New endpoint → [docs/api.md](docs/api.md). New file → [docs/structure.md](docs/structure.md).

## Which model does what

Goal: fewest tokens and limits for the same result. Every task file names its model per step; full table in [docs/tasks/README.md](docs/tasks/README.md).

| Model | ID | Use for |
|---|---|---|
| Haiku 5.5 | `claude-haiku-5-5` | Mechanical work: seed data, simple GET endpoints, list markup, UI kit basics, search, notifications page, README, Postman |
| Sonnet 5.5 | `claude-sonnet-5-5` | **Default.** Endpoints with rules, forms and server actions, modals, header, polling badge |
| Opus 5.5 | `claude-opus-5-5` | Only 3 short jobs: review of the Auth PR, the polling `chat-window`, the final review. Never a whole module |

Save tokens:

- One task per session; `/clear` between tasks.
- Read only AGENTS.md, your task file and its part of docs/api.md. No repo-wide scans, no reading the whole ТЗ.
- Short answers: a 5-line plan, then code, then one line per commit.
- Same step failed twice → give only that step to the next model up, then come back down.

## Done means

- The task's "Done when" list passes by hand in the browser and in Postman.
- `npm run dev` starts both apps with no errors, and `npm run build` in `web/` passes.
- The page has loading and error states and works at 375 px wide.
- PR description: what changed, how to check it, which ТЗ points it closes.
