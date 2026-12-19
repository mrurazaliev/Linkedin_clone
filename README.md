# Linkup

Linkup, a LinkedIn-style network for the course: Next.js (web) + Express API (server), data in PostgreSQL. Two developers, two days.

**Status:** setup, auth, layout and the Dev 1 API are in, data in PostgreSQL, access + refresh tokens (task 04). Next: Zod (task 03), module pages.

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

Needs Node.js 22+ and PostgreSQL 14+.

```bash
# 0. PostgreSQL: check it runs, then create the database
psql -U postgres -c "select version();"
createdb -U postgres linkedin

# 1. API on :4000
cd server
cp .env.example .env   # set DATABASE_URL and JWT_SECRET (a long random string, 32+ chars)
npm install
npm run dev            # creates the tables and sample data on first start
npm run seed           # (any time) drops all tables and fills them again

# Web on :3000 (in a second terminal)
cd web
cp .env.example .env.local
npm install
npm run dev            # open http://localhost:3000
```

Endpoints so far: health, auth (register, login, me), users (profile, edit, experience, education, skills, search, suggestions), connections, jobs. Full list: [docs/api.md](docs/api.md).

Test accounts (password `password123` for all): `ibrohim@test.com`, `fotima@test.com`, `aziz@test.com`, `madina@test.com`, `rustam@test.com`, `nilufar@test.com`.
