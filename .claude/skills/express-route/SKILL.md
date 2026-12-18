---
name: express-route
description: Add or change an Express endpoint in server/src/routes/ the way this repo does it (Router per module, readData/writeData, HttpError, requireAuth, publicUser). Use for any backend work in server/.
---

# Express route

## Shape

```js
import { Router } from 'express';
import { readData, writeData, nextId } from '../db.js';
import { requireAuth, publicUser } from '../auth.js';
import { HttpError } from '../http.js';

export const things = Router();
things.use(requireAuth); // every route below needs a token; req.userId is the caller

things.post('/', async (req, res) => {
  const text = String(req.body.text ?? '').trim();
  if (!text) throw new HttpError(400, 'Text is required');

  const rows = readData('things');
  const thing = { id: nextId(rows), ownerId: req.userId, text, createdAt: new Date().toISOString() };
  rows.push(thing);
  writeData('things', rows);
  res.status(201).json(thing);
});
```

Mount once in `server/src/index.js`: `app.use('/api/things', things);`

## Rules

- Never `fs` in a route: only `readData` / `writeData` / `nextId` / `areConnected` from `db.js`.
- Read the file inside the handler every time (another request may have changed it).
- Check input first with a Zod schema from `server/src/schemas.js` (strings `.trim()`, user-friendly messages); a failed parse → `HttpError(400, 'Check the form', { field: message })`. Ids from the URL: `Number(req.params.id)`.
- Errors: `throw new HttpError(status, 'Short English sentence')`. 400 bad input, 401 no token (done by `requireAuth`), 403 not yours, 404 missing. Field errors: `new HttpError(400, 'Check the form', { email: 'Email is taken' })`.
- No `try/catch` in handlers: Express 5 sends thrown errors to `errorHandler`.
- Any user in a response goes through `publicUser()`. Never `passwordHash`.
- Notifications only through `createNotification()` from `notify.js`.
- Exact paths before `/:id` (`/search`, `/me` before `/:id`).
- Express 5 path syntax: optional param is `'/me/experience{/:expId}'`, not `'/:expId?'`.

## Check

```bash
cd server && npm run dev
# token for a seed user
curl -s localhost:4000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"ibrohim@test.com","password":"password123"}'
curl -s localhost:4000/api/things -H "Authorization: Bearer $TOKEN"
```

Try the error cases too: no token → 401, someone else's row → 403, wrong id → 404. Then update `docs/api.md` if the shape changed.
