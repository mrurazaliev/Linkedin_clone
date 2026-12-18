# Tasks

One file per task. Do them in this order: the "together" tasks first (both developers, about 3 hours), then each developer's block in parallel, then the final one together. How to work a task: [SKILL.md](../../SKILL.md).

## Models: cheapest one that does the step well

Goal: spend as few tokens and limits as possible without redoing work. So the default is **Sonnet 5.5**, **Haiku 5.5** takes everything mechanical, and **Opus 5.5** only gets the few steps where a mistake costs more than the model (a short review, or one tricky component), never a whole module.

| Model | ID | Cost | Gets |
|---|---|---|---|
| **Haiku 5.5** | `claude-haiku-5-5` | lowest | Seed JSON, simple GET endpoints, list pages that just show data, UI kit basics, search, README, Postman, typo / copy fixes |
| **Sonnet 5.5** | `claude-sonnet-5-5` | middle | Default. Endpoints with rules (403, duplicates), forms with server actions, modals, the header, polling badge |
| **Opus 5.5** | `claude-opus-5-5` | highest | 3 short jobs only: review of 01 Auth before merge, the polling `chat-window` in 11, the final review in 99 |

Rules that save the most:

1. **One task per session.** Start a fresh session for each task (`/clear` in Claude Code). Old context is paid for on every message.
2. **Read only what the task lists:** AGENTS.md, the task file, its part of `docs/api.md`. Don't read `docs/tz.md` whole or scan the repo; don't open cinema-tickets unless the step needs its shape.
3. **Plan in 5 lines, then write.** No long explanations back to the user; a short summary per commit is enough.
4. **Escalate one step, not the task.** If a model fails the same step twice, give only that step to the next model up, then go back down.
5. **Review is cheaper than rewrite.** Opus reads a diff and writes a checklist; Sonnet or Haiku fix it.
6. **Low effort for Haiku work**, normal for Sonnet; Opus at normal effort is enough for reviews.

## Task list

| # | Task | Owner | Branch | Main model | Cheaper steps | Opus only for | Depends on | Points |
|---|---|---|---|---|---|---|---|---|
| 00 | [Setup](00-setup.md) | both | `feature/setup` | Sonnet | seed data: Haiku | — | — | — |
| 01 | [Auth](01-auth.md) | both | `feature/auth` | Sonnet | auth pages markup: Haiku | review of the PR (security) | 00 | 12 |
| 02 | [Layout and UI kit](02-layout.md) | both | `feature/layout` | Sonnet | button, card, input, badge, skeleton, icons, format.ts: Haiku | — | 01 | UI 8 |
| 03 | Zod: `server/src/schemas.js` + `web/shared/lib/schemas.ts`, move auth / users / connections / jobs checks to it (task file comes when we start it) | both | `feature/zod` | Sonnet | — | — | 01 | code 7 |
| 04 | ✅ Access + refresh tokens (docs/tz.md → «Токены»): `refresh_tokens` table with hashed tokens, `POST /api/auth/refresh` with rotation, `POST /api/auth/logout`, `proxy.ts` refreshes before each page (like cinema-tickets) | both | `feature/tokens` | Sonnet | — | review | 01 | Auth 12 |
| 10 | [Feed / Posts](10-feed.md) | D2 Ibrohim | `feature/feed` | Sonnet | `GET /posts`, comments GET, post card markup, sidebars: Haiku | — | 01, 02 | 15 |
| 11 | [Messaging](11-messaging.md) | D2 Ibrohim | `feature/messaging` | Sonnet | conversation list markup: Haiku | `chat-window` with polling | 01, 02, (21) | 8 |
| 12 | [Notifications](12-notifications.md) | D2 Ibrohim | `feature/notifications` | Haiku | `unread-badge` polling: Sonnet | — | 01, 02 | 7 |
| 20 | [Profile](20-profile.md) | D1 Fotima | `feature/profile` | Sonnet | profile header markup, skills tags: Haiku | — | 01, 02 | 12 |
| 21 | [Network](21-network.md) | D1 Fotima | `feature/network` | Sonnet | list cards, suggestions endpoint: Haiku | — | 01, 02 | 10 |
| 22 | [Search](22-search.md) | D1 Fotima | `feature/search` | Haiku | — | — | 01, 02 | 5 |
| 23 | [Jobs](23-jobs.md) | D1 Fotima | `feature/jobs` | Haiku | apply modal + duplicate check: Sonnet | — | 01, 02 | 8 |
| 99 | [Final](99-final.md) | both | `feature/final` | Sonnet | README, Postman: Haiku | one review of the whole app | all | code 7, Git 4, demo 4 |

Rough split: about 45% Haiku, 50% Sonnet, 5% Opus.

## Timeline (from the plan)

| When | D1 Fotima | D2 Ibrohim |
|---|---|---|
| Day 1, 0:00–3:00 | 00, 01, 02 together | 00, 01, 02 together |
| Day 1, 3:00–5:30 | 20 Profile | 10 Feed |
| Day 1, 5:30–8:00 | 21 Network | 12 Notifications |
| Day 2, 0:00–2:30 | 22 Search | 11 Messaging |
| Day 2, 2:30–5:00 | 23 Jobs | 10 Feed sidebars, loading/error everywhere |
| Day 2, 5:00–8:00 | 99 together | 99 together |

Messaging waits for Network's API (the `connections` table with accepted rows). Seed data already has accepted connections, so D2 can start before 21 is merged.

## Task file template

```md
# NN Name

Owner · Branch · Model (+ cheaper steps, + Opus step if any) · Depends on · Points

## Goal          one sentence: what the user can do after this
## ТЗ points     copied from docs/tz.md
## Files         exact paths, nothing else
## Endpoints     link to docs/api.md section
## Steps         numbered, server first, each with its model if it differs
## Done when     checks you can do by hand
## Watch out     the traps
```
