---
name: linkedin-module
description: Build one task of the LinkedIn clone (a module from docs/tasks/) end to end, server first, then web, in small commits. Use when asked to start, continue or finish a task or module in this repo.
---

# Build one task

The loop every agent follows for a task in [docs/tasks/](docs/tasks/README.md). Rules are in [AGENTS.md](AGENTS.md); this is the how.

## 0. Before writing anything (5 min)

1. Open the task file. Note: **owner**, **branch**, **model**, **depends on**, **files**.
2. Check you are the right model for it. If the task says Opus and you are Haiku, say so and stop.
3. Check "depends on" is merged in `main`. If not, stop and say which task is missing.
4. Read the module's part of [docs/tz.md](docs/tz.md) and its endpoints in [docs/api.md](docs/api.md).
5. Open the cinema-tickets file of the same kind (route file, feature folder, page) and copy its shape. Map:

   | Here | cinema-tickets |
   |---|---|
   | `server/src/routes/<module>.js` | handlers in `server/src/routes.js` |
   | `server/src/db.js`, `schema.sql` | the same files (both use `pg` and plain SQL) |
   | `web/features/<module>/actions.ts` | `web/features/auth/actions.ts`, `web/features/bookings/actions.ts` |
   | `web/features/<module>/index.ts` | `web/features/auth/index.ts` |
   | `web/app/(main)/<page>/page.tsx` | `web/app/(main)/halls/page.tsx` |
   | `web/shared/api/server.ts`, `tokens.ts`, `proxy.ts` | the same files (access + refresh tokens) |

## 1. Branch

```bash
git checkout main && git pull
git checkout -b feature/<module>
```

## 2. Server first

1. Write the route file, one endpoint at a time. Check input → SQL through `q` / `one` / `transaction` → `res.json`.
2. Mount it in `server/src/index.js` (one line) if the task says so.
3. Try each endpoint in Postman / Thunder Client with a token from `/api/auth/login` (seed user, see README). Check the error cases too: no token → 401, someone else's post → 403, wrong id → 404.
4. Commit after each working endpoint: `feat: create and list posts`.

## 3. Then web

1. Add the response types to `web/shared/api/types.ts`.
2. Server actions in `features/<module>/actions.ts` (`"use server"`, call `api()`, `revalidatePath()`).
3. Components in `features/<module>/components/`, exported from `features/<module>/index.ts`.
4. The page in `app/(main)/<page>/page.tsx`: Server Component, loads data with `api()`, renders feature components. Add `loading.tsx` / `error.tsx` if the page needs its own.
5. Check in the browser at full width and at 375 px. Commit after each piece that works: `feat: post card with author, time and image`.

## 4. Finish

1. Walk the task's **Done when** list by hand. All of it.
2. `cd web && npm run build` passes.
3. Tick the points in [docs/tz.md](docs/tz.md), update [docs/api.md](docs/api.md) / [docs/structure.md](docs/structure.md) if you changed a shape or added a file.
4. Push and open a PR into `main`:
   - title: what the module can do now,
   - body: what changed, how to check it (steps), which ТЗ points it closes, anything left.
5. Write the owner a 5-line "how this works" note in the PR (for the demo): where the data lives, which file has the main logic, one tricky line explained.

## When stuck

- Same error twice with no progress → stop, write what you tried, hand the step to the next model up (Haiku → Sonnet → Opus).
- A shared contract looks wrong → don't change it alone. Write it in the PR and ask both developers.
- The ТЗ is unclear → do the simplest reading, write which one in the PR.
