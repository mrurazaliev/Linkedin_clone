# 20 Profile

Owner: **D1 Fotima** · Branch: `feature/profile` · Model: **Sonnet 5.5** (profile header markup and skills tags: Haiku 5.5) · Depends on: 01, 02 · Points: 12

> **Server part is already done** (`server/src/routes/users.js`, checked with curl). Start from the web steps; read the route file once so you can explain it at the demo.

## Goal

`/profile/[id]` shows a person's card, about, experience, education and skills. On your own profile you edit all of it; on someone else's you see Connect or Message.

## ТЗ points (§3.2 + counter from §3.4)

Avatar, cover, имя, headline, location, about · «Редактировать» (modal) на своём · Experience: добавить, редактировать, удалить · Education: добавить, удалить · Skills: добавить, удалить · на чужом «Connect» / «Message» · avatar и cover по URL · счётчик connections.
Bonus later: endorsements.

## Files

- `server/src/routes/users.js` (mount `/api/users`): `/:id`, `/me`, `/me/experience`, `/me/education`, `/me/skills` (search and suggestions come in 22 and 21)
- `web/shared/api/types.ts`: `Profile`, `Experience`, `Education`
- `web/features/profile/`: `actions.ts`, `components/` `profile-header`, `edit-profile-modal`, `experience-section`, `education-section`, `skills-section`, `index.ts`
- `web/app/(main)/profile/[id]/page.tsx` (`notFound()` on 404)

## Endpoints

[api.md → Users and profile](../api.md#users-and-profile-d1-20-profile-22-search). Experience, education and skills live inside the user row in `users.json`.

## Steps

1. `GET /users/:id` → `Profile` with `connectionsCount` and `connection` (status between me and them). Commit.
2. `PUT /users/me`. Commit.
3. Experience POST / PUT / DELETE, Education POST / DELETE, Skills POST / DELETE. Commit each group.
4. **Haiku 5.5:** page: cover (grey if empty), round avatar over it, name, headline, location, "N connections", about. Commit.
5. Edit modal for the main fields. Commit.
6. Experience section with add / edit / delete (small modal or inline form), Education with add / delete, Skills as tags with ×. Commit each.
7. Buttons on others' profiles: no connection → "Connect" (calls 21's endpoint; until 21 is merged it's a disabled button), pending → "Pending", accepted → "Message" (link `/messages?with=<id>`). Commit.

## Done when

- Own profile: every edit survives a page reload and an API restart.
- Someone else's profile: no edit buttons; the API rejects `PUT /users/me` changes to them because it only ever changes `me`.
- Bad avatar URL falls back to initials.

## Watch out

- Experience `to: null` means "Present".
- `/users/me/...` routes must be declared before `/users/:id`.
