# Linkup

Linkup is a LinkedIn-style professional network, built by two developers in two days for a course. People sign up, fill in a profile, connect with each other, post and comment in a feed, chat, get notifications and apply for jobs.

Live: _(link after deploy)_

- **web/**: Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui-style components
- **server/**: Node.js 22, Express 5 REST API, plain JavaScript (ES modules)
- **Data:** PostgreSQL (tables in [server/src/schema.sql](server/src/schema.sql), plain SQL, no ORM). Sample data lives in [server/src/seed-data.js](server/src/seed-data.js).
- **Validation:** Zod on both sides (`server/src/schemas.js`, `web/shared/lib/schemas.ts`)
- **Auth:** bcrypt password hashes, access JWT (15 min) + refresh JWT (7 days, stored as a sha256 hash and rotated on every refresh), both in httpOnly cookies

## Features

| Module | What works |
|---|---|
| Auth | Landing page for guests, register with a short onboarding, login (always lands on /feed), logout, protected pages, refresh tokens, change password, sign out of all sessions |
| Profile | Avatar, cover, headline, location, about; edit modal; experience (add, edit, delete), education, skills, languages; connections count; "Open to work"; Connect / Message buttons on other profiles |
| Feed | Create a post with text and a picture (also polls, events, documents and job posts), like / unlike, comments (with likes), edit and delete your own post, repost, newest first, popular posts; mini profile on the left, "People you may know" on the right |
| Network | Incoming requests (accept / decline), sent requests, people you may know, my connections (remove), follow |
| Search | Search box in the header, people by name and headline, results page that links to profiles |
| Jobs | Job list with filters, job page with description and requirements, save a job, an apply page with name, phone, e-mail, a cover letter and a resume upload (pdf, doc or docx, up to 2 MB), only once per job |
| Messaging | Conversation list and chat, only with your connections, own messages on the right, updates every 4 seconds without reload, a messaging box in the page corner |
| Notifications | Created on like, comment, connection request and accept; unread ones highlighted; unread badge in the header; mark all as read |
| UI | LinkedIn look (our own "Lu" logo), loading and error states, works from 375 px wide, English / Russian switch |

## Run it

You need **Node.js 22+** and **PostgreSQL 14+**.

### 1. Database (once)

```bash
createdb -U postgres linkedin
```

On Windows, if `createdb` is not found, use the SQL Shell (psql) from the PostgreSQL install and run `create database linkedin;`.

### 2. API (http://localhost:4000)

```bash
cd server
cp .env.example .env    # set DATABASE_URL (your postgres password) and JWT_SECRET (32+ random characters; the API won't start with the example value)
npm install
npm run dev             # creates the tables and the sample data on first start
```

`npm run seed` drops every table and fills them with the sample data again. Run it before a demo for a clean start.

### 3. Website (http://localhost:3000)

In a second terminal:

```bash
cd web
cp .env.example .env.local   # API_URL=http://127.0.0.1:4000
npm install
npm run dev
```

Open http://localhost:3000 and log in with a test account.

## Test accounts

The password for every account is **`password123`** on your computer. On the deployed site it is the `SEED_PASSWORD` you set (see Deploy).

| Email | Who | Good for |
|---|---|---|
| `ibrohim@test.com` | Ibrohim Rahimov | Feed, messages with Fotima, an incoming request from Rustam |
| `fotima@test.com` | Fotima Nazarova | Profile, an incoming request from Nilufar, messages with Ibrohim |
| `aziz@test.com` | Aziz Karimov | Connected to Ibrohim and Fotima |
| `madina@test.com` | Madina Sharipova | Connected to Ibrohim |
| `rustam@test.com` | Rustam Yusupov | Sent a request to Ibrohim |
| `nilufar@test.com` | Nilufar Ahmedova | Sent a request to Fotima |

Sample data: 6 users, 12 posts, 10 comments, 10 jobs, 7 applications, 10 messages, 5 notifications. To chat as two people at once, use one normal window and one private window.

## Project structure

```
server/src/
  index.js          Express app, mounts the routes
  db.js             PostgreSQL pool and helpers (q, one, transaction), creates tables on start
  schema.sql        all tables
  auth.js           passwords (bcrypt) and JWT tokens
  http.js           HttpError and validate() (Zod)
  schemas.js        Zod schemas of every form
  seed.js, seed-data.js
  middleware/       require-auth.js (checks the token), error-handler.js (404 and errors → JSON)
  routes/           one file per module, only "path → controller": auth, users, connections, follows, posts,
                    conversations, notifications, jobs
  controllers/      read the request (params, query, Zod-checked body), call a service, send the answer
  services/         the work itself: SQL through db.js, rules, notifications (createNotification is in notifications.service.js)
web/
  app/(auth)/       login, register, onboarding
  app/(main)/       feed, profile/[id], network, search, jobs, jobs/[id], jobs/[id]/apply, messages, notifications, settings
  features/<module>/  components, actions.ts (server actions), index.ts
  shared/           api (server-side fetch, tokens), layout (header, menus), lib, ui
  proxy.ts          refreshes tokens and sends logged-out visitors to /login
```

The browser never calls the API itself: pages are Server Components and forms are server actions, so the tokens stay in httpOnly cookies. Full tree with owners: [docs/structure.md](docs/structure.md).

## API endpoints

All paths start with `/api`. Everything except register, login and refresh needs `Authorization: Bearer <accessToken>`. Errors are `{ message }` with 400, 401, 403 or 404. Request and response bodies: [docs/api.md](docs/api.md).

**Postman:** import [docs/linkup.postman_collection.json](docs/linkup.postman_collection.json). It has every endpoint below, grouped by module. Run **Auth → Login** first: it saves the tokens for the other requests. `baseUrl` is `http://localhost:4000`; for the deployed API change it to the Render address, and `password` to the `SEED_PASSWORD`.

| Method | Path | What it does |
|---|---|---|
| POST | `/auth/register` | Create an account, returns tokens and the user |
| POST | `/auth/login` | Log in, returns tokens and the user |
| POST | `/auth/refresh` | New token pair from a refresh token |
| POST | `/auth/logout` | Revoke the refresh token |
| GET | `/auth/me` | The logged-in user |
| PUT | `/auth/password` | Change password |
| GET, DELETE | `/auth/sessions` | List or end your sessions |
| GET | `/users/search?q=` | Search people by name and headline |
| GET | `/users/suggestions` | People you may know |
| GET | `/users/:id` | A profile |
| PUT | `/users/me` | Edit your profile |
| PUT | `/users/me/job-preferences` | "Open to work" settings |
| POST, PUT, DELETE | `/users/me/experience[/:expId]` | Add, edit, delete experience |
| POST, DELETE | `/users/me/education[/:eduId]` | Add, delete education |
| POST, DELETE | `/users/me/skills` | Add, delete a skill |
| POST, DELETE | `/users/me/languages[/:langId]` | Add, delete a language |
| GET | `/connections` | My connections |
| GET | `/connections/requests` | Incoming requests |
| GET | `/connections/sent` | Sent requests |
| POST | `/connections/:userId` | Send a request |
| PUT | `/connections/:id/accept` | Accept a request |
| PUT | `/connections/:id/decline` | Decline a request |
| DELETE | `/connections/:id` | Remove a connection or cancel a request |
| GET | `/follows` | People I follow |
| POST | `/follows/:userId` | Follow or unfollow |
| GET | `/posts` | The feed, newest first |
| POST | `/posts` | Create a post |
| PUT, DELETE | `/posts/:id` | Edit or delete your own post |
| POST, DELETE | `/posts/:id/repost` | Repost, undo repost |
| POST | `/posts/:id/like` | Like or unlike |
| POST | `/posts/:id/vote` | Vote in a poll |
| GET, POST | `/posts/:id/comments` | List or add comments |
| POST | `/posts/:id/comments/:commentId/like` | Like a comment |
| DELETE | `/posts/:id/comments/:commentId` | Delete your comment |
| GET | `/conversations` | My conversations |
| GET, POST | `/conversations/:userId/messages` | Chat history, send a message (connections only) |
| POST | `/conversations/:userId/star` | Star a conversation |
| GET | `/notifications` | My notifications |
| GET | `/notifications/unread` | Unread count for the badge |
| PUT | `/notifications/read-all` | Mark all as read |
| DELETE | `/notifications/:id` | Delete a notification |
| GET | `/jobs` | All jobs |
| GET | `/jobs/:id` | One job |
| GET | `/jobs/:id/application` | My application to a job |
| POST | `/jobs/:id/save` | Save or unsave a job |
| POST | `/jobs/:id/apply` | Apply (once per job) |

## Team

| | Who | GitHub | Modules |
|---|---|---|---|
| Dev 1 | Fotima | | Profile, Network, Search, Jobs |
| Dev 2 | Ibrohim | [mrurazaliev](https://github.com/mrurazaliev) | Feed, Messaging, Notifications |
| Together | both | | Setup, Auth, Layout, seed data, final polish |

Each module was built on its own `feature/<module>` branch and merged into `main` through a pull request.

## Demo

The 5–7 minute demo script: [docs/demo.md](docs/demo.md).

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

## Docs

- Requirements (ТЗ, Russian): [docs/tz.md](docs/tz.md)
- API: [docs/api.md](docs/api.md) · Folders: [docs/structure.md](docs/structure.md) · Code style: [docs/conventions.md](docs/conventions.md) · Look: [docs/design.md](docs/design.md)
