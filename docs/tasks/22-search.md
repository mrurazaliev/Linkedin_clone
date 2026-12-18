# 22 Search

Owner: **D1 Fotima** · Branch: `feature/search` · Model: **Haiku 5.5** (one filter and one page; hand the header box to Sonnet 5.5 if it fights the layout) · Depends on: 01, 02 · Points: 5

> **Server part is already done** (`server/src/routes/users.js`, checked with curl). Start from the web steps; read the route file once so you can explain it at the demo.

## Goal

Type a name or a job title in the header, press Enter, and see matching people on `/search` with links to their profiles.

## ТЗ points (§3.5)

Поле поиска в header · поиск по имени и headline на backend через `?q=` · страница /search с карточками и переходом на профиль.
Bonus later: debounce, search posts.

## Files

- `server/src/routes/users.js`: add `GET /users/search?q=` (before `/:id`)
- `web/features/search/`: `components/` `search-box`, `user-card`, `index.ts`
- `web/app/(main)/search/page.tsx` (reads `searchParams.q`)
- one line in `web/shared/layout/header.tsx`: `<SearchBox />` in the search slot

## Endpoints

[api.md → Users and profile](../api.md#users-and-profile-d1-20-profile-22-search)

## Steps

1. Endpoint: lower-case, trim, match `firstName + " " + lastName` or `headline` with `includes`. Commit.
2. `search-box`: a plain `<form action="/search">` with `<input name="q">` (works without JS). Commit.
3. Page + `user-card` (avatar, name, headline, link) + "No results for …" state. Commit.

## Done when

- "dev" finds everyone with "Developer" in the headline; "ibro" finds Ibrohim; empty query shows a hint, not everyone.
- Search box keeps the text on the results page.
