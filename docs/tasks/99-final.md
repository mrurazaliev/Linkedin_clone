# 99 Final

Owner: both · Branch: `feature/final` (small fixes can go in `fix/<what>`) · Models: **Sonnet 5.5** for responsive and bugs, **Haiku 5.5** for README, Postman and copy fixes, **Opus 5.5** once for the review · Depends on: everything · Points: UI 8, code quality 7, Git + README 4, demo 4

## Goal

The app works on a phone, has no known bugs, and anyone can run it and grade it from the README.

## ТЗ points

§3.9 responsive и loading / error · §6 README, Postman или список endpoints, демо 5–7 минут.

## Steps

1. **Opus 5.5, review:** read the whole diff of `main` against the ТЗ, list what's missing or broken by module, check that no response has `passwordHash`, every page has loading and error, and that nobody can edit someone else's data. Output a checklist, not code.
2. Fix that list, one `fix:` commit per item: **Haiku 5.5** for copy, colours and small layout fixes, **Sonnet 5.5** for logic.
3. **Sonnet 5.5:** every page at 375 px, 768 px, 1280 px. Commit per page.
4. **Haiku 5.5:** `README.md` like cinema-tickets: what it is, run steps, test accounts, structure, endpoints table (or link to `docs/api.md`), who did what (Fotima: …, Ibrohim: …).
5. **Haiku 5.5:** `docs/postman.json`: one folder per module, a `{{token}}` variable filled by the login request's test script.
6. Both: tick the remaining points in `docs/tz.md`; count commits per person (`git shortlog -sn`), each 10+.
7. Demo plan (5–7 min): Ibrohim shows feed → like → notification → messages in two windows; Fotima shows profile edit → connect → accept → search → jobs apply. Each opens their main route file and explains it.

## Done when

- A fresh clone runs from the README alone.
- Every `[ ]` in docs/tz.md (non-bonus) is `[x]`.
