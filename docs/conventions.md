# Conventions

How code in this repo looks. Taken from our earlier project [cinema-tickets](https://github.com/mrurazaliev/cinema-tickets): same folders, same naming, same comment voice. When in doubt, open the matching cinema-tickets file and copy its shape (not its features).

## Everywhere

- 2 spaces, semicolons, lines up to about 130 characters.
- Names say what the thing is in plain English: `publicUser`, `requireAuth`, `canMessage`, `unreadCount`. No `data2`, `handleStuff`, `utils2`.
- Comments are short, lower case, and say **why**, in plain words:
  ```js
  // exact paths first, so "GET /users/search" wins over "GET /users/:id"
  ```
  Not `// this function gets the user`.
- No dead code, no commented-out code, no `console.log` left behind (except the one "API on http://localhost:4000" line).
- Dates are ISO strings (`new Date().toISOString()`), ids are numbers.

## server/ (Express, plain JavaScript)

- ES modules (`"type": "module"`), `import ... from './db.js'` with the `.js` ending. Single quotes.
- Flat `src/`: `index.js` wires Express, everything else is a small module of plain exported functions. One file per module in `src/routes/`.
- A route file exports one `express.Router()`; `index.js` mounts it: `app.use('/api/posts', posts)`.
- Handlers are `async (req, res) => { ... }` and answer with `res.json(...)`. Express 5 passes thrown errors to the error handler, so no `try/catch` in handlers.
- Bad input or a missing row: `throw new HttpError(400, 'Text is required')`. Messages are short English sentences the page can show as they are.
- Data access only through `db.js`: `q(sql, params)` → rows, `one(sql, params)` → first row or null, `transaction(async (db) => ...)` when two writes must happen together. Always `$1, $2` parameters, never values glued into SQL. Columns are snake_case; select them with camelCase names (`author_id AS "authorId"`).
- Check input at the top of the handler with a **Zod** schema from `schemas.js` (`.trim()` on strings, messages written for the user). A failed parse becomes `HttpError(400, 'Check the form', { field: message })`.
- Every user that leaves the API goes through `publicUser(user)`.
- Column lists shared by several queries go in a constant at the top of the route file (like `MOVIE` in cinema-tickets), e.g. `POST` with `author`, `likesCount`, `likedByMe`, `commentsCount`.

Example of the expected shape (the style, not the final code):

```js
import { Router } from 'express';
import { one, q } from '../db.js';
import { requireAuth } from '../auth.js';
import { HttpError } from '../http.js';

export const posts = Router();
posts.use(requireAuth);

// newest first, with the author and counts the card needs
posts.get('/', async (req, res) => {
  ...
});
```

## web/ (Next.js, TypeScript)

- Double quotes, `@/` imports (`@/shared/api/server`, `@/features/posts`).
- **File names in kebab-case** (`post-card.tsx`, `create-post.tsx`), components in PascalCase, named exports (`export function PostCard`). Only `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx` use `export default`.
- **Pages are Server Components.** They load data with `api<T>()` from `shared/api/server.ts` and pass it down. `"use client"` only on the component that needs state or events (like button, comment form, chat window).
- **One folder per module** in `features/<module>/`:
  - `components/` the module's components,
  - `actions.ts` server actions (`"use server"`), they call the API and `revalidatePath()`,
  - `index.ts` exports what pages may use. **Pages import from `@/features/<module>` only, never from its inner files.**
- A feature doesn't import another feature's inner files. If two features need the same thing, it moves to `shared/`.
- `shared/api` = fetch helpers and `types.ts` (the API's JSON shapes, one type per model), `shared/ui` = buttons, cards, modal, avatar (shadcn/ui style, `cn()` from `shared/lib/utils.ts`), `shared/layout` = header, nav, mobile menu, `shared/lib` = `format.ts` (`"2h ago"`), `utils.ts`.
- Forms: `<form action={serverAction}>` + `useActionState`. The action returns `{ errors: { field: "message" } } | null`, and the form shows each error under its field (ТЗ 3.1). HTML checks (`required`, `type="email"`, `minLength={6}`) come first, server checks always.
- Each `(main)` page has a `loading.tsx` (skeleton) and an `error.tsx` (message + "Try again").
- Tailwind classes in the JSX, no CSS files except `app/globals.css`. Mobile first: base classes for 375 px, `md:` / `lg:` for wider.
- Look: a close copy of the real LinkedIn, see [design.md](design.md). Only the logo is our own.

## Git

- Branches: `feature/<module>` (see [AGENTS.md](../AGENTS.md)), fixes: `fix/<what>`.
- Commit messages: conventional prefix (the ТЗ asks for it) + a plain sentence about what the user gets, like the cinema-tickets history:
  - `feat: like and unlike a post, count on the card`
  - `feat: chat window refreshes every 3 s`
  - `fix: protected route sends guests to /login`
  - `docs: endpoints for notifications in api.md`
- Small commits: one endpoint, one component, one fix. Each developer needs 10+ in the end.
- PR title = what the module can do now. PR body: what changed, how to check it (steps), which ТЗ points it closes. The other developer reviews.
