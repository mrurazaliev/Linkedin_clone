# Demo script (5–7 minutes)

Each developer shows their own modules in the browser, then opens their code and explains it. Times are targets: the whole run is about 6½ minutes.

## Before you start (5 minutes before)

1. `cd server && npm run seed`: a clean database, so the counts and requests below are there.
2. `npm run dev` in `server/` and in `web/`.
3. Open two browser windows side by side:
   - **Window A** (normal): log in as `ibrohim@test.com`
   - **Window B** (private / incognito): log in as `fotima@test.com`
   - Password for both: `password123`
4. Open the editor with these files in tabs, in this order: `server/src/services/posts.service.js`, `server/src/services/notifications.service.js`, `server/src/services/conversations.service.js`, `web/features/messages/components/chat-window.tsx`, `server/src/services/users.service.js`, `server/src/services/connections.service.js`, `server/src/services/jobs.service.js`.
5. Zoom the browser to 110–125 % so the screen is readable on the projector.

## 0:00–0:45 · Intro (Ibrohim)

- "Linkup is a LinkedIn-style network. Next.js on the front, an Express REST API on the back, data in PostgreSQL."
- "The browser never calls the API itself. Pages are Server Components and forms are server actions, so the login tokens stay in httpOnly cookies."
- "Fotima built profile, network, search and jobs. I built the feed, messaging and notifications. Auth, layout and seed we did together."
- Show the login page quickly: a wrong password shows an error under the field. Log in lands on **/feed**.

## 0:45–3:15 · Ibrohim: Feed, Notifications, Messaging

**Show (1 min 30 s)**

1. **Window A, /feed:** mini profile on the left, "People you may know" on the right, posts newest first.
2. Write a post with a picture and publish it. It appears at the top. Edit it, then show that someone else's post has no Edit / Delete.
3. **Window B (Fotima):** like Ibrohim's new post and add a comment.
4. **Window A:** the bell badge shows a new number (it checks every 10 seconds). Open **/notifications**: the new ones are highlighted. Click "Mark all as read", the badge goes away.
5. **Window A, /messages:** open the chat with Fotima. **Window B:** open the same chat. Send a message from B, it shows up in A within 4 seconds, without a reload. Own messages are on the right, the other person's on the left.

**Explain the code (1 min)**

- `server/src/services/posts.service.js`, `react()` (line 256): "One endpoint for all reactions. The same reaction again removes it, a different one replaces it, a new one is added and `createNotification` tells the author, all inside one transaction."
- `server/src/services/notifications.service.js`, `createNotification()`: "One function for all notifications: like, comment, connection request, accept. It skips notifying yourself."
- `server/src/services/conversations.service.js`, `send()` (line 62): "`areConnected` is checked first, so you can only message your connections. Otherwise 403."
- `web/features/messages/components/chat-window.tsx`: "`setInterval` with `POLL_MS = 4000` (line 18) calls a server action that fetches new messages. The interval is cleared when you leave the chat."

## 3:15–5:45 · Fotima: Profile, Network, Search, Jobs

**Show (1 min 30 s)**

1. **Window B, Me → View profile:** avatar, cover, headline, about, connections count. Click the pencil, change the headline, save. Add an experience entry and a skill, delete the skill.
2. **Window B, /network:** Nilufar's request is waiting. Accept it: the connections count goes up, and Nilufar gets a notification.
3. Header search: type `dev`. The **/search** page lists people by name and headline; open Rustam's profile ("Mobile developer") and press **Connect** (it becomes Pending).
4. **/jobs:** the list (title, company, location, remote / office / hybrid, date). Open a job, press **Apply**: the apply page opens. Fill in name, phone and e-mail, upload a resume (pdf, doc or docx, up to 2 MB), write a few words in "Why should we hire you?", send. The job now shows "Applied". Reload: it stays, you can't apply twice.

**Explain the code (1 min)**

- `server/src/services/users.service.js`, `search()` (line 39): "`ILIKE` on full name and headline with `?q=`, so the search is not case sensitive. `updateProfile()` (line 78) only changes the logged-in user, the id comes from the token."
- `server/src/services/connections.service.js`, `accept()` (line 73): "Only the receiver can accept. The status becomes `accepted` and the sender gets a notification."
- `server/src/controllers/jobs.controller.js`, `apply()`, then `server/src/services/jobs.service.js`, `apply()` (line 48): "Zod checks the form first in the controller, including the resume type and size. If you already applied, the API returns 400 'You already applied', so a second apply is blocked on the server, not just by the button."

## 5:45–6:30 · Wrap-up (both)

- Resize the window to phone width (375 px): the header collapses and the pages still work.
- Me → Language: switch to Russian and back.
- Show the GitHub repo: feature branches and the merged pull requests.
- "Thank you, questions?"

## Questions you may get

| Question | Short answer |
|---|---|
| How is the password stored? | A bcrypt hash in the `users` table. The API never returns it: queries select only the card columns (`USER_CARD` in `db.js`), never `password_hash`. |
| How does login stay alive? | Access token for 15 minutes, refresh token for 7 days. `web/proxy.ts` gets a new pair before a page when the access token is gone. The refresh token is stored as a sha256 hash and replaced on every refresh. |
| Why no WebSocket for chat? | The ТЗ asks for polling every 3–5 seconds. We poll every 4 seconds through a server action. |
| Why PostgreSQL and not JSON files? | The JSON version was the first demo. A real database keeps the data safe when two requests write at once, and `transaction()` keeps a like and its notification together. The JSON data lives on as the seed. |
| Who can edit a post? | Only its author: the API compares `author_id` with the user id from the token and returns 403 otherwise. |
| How is input checked? | Zod on both sides: `server/src/schemas.js` checks `req.body` before writing to the database (400 with a message per field), and `web/shared/lib/schemas.ts` checks the form in the server action before calling the API. |

## If something goes wrong

- Data looks wrong or a request is missing: `cd server && npm run seed`, then log in again.
- Logged out in one window: the other window has its own cookies, log in again there.
- The API is down: the pages show the error state; restart `npm run dev` in `server/`.
