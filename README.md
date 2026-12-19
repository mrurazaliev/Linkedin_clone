# Linkup

Linkup, a LinkedIn-style network for the course: Next.js (web) + Express API (server), data in PostgreSQL. Two developers, two days.

Live: _(link after deploy)_

## Docs

- Requirements (ТЗ): [docs/tz.md](docs/tz.md)
- API: [docs/api.md](docs/api.md) · Folders: [docs/structure.md](docs/structure.md) · Code style: [docs/conventions.md](docs/conventions.md) · Look: [docs/design.md](docs/design.md)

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

All endpoints: [docs/api.md](docs/api.md).

Test accounts (password `password123` for all): `ibrohim@test.com`, `fotima@test.com`, `aziz@test.com`, `madina@test.com`, `rustam@test.com`, `nilufar@test.com`.

## Deploy

Three free services: **Neon** (PostgreSQL), **Render** (the API from `server/`), **Vercel** (the site from `web/`).

1. **Neon:** create a project, copy its connection string. It must end with `?sslmode=require`.
2. **Render → New Web Service** from this repo. Root directory `server`, build `npm install`, start `npm start`. Environment:
   - `NODE_ENV=production`
   - `DATABASE_URL` = the Neon string
   - `JWT_SECRET` = a new random value (`node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"`)
   - `WEB_ORIGIN` = the Vercel address (step 3)
   - `SEED_PASSWORD` = the password for the sample users (8+ characters), only if you fill the sample data
3. **Vercel → New Project** from this repo. Root directory `web`. Environment: `API_URL` = the Render address (`https://...onrender.com`, no slash at the end).
4. Sample data: with `NODE_ENV=production` an empty database stays empty. To fill it once, run `npm run seed` in `server/` with the same `DATABASE_URL`, `NODE_ENV=production` and `SEED_PASSWORD`. It drops all tables first.

The free Render service sleeps after 15 minutes without visits: the first page after that takes about a minute.
