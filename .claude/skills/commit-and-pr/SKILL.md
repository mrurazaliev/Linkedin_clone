---
name: commit-and-pr
description: Commit and open a pull request in this repo the agreed way (small conventional commits, PR body with checks and ТЗ points). Use before every commit, push or PR.
---

# Commit and PR

## Commits

- One working piece per commit: one endpoint, one component, one fix.
- Message: `<type>: <what the user gets>`, lower case, English. Types: `feat`, `fix`, `docs`, `chore`, `refactor`.
  - `feat: like and unlike a post`
  - `fix: guests are sent to /login`
- Never commit `node_modules`, `.env`, `server/data/`. Check `git status` first.
- Each developer needs 10+ commits by the end, so don't squash your own work.

## Branch and push

```bash
git checkout main && git pull
git checkout -b feature/<module>
# ... commits ...
git push -u origin feature/<module>
```

Never push to `main`.

## PR

Title: what the module can do now. Body:

```md
## What changed
- ...

## How to check
1. npm run seed, log in as ibrohim@test.com / password123
2. ...

## ТЗ points
- [x] 3.3 Like / Unlike, счётчик лайков

## How it works (for the demo)
5 lines: where the data lives, main file, one tricky line explained.
```

Merge with **"Create a merge commit"**, not "Squash", so every commit counts for its author. The other developer reviews.
