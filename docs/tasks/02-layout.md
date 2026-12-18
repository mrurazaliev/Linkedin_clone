# 02 Layout and UI kit

Owner: both · Branch: `feature/layout` · Model: **Sonnet 5.5** (simple UI kit pieces and `format.ts`: Haiku 5.5) · Depends on: 01 · Points: part of UI (8)

> **Done** (server and web), merged through PRs #2–#4. Read it once to explain it at the demo.

## Goal

Every `(main)` page has the LinkedIn-like header and shared building blocks, so D1 and D2 never make their own buttons or cards.

## ТЗ points (§3.9)

Header: лого, поиск, Home, My Network, Jobs, Messaging, Notifications, Me · loading и error на каждой странице · responsive от 375px.

Look: [docs/design.md](../design.md), a close copy of LinkedIn (own logo only).

## Files

- `web/app/layout.tsx`, `globals.css` (colours from [conventions.md](../conventions.md#web-nextjs-typescript)), `not-found.tsx`.
- `web/app/(main)/layout.tsx` (header + `requireUser()`), `loading.tsx`, `error.tsx`, `page.tsx` (`redirect("/feed")`).
- `web/shared/layout/header.tsx`: logo → `/feed`, search slot, nav links with icon over label, badge slot on Notifications, "Me" menu (View profile → `/profile/<my id>`, Sign out).
- `web/shared/layout/nav-links.tsx` (active link underlined), `mobile-menu.tsx` (under 768 px: icons only, bottom bar or drawer).
- `web/shared/ui/`: `button`, `card`, `input`, `textarea`, `modal` (Esc and outside click close it), `avatar` (falls back to initials), `badge`, `skeleton`, `icons` (inline SVG, no icon library).
- `web/shared/lib/format.ts`: `timeAgo(iso)` → "2h", "3d"; `fullName(user)`.

## Steps

1. Colours, fonts, `globals.css`. Commit.
2. UI kit, one commit per two or three components. **Haiku 5.5:** button, card, input, textarea, badge, skeleton, icons, `format.ts`. Sonnet: modal (focus, Esc), avatar fallback.
3. Header + nav + mobile menu. The two slots are props or children for now: `<Header search={...} badge={...} />` filled with placeholders until 22 and 12 land. Commit.
4. `(main)` layout, loading, error, not-found. Commit.

## Done when

- `/feed` (empty) shows the header; at 375 px nothing overflows sideways.
- "Me" → Sign out works.
- An error thrown in a page shows `error.tsx` with "Try again".

## Watch out

- Keep the slots: D1 puts `SearchBox` in, D2 puts `UnreadBadge` in, and neither should need to edit the rest of the header.
