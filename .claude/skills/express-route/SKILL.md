---
name: express-route
description: Add or change an Express endpoint in server/src/routes/ the way this repo does it (Router per module, plain SQL through db.js, HttpError, requireAuth, USER_CARD). Use for any backend work in server/.
---

# Express route

## Shape

```js
import { Router } from 'express';
import { one, q } from '../db.js';
import { requireAuth, USER_CARD } from '../auth.js';
import { HttpError } from '../http.js';

export const things = Router();
things.use(requireAuth); // every route below needs a token; req.userId is the caller

things.post('/', async (req, res) => {
  const text = String(req.body.text ?? '').trim();
  if (!text) throw new HttpError(400, 'Text is required');

  // $1, $2: values always go as parameters, never glued into the SQL string
  const thing = await one(
    'INSERT INTO things (owner_id, text) VALUES ($1, $2) RETURNING id, owner_id AS "ownerId", text, created_at AS "createdAt"',
    [req.userId, text],
  );
  res.status(201).json(thing);
});
```

Mount once in `server/src/index.js`: `app.use('/api/things', things);`

## Rules

- SQL only through `db.js`: `q` (rows), `one` (first row or null), `transaction(async (db) => ...)` when two writes belong together (pass `db` to `q`, `one` and `createNotification`). New table → `schema.sql` (`CREATE TABLE IF NOT EXISTS`) + seed in `db.js`.
- Columns are snake_case; select them as camelCase (`author_id AS "authorId"`). A user inside a row: `json_build_object(...)` or a join with `USER_CARD`.
- `owner check` in the WHERE: `UPDATE ... WHERE id = $1 AND user_id = $2`, then 404/403 when nothing changed.
- Check input first with a Zod schema from `server/src/schemas.js` (strings `.trim()`, user-friendly messages); a failed parse → `HttpError(400, 'Check the form', { field: message })`. Ids from the URL: `Number(req.params.id)`.
- Errors: `throw new HttpError(status, 'Short English sentence')`. 400 bad input, 401 no token (done by `requireAuth`), 403 not yours, 404 missing. Field errors: `new HttpError(400, 'Check the form', { email: 'Email is taken' })`.
- No `try/catch` in handlers: Express 5 sends thrown errors to `errorHandler`.
- Users leave the API only as `USER_CARD` columns (or `publicUser()`). Never `password_hash`.
- Notifications only through `await createNotification({...}, db)` from `notify.js`.
- Exact paths before `/:id` (`/search`, `/me` before `/:id`).
- Express 5 path syntax: optional param is `'/me/experience{/:expId}'`, not `'/:expId?'`.

## Check

```bash
cd server && npm run dev
# access token for a seed user (lives 15 min; log in again when you get 401)
TOKEN=$(curl -s localhost:4000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"ibrohim@test.com","password":"password123"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).accessToken')
curl -s localhost:4000/api/things -H "Authorization: Bearer $TOKEN"
```

Reset the data with `npm run seed`. Try the error cases too: no token → 401, someone else's row → 403, wrong id → 404. Then update `docs/api.md` if the shape changed.
