# Structure

Same layout as cinema-tickets: `server/` (API) and `web/` (site), web code split into `features/` and `shared/`.
Owner marks: **[D1]** Fotima, **[D2]** Ibrohim, **[both]** made together. Task file in brackets.

```
linkedin_clone/
├─ README.md                        [both] run steps, test accounts, endpoints, who did what      (final)
├─ .gitignore                       node_modules, .next, .env, .env.local, server/data/, agent helper files
├─ docs/
│  ├─ tz.md                         the course ТЗ, ticked as points get done
│  ├─ structure.md  conventions.md  api.md
│  ├─ postman.json                  [both] Postman collection                                     (final)
├─ server/                          Express API on :4000
│  ├─ package.json                  [both] dev: node --watch --env-file-if-exists=.env src/index.js · seed   (00-setup)
│  ├─ .env.example                  PORT, WEB_ORIGIN, DATABASE_URL, JWT_SECRET, JWT_ACCESS_TTL, JWT_REFRESH_TTL, NODE_ENV, SEED_PASSWORD
│  └─ src/
│     ├─ index.js                   [both] express app, cors, express.json, mounts /api/*, 404 + error handler (00-setup)
│     ├─ db.js                      [both] pg pool, q(), one(), transaction(), areConnected(); creates tables + seed on start (not with NODE_ENV=production)
│     ├─ schema.sql                 [both] every table (CREATE TABLE IF NOT EXISTS)
│     ├─ http.js                    [both] HttpError(status, message), validate(schema, body) → 400 with errors   (00-setup)
│     ├─ schemas.js                 [both] Zod schemas of every form (register, login, post, comment, message, profile, apply...)
│     ├─ auth.js                    [both] hash/check password, access + refresh JWT, hashToken, verifyToken (01-auth, 04)
│     ├─ seed-data.js               [both] 6 users, 12 posts, comments, connections, 8+ jobs, messages (00-setup)
│     ├─ seed.js                    [both] npm run seed: drops the tables, creates and fills them again
│     ├─ middleware/
│     │  ├─ require-auth.js         [both] requireAuth: access token → req.userId, else 401
│     │  └─ error-handler.js        [both] notFound (404) and errorHandler → { message, errors }
│     ├─ controllers/               one <module>.controller.js per route file: reads req, calls the service, sends res
│     ├─ services/                  one <module>.service.js per route file: SQL and rules; notifications.service.js has createNotification()
│     └─ routes/                    only "path → controller"
│        ├─ auth.js                 [both] /api/auth/register · login · me                          (01-auth)
│        ├─ posts.js                [D2]   /api/posts · :id · :id/like · :id/repost · :id/comments · comments/:id/like (10-feed)
│        ├─ conversations.js        [D2]   /api/conversations · :userId/messages                    (11-messaging)
│        ├─ notifications.js        [D2]   /api/notifications · unread · read-all                   (12-notifications)
│        ├─ users.js                [D1]   /api/users/:id · me · search · suggestions · experience · education · skills (20-profile, 22-search)
│        ├─ follows.js              [D2]   /api/follows · :userId (follow / unfollow)
│        ├─ connections.js          [D1]   /api/connections · requests · sent · :userId · :id/accept · :id/decline (21-network)
│        └─ jobs.js                 [D1]   /api/jobs · :id · :id/apply · :id/application                             (23-jobs)
└─ web/                             Next.js (App Router) on :3000
   ├─ package.json  tsconfig.json  next.config.ts  postcss.config.mjs  components.json   [both] (00-setup)
   ├─ .env.example                  API_URL
   ├─ proxy.ts                      [both] access token gone → new pair from /api/auth/refresh; no session → /login; session on /login → /feed (01-auth, 04)
   ├─ public/seed/                   the sample users' photos, covers and post pictures (seed-data.js points here)
   ├─ app/
   │  ├─ layout.tsx  globals.css  not-found.tsx            [both] (02-layout)
   │  ├─ page.tsx                   [both] redirect("/feed")
   │  ├─ logout/route.ts            [both] GET /logout: drops the cookie, then /login (01-auth)
   │  ├─ (auth)/                    no header, centred card
   │  │  ├─ layout.tsx              [both] (01-auth)
   │  │  ├─ login/page.tsx          [both] (01-auth)
   │  │  └─ register/page.tsx       [both] (01-auth)
   │  └─ (main)/                    header + requireUser()
   │     ├─ layout.tsx  loading.tsx  error.tsx             [both] (02-layout)
   │     ├─ feed/page.tsx, loading.tsx  [D2] (10-feed)
   │     ├─ messages/page.tsx       [D2] (11-messaging) + loading.tsx   ?with=<userId> opens that chat
   │     ├─ notifications/page.tsx  [D2] (12-notifications) + loading.tsx
   │     ├─ profile/[id]/page.tsx   [D1] (20-profile) + loading.tsx (profile skeleton)
   │     ├─ network/page.tsx        [D1] (21-network) + loading.tsx   ?tab=connections|invitations|following|groups|events|pages|newsletters, &view=sent|followers
   │     ├─ search/page.tsx         [D1] (22-search)   ?type=people|posts|jobs
   │     ├─ (auth)/onboarding/page.tsx [both] first steps after Join: recent job or school, then job titles and places
   │     ├─ settings/page.tsx       [both] Language (EN / RU) · ?section=security: email, change password, sign out everywhere
   │     └─ jobs/page.tsx  jobs/[id]/page.tsx  jobs/[id]/apply/page.tsx (the job's own page, Apply opens the modal)  loading.tsx  [D1] (23-jobs)
   ├─ features/
   │  ├─ auth/           [both] components/auth-form · actions.ts (login, register, logout) · session.ts (getUser, requireUser) · index.ts
   │  ├─ posts/          [D2]   components/post-card, post-image, post-footer, create-post, composer (post window), composer-tools (event, job, poll, document screens), post-extras (their cards, poll voting), media-editor (picture from the computer), occasion-picker, reactions (6 SVG reaction icons + picker), like-button (hover card), audience-pickers (Post to / Comment settings), repost-menu, send-dialog (send to connections), edit-post-modal (••• menu: edit, delete), comment-list (likes, replies, sort), comment-form, people-aside, popular-aside (top posts), degree (1st/2nd), feed-list (infinite scroll) · actions.ts · index.ts
   │  ├─ messages/       [D2]   components/conversation-list (filters), chat-window (star, photos), message-row (LinkedIn rows, day lines, files), emoji-picker, messaging-dock (corner box on every page: search, Focused/Other, New message) · actions.ts (send, load for polling) · index.ts
   │  ├─ notifications/  [D2]   components/notification-item, notification-menu (… → delete), mark-all-read, unread-badge (in the header slot via (main)/layout.tsx) · actions.ts (readAll, unreadCount, deleteNotification) · index.ts
   │  ├─ profile/        [D1]   components/profile-header, contact-info, profile-more-menu, edit-profile-modal, experience-section, education-section, skills-section, languages-section, profile-mini, delete-button, picture-editor (click the photo or cover to change it), open-to-work (Open to button + green card) · actions.ts · index.ts
   │  ├─ network/        [D1]   components/request-card, sent-card (Withdraw), connection-card, people-you-may-know, connect-button (Connect / Pending / withdraw), follow-button, network-overview, network-views (the /network?tab= views) · actions.ts · index.ts
   │  ├─ search/         [D1]   components/search-box, user-card · index.ts
   │  ├─ jobs/           [D1]   components/jobs-home, job-board (filters + list + open job), job-filters, job-list (×, alerts), job-card (helpers), job-details, job-menu, save-button, recent-searches, job-search-form (the search bar on the results page), job-page + apply-form (Apply modal: contacts and CV file) + share-button · filters.ts (search in the URL) · actions.ts · index.ts
   │  ├─ landing/        [both] components/landing-page (the page for guests at /), landing-previews (pieces of the real site with sample photos) · index.ts
   │  ├─ onboarding/     [both] components/onboarding-flow, job-preferences-fields · actions.ts (saveRecentRole, saveJobPreferences) · suggestions.ts · index.ts
   │  └─ settings/       [both] components/language-form, password-form · actions.ts (setLanguage, changePassword, signOutEverywhere) · index.ts
   └─ shared/
      ├─ api/            [both] server.ts (fetch with the access cookie, ApiError, apiOrNull), tokens.ts (cookie names, tokenCookies), types.ts
      ├─ layout/         [both] header.tsx (search slot for D1, badge slot for D2), nav-links.tsx (top on desktop, bottom bar on phones), me-menu.tsx, more-menu.tsx (More ▾), business-menu.tsx (For Business ▾), site-footer.tsx (LinkedIn's grey links under the right column)
      ├─ lib/            [both] utils.ts (cn), format.ts (timeAgo, fullName, initials), brand.ts (APP_NAME = "Linkup"), image.ts (shrinkImage), i18n.ts (EN → RU texts) + i18n-server.ts (getT) + i18n-client.tsx (LangProvider, useT), schemas.ts (Zod: the same form rules as server/src/schemas.js, checkForm)
      └─ ui/             [both] button, card (Card, CardTitle), input (Input, Textarea, Field), modal (on Dialog), avatar, badge (CountBadge, Tag), skeleton, icons, logo, tooltip-button, tabs, empty-state, picture-input (upload from computer), password-input (eye button to show the password), select, combobox (text box with suggestions), checkbox, switch, cover (picture or SVG waves), org-logo (letters on a colour), chip-input, time-ago; shadcn/ui copies: dialog, dropdown-menu, hover-card, popover, tooltip (radix-ui)
```

## Where the two blocks meet

Only through data and two small slots. Details in [api.md → Shared contracts](api.md#shared-contracts).

| Meeting point | Written by | Used by |
|---|---|---|
| `connections` table (status `accepted`), read with `areConnected()` | D1 (21-network) | D2: who you may message (11-messaging) |
| `createNotification()` in `services/notifications.service.js` | both (00-setup) | D1 on request / accept, D2 on like / comment |
| Header search slot | D1 `features/search/search-box` | `shared/layout/header.tsx` |
| Header badge slot | D2 `features/notifications/unread-badge` | `shared/layout/header.tsx` |
| "Message" button on a profile | D1 (20-profile) | links to D2's `/messages?with=<id>` |
| Feed right sidebar "People you may know" | D2 (10-feed) | calls D1's `GET /api/users/suggestions` |
