# 21 Network / Connections

Owner: **D1 Fotima** · Branch: `feature/network` · Model: **Sonnet 5.5** (suggestions endpoint and card markup: Haiku 5.5) · Depends on: 01, 02 · Points: 10

> **Server part is already done** (`server/src/routes/connections.js` and `users.js`, checked with curl). Start from the web steps; read the route file once so you can explain it at the demo.

## Goal

On `/network` you see incoming requests, people you may know and your connections; you can send, accept, decline and remove.

## ТЗ points (§3.4)

Блоки «Входящие запросы», «People you may know», «Мои connections» · отправить request (pending) · Accept / Decline · удалить connection · счётчик на профиле (shown in 20).
Bonus later: follow.

## Files

- `server/src/routes/connections.js` (mount `/api/connections`)
- `server/src/routes/users.js`: add `GET /users/suggestions`
- `web/shared/api/types.ts`: `Connection`
- `web/features/network/`: `actions.ts`, `components/` `request-card`, `connection-card`, `people-you-may-know`, `connect-button`, `index.ts`
- `web/app/(main)/network/page.tsx`

## Endpoints

[api.md → Connections](../api.md#connections-d1-21-network). Row shape is a shared contract: [api.md → connections table](../api.md#connections-table). D2's messaging depends on it.

## Steps

1. `GET /connections`, `GET /connections/requests`. Commit.
2. `POST /connections/:userId` + `createNotification({ type: 'request' })`. Commit.
3. Accept (+ `accepted` notification to the sender) / decline / delete with the 403 checks. Commit each.
4. **Haiku 5.5:** `GET /users/suggestions`. Commit.
5. Page: three cards stacked on mobile, requests + suggestions side by side on `lg:`. Commit.
6. `connect-button` exported from `@/features/network` so 20 (profile) and 10 (feed sidebar) can use it. Commit.

## Done when

- A sends to B → B sees it under "Incoming", gets a notification → Accept → both see each other under "My connections", counter on both profiles goes up, A gets "accepted".
- Decline removes it from Incoming; Remove takes it out of both lists.
- Sending twice or to yourself → 400.

## Watch out

- A declined row: allow a new request later by deleting the declined row first.
- Suggestions skip anyone with any row with me (pending included).
