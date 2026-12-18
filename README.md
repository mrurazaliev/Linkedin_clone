# Linkedin_clone

LinkedIn clone for the course: Next.js (web) + Express API (server), data in JSON files. Two developers, two days.

**Status:** backend base and auth API are in (tasks 00 and 01, server side). Web app next.

## Start here

- Agents (Claude, Cursor, Codex...): [AGENTS.md](AGENTS.md), then [SKILL.md](SKILL.md)
- Starter prompt for your agent: [Dev 1 Fotima](docs/prompts/dev1-fotima.md) · [Dev 2 Ibrohim](docs/prompts/dev2-ibrohim.md)
- Requirements (ТЗ): [docs/tz.md](docs/tz.md)
- Tasks, owners and models: [docs/tasks/](docs/tasks/README.md)
- Folders: [docs/structure.md](docs/structure.md) · Code style: [docs/conventions.md](docs/conventions.md) · API: [docs/api.md](docs/api.md)

## Team

| | Who | Modules |
|---|---|---|
| Dev 1 | Fotima | Profile, Network, Search, Jobs |
| Dev 2 | Ibrohim | Feed, Messaging, Notifications |
| Together | both | Setup, Auth, Layout, final polish |

## Run

Needs Node.js 22+.

```bash
# API on :4000
cd server
cp .env.example .env   # set JWT_SECRET to a long random string (32+ chars)
npm install
npm run dev            # fills server/data/ with sample data on first start
npm run seed           # (any time) resets every data/*.json to the sample data
```

The web app comes with task 02. Endpoints so far: `GET /api/health`, `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` (full list: [docs/api.md](docs/api.md)).

Test accounts (password `password123` for all): `ibrohim@test.com`, `fotima@test.com`, `aziz@test.com`, `madina@test.com`, `rustam@test.com`, `nilufar@test.com`.
