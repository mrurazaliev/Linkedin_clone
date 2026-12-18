# 01 Auth

Owner: both · Branch: `feature/auth` · Model: **Sonnet 5.5** (pages markup: Haiku 5.5; **Opus 5.5 reviews the PR** before merge: security and cookies, a mistake here breaks every page) · Depends on: 00 · Points: 12

> **Done** (server and web), merged through PRs #2–#4. Read it once to explain it at the demo.

## Goal

Register, log in, stay logged in across pages, log out. Pages behind login send guests to `/login`.

## ТЗ points (§3.1)

Register (имя, фамилия, email, password, headline) · Login · validation with errors under fields · token saved, then /feed · protected routes · logout → /login · email not taken, password as hash.

## Files

- `server/src/auth.js`: `hashPassword`, `checkPassword` (bcryptjs), `signToken(userId)`, `requireAuth` middleware (`Bearer` → `req.userId`, else 401), `publicUser(user)`. Fails fast at start if `JWT_SECRET` is shorter than 32 chars (like cinema-tickets `checkJwtConfig`).
- `server/src/routes/auth.js`: register, login, me. Mount at `/api/auth`.
- `web/shared/api/server.ts`: `api<T>(path, { method, body })` with `Authorization` from the `token` cookie, `ApiError(status, message, errors)`, `apiOrNull`. Simpler than cinema-tickets: no retries, no refresh.
- `web/shared/api/types.ts`: `UserCard`, `Me`.
- `web/features/auth/`: `actions.ts` (`login`, `register`, `logout`: set / delete the httpOnly cookie `token`, `sameSite: "lax"`, `maxAge` = JWT_TTL), `session.ts` (`getUser`, `requireUser` with `cache()`), `components/auth-form.tsx`, `index.ts`.
- `web/proxy.ts`: no `token` cookie on a `(main)` path → redirect `/login?next=<path>`; has a token on `/login` or `/register` → `/feed`.
- `web/app/(auth)/layout.tsx`, `login/page.tsx`, `register/page.tsx`.

## Endpoints

[api.md → Auth](../api.md#auth-both-01-auth)

## Steps

1. `auth.js` helpers + `routes/auth.js`. Test in Postman: register, same email again (400), login wrong password (401), `/me` without token (401). Commit per endpoint.
2. `shared/api/server.ts` + types. Commit.
3. **Haiku 5.5** for the markup, Sonnet for the wiring: auth form with per-field errors (`useActionState`, server returns `{ errors }`). Commit.
4. Login / register pages + actions + cookie. Commit.
5. `proxy.ts` + `requireUser()` in `(main)/layout.tsx` + logout. Commit.
6. **Opus 5.5:** review the PR diff only (no rewrite): token handling, cookie flags, 401/redirect paths, no `passwordHash` leaks, `next` redirect. Output a checklist; Sonnet fixes it.

## Done when

- Register a new user → lands on `/feed`, `users.json` has a `passwordHash` starting with `$2`.
- Wrong email format / 5-letter password → message under that field, form keeps the other values.
- Open `/feed` in a private window → `/login`. Log in → back to `/feed`. Log out → `/login`, back button doesn't show the feed.
- No response from the API contains `passwordHash`.

## Watch out

- Same message for "no such email" and "wrong password" (don't tell which one).
- Lower-case and trim the email before saving and comparing.
- `next` redirect only to our own paths (`/` but not `//`), like cinema-tickets `login()`.
