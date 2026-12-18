---
name: module-task
description: Start, continue or finish one task from docs/tasks/ (setup, auth, layout, feed, messaging, notifications, profile, network, search, jobs, final). Use whenever the user names a task number or a module to build.
---

# Module task

The full loop is in the root [SKILL.md](../../../SKILL.md). Short version, so you don't need to open more than this:

1. Read `AGENTS.md`, the task file `docs/tasks/NN-*.md`, and only its section of `docs/api.md`. Nothing else yet.
2. Check: you are the model the step asks for; "Depends on" tasks are in `main`. If not, say so and stop.
3. Write a 5-line plan in Russian and wait for "ок".
4. Branch from fresh `main` (`feature/<module>` unless the session says otherwise).
5. Server first: skill `express-route`. Then web: skill `web-feature`.
6. Commit after each working piece: skill `commit-and-pr`.
7. Walk "Done when", tick `docs/tz.md`, open the PR, give the owner 5 lines "how it works" for the demo.
