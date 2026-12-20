# API

Base URL `http://localhost:4000/api`. JSON in, JSON out.
Every endpoint except register, login, refresh and logout needs `Authorization: Bearer <accessToken>`.
Errors: `{ "message": "..." }` with `400` bad input, `401` no or bad token, `403` not yours, `404` not found. `500` only for real bugs.

Change this file in the same PR as the endpoint.

## Shared contracts

Agreed at the start (ТЗ §5). Changing one needs both developers.

### Public user

What every endpoint returns for a person. Never `passwordHash`, never `email` of someone else.

```ts
type UserCard = { id: number; firstName: string; lastName: string; headline: string; avatarUrl: string };
type Profile = UserCard & {
  location: string; about: string; coverUrl: string;
  experience: Experience[]; education: Education[]; skills: string[];
  connectionsCount: number;
  connection: { id: number; status: "pending" | "accepted"; incoming: boolean } | null; // between me and this user
  createdAt: string;
};
type Experience = { id: number; title: string; company: string; from: string; to: string | null; description: string }; // "2024-09", null = now
type Education = { id: number; school: string; field: string; from: number; to: number };
```

`db.js` exports `USER_CARD`, the SQL column list of a `UserCard` (+ `email` only for `/auth/me`).

### connections table

```json
{ "id": 1, "senderId": 1, "receiverId": 2, "status": "pending", "createdAt": "2026-12-18T09:00:00.000Z" }
```

- One row per pair, whoever sent it. Status `pending` → `accepted` or `declined`. Delete = remove the row.
- "Connected" = a row with `status: "accepted"` and the two ids in either order.
- D2 reads it through one helper so the rule lives in one place: `await areConnected(a, b)` in `server/src/db.js`.
- In SQL the columns are snake_case (`sender_id`, `receiver_id`, `created_at`); the JSON above is how the API shows a row.

### createNotification()

`server/src/services/notifications.service.js`:

```js
await createNotification({ userId, type, fromUserId, postId }, db)
// db         optional: the transaction's client, so the notification is saved together with the like / request
// userId     who gets it
// type       'like' | 'comment' | 'request' | 'accepted'
// fromUserId who did it
// postId     only for like and comment
```

- Does nothing when `userId === fromUserId` (liking your own post).
- `like`: one per (post, user): liking again after unlike doesn't add a second one.
- Callers: D2 in `posts.js` (like, comment), D1 in `connections.js` (request, accepted).

### notifications table

```json
{ "id": 1, "userId": 2, "type": "like", "fromUserId": 1, "postId": 3, "read": false, "createdAt": "..." }
```

## Endpoints

### Auth (both, 01-auth)

| Method | Path | Body | Answer |
|---|---|---|---|
| POST | /auth/register | `{ firstName, lastName, email, password, headline }` | `201 { accessToken, refreshToken, user }`; 400 "Email is already taken", 400 per bad field |
| POST | /auth/login | `{ email, password }` | `{ accessToken, refreshToken, user }`; 401 "Wrong email or password"; after 5 wrong passwords for one email, 429 "Too many wrong tries. Try again in N min" for 15 minutes |
| POST | /auth/refresh | `{ refreshToken }` | `{ accessToken, refreshToken }`, a new pair; the old refresh token stops working (10 s of grace); 401 if expired, revoked or already used |
| POST | /auth/logout | `{ refreshToken }` | `204`; the refresh token is deleted from the database |
| GET | /auth/me | | `user` (UserCard + email) |
| PUT | /auth/password | `{ currentPassword, newPassword, refreshToken }` | `{ ok: true }` and every other device is signed out (all refresh tokens except `refreshToken`, this browser's); 400 with `errors.currentPassword` ("This is not your current password") or `errors.newPassword` (under 6 characters) |
| GET | /auth/sessions | | `{ id, createdAt, expiresAt }[]`: refresh tokens that still work ("Where you're signed in") |
| DELETE | /auth/sessions | | `204`; every refresh token of mine is deleted ("Sign out of all sessions") |

Every form is checked with Zod (`server/src/schemas.js`, the same rules in `web/shared/lib/schemas.ts`); a failure is `400 { message: the first problem, errors: { field: message } }`. A post, comment, like or comment list of a "Connections only" post I can't see answers 404, as if it didn't exist.

Tokens (docs/tz.md → «Токены»): `accessToken` is a JWT for 15 min (`JWT_ACCESS_TTL`) that goes in `Authorization: Bearer`. `refreshToken` is a JWT for 7 days (`JWT_REFRESH_TTL`), only for `/auth/refresh` and `/auth/logout`; the table `refresh_tokens` keeps its sha256 hash. A refresh token in `Authorization` gives 401.

Field errors: `400 { message, errors: { email: "..." } }` so the form can show each one under its field.

### Users and profile (D1, 20-profile, 22-search)

| Method | Path | Body | Answer |
|---|---|---|---|
| GET | /users/:id | | `Profile`; 404 |
| PUT | /users/me | `{ firstName, lastName, headline, location, about, avatarUrl, coverUrl }` | `Profile`. A picture is an http(s) link or one picked on the computer as `data:image/...;base64` (up to ~2 MB) |
| GET | /users/search?q= | | `UserCard[]`, match in first + last name or headline, case-insensitive, without me; empty `q` → `[]` |
| GET | /users/suggestions | | up to 8 `UserCard & { mutualCount, requestId }`, not me, no connection with me yet. A request I sent and they haven't answered keeps the person in the list with `requestId` = that request (the card says "Pending"); otherwise `requestId` is null. mutualCount = people connected to both of us |
| POST | /users/me/experience | `Experience` without id | `Profile` |
| PUT | /users/me/experience/:expId | `Experience` without id | `Profile`; 404 |
| DELETE | /users/me/experience/:expId | | `Profile` |
| POST | /users/me/education | `Education` without id | `Profile` |
| DELETE | /users/me/education/:eduId | | `Profile` |
| POST | /users/me/skills | `{ skill }` | `Profile`; 400 if already there |
| DELETE | /users/me/skills | `{ skill }` | `Profile` |
| POST | /users/me/languages | `{ name, level }` | `Profile`; level is one of Elementary, Limited working, Professional working, Full professional, Native or bilingual; 400 if already there |
| DELETE | /users/me/languages/:langId | | `Profile` |
| PUT | /users/me/job-preferences | `{ titles, locations, remote }` | `Profile`. Up to 5 titles and 5 places; empty lists turn "Open to work" off |

`Profile` has `languages: { id, name, level }[]` and `openTo: { titles: string[], locations: string[], remote: boolean }` too.

`/users/search` and `/users/suggestions` are mounted before `/users/:id`.

### Posts (D2, 10-feed)

```ts
type Post = {
  id: number; text: string; imageUrl: string; createdAt: string; updatedAt: string;
  author: UserCard; likesCount: number; likedByMe: boolean; commentsCount: number; mine: boolean;
  myReaction: Reaction | null; // what I reacted with
  topReactions: Reaction[];    // up to 3, most used first (the icons next to the count)
  degree: "you" | "1st" | "2nd"; // "• 1st" after the author's name
  repostsCount: number;     // reposts of the original (same number on the original and on its reposts)
  repostedByMe: boolean;    // I made a quick repost (no text): the menu shows "Undo repost"
  repostOf: (PostExtras & { id: number; text: string; imageUrl: string; createdAt: string; author: UserCard }) | null; // a repost: the original
  // + PostExtras: at most one of them is not null
  event: { title: string; startsAt: string; place: string } | null;                       // "Create an event"
  job: { id: number; title: string; company: string; location: string; type: string } | null; // "Share that you're hiring" (also in /jobs)
  poll: { question: string; endsAt: string; ended: boolean; totalVotes: number; myVote: number | null;
          options: { id: number; text: string; votes: number }[] } | null;               // "Create a poll"
  document: { url: string; name: string } | null;                                           // "Add a document": a PDF data URL
  visibility: "anyone" | "connections";          // "Post to Anyone / Connections only"
  commentsSetting: "anyone" | "connections" | "off"; // "Comment settings"
  canComment: boolean;      // may I comment, by commentsSetting ("off" closes comments for everyone)
  followingAuthor: boolean; // "+ Follow" / "✓ Following" on the post
};
type Reaction = "like" | "celebrate" | "support" | "love" | "insightful" | "funny";
type Comment = {
  id: number; postId: number; text: string; createdAt: string; author: UserCard; mine: boolean;
  parentId: number | null; // a reply: the top comment it belongs to (replies to replies are flattened to it)
  likesCount: number; likedByMe: boolean;
};
// imageUrl is "" when the post has no image, an http(s) link, or a picture from the computer as data:image/...;base64 (up to ~2 MB; JSON body limit 5 MB). The feed shows only commentsCount; comments load when "N comments" is clicked.
```

| Method | Path | Body | Answer |
|---|---|---|---|
| GET | /posts?offset=0&limit=10 | | `{ posts: Post[], hasMore }`, newest first, `limit` posts (default 10, at most 50) after the first `offset`. The feed loads the next page while you scroll. Posts for "Connections only" are left out unless I'm the author or connected to them, and so are reposts of them |
| POST | /posts | `{ text?, imageUrl?, visibility?, commentsSetting?, kind? }` (defaults "anyone") | `201 Post`; 400 "Write some text or add an image" (one of them, or a `kind`, is required; text up to 3000 characters) |
| | | `kind: "event"` + `eventTitle, eventStartsAt` (ISO), `eventPlace?` ("Online") | |
| | | `kind: "job"` + `jobTitle, jobCompany, jobLocation, jobType?, jobEmployment?, jobLevel?, jobDescription?` | also adds the job to /jobs |
| | | `kind: "poll"` + `pollQuestion, pollOption1…pollOption4` (2–4), `pollDays` (1, 3, 7, 14) | |
| | | `kind: "document"` + `documentUrl` (data:application/pdf, ~2 MB), `documentName` | |
| POST | /posts/:id/vote | `{ optionId }` | `Post` with the new numbers; voting again moves the vote; 400 "This poll has ended" |
| PUT | /posts/:id | `{ text?, imageUrl?, visibility?, commentsSetting? }` | `Post` (same rules as POST; `updatedAt` changes, the web shows "• Edited"); 403 "Not your post"; 404 |
| DELETE | /posts/:id | | `{ ok: true }`, also deletes its comments, likes and notifications (ON DELETE CASCADE); 403; 404 |
| POST | /posts/:id/like | `{ type? }` (a `Reaction`, default "like") | `{ liked, reaction, likesCount }`. No reaction yet → adds it and notifies the author (not on my own post); the same type again → takes it back and deletes that notification; another type → switches to it (no new notification); 400 "Unknown reaction" |
| POST | /posts/:id/repost | `{ text? }` | `201 Post` with `repostOf`; 403 "Only public posts can be reposted" (`Post.canRepost` says it beforehand). No text = plain "X reposted this"; reposting a repost points at the original. A quick repost happens once: again → `200` with the same repost |
| DELETE | /posts/:id/repost | | `{ reposted: false }`: "Undo repost", deletes my quick repost |
| GET | /posts/:id/comments | | `Comment[]` oldest first |
| POST | /posts/:id/comments | `{ text, parentId? }` | `201 Comment`; 400 if empty or over 1250 characters; 403 when the post's comment settings don't let me; notifies the author (not on my own post) |
| POST | /posts/:id/comments/:commentId/like | | `{ liked, likesCount }`: likes the comment, or takes the like back |
| DELETE | /posts/:id/comments/:commentId | | `{ ok: true }`; 403 "Not your comment" (only the comment's author); 404 |

### Connections (D1, 21-network)

```ts
type Connection = { id: number; status: "pending" | "accepted"; createdAt: string; user: UserCard }; // user = the other person
```

| Method | Path | Answer |
|---|---|---|
| GET | /connections | `Connection[]` accepted |
| GET | /connections/requests | `Connection[]` pending where I'm the receiver |
| GET | /connections/sent | `Connection[]` pending that I sent ("Invites sent", Withdraw) |
| POST | /connections/:userId | `201 Connection`; 400 to yourself or if a row exists; 404 user; notifies `request` |
| PUT | /connections/:id/accept | `Connection`; 403 if I'm not the receiver; notifies the sender `accepted` |
| PUT | /connections/:id/decline | `Connection` with status declined; 403 |
| DELETE | /connections/:id | `{ ok: true }`; 403 if I'm not in it. Also takes back my pending request |

A request stays `pending` until the other person accepts it: a connection needs both sides.

### Follows (D2, with the feed)

One way, no approval (unlike a connection).

| Method | Path | Answer |
|---|---|---|
| GET | /follows | `{ following: UserCard[], followers: UserCard[] }` newest first |
| POST | /follows/:userId | `{ following }`: follows them, or unfollows if I already do; 400 yourself; 404 user |

### Jobs (D1, 23-jobs)

```ts
type Job = { id: number; title: string; company: string; location: string; type: "remote" | "office" | "hybrid";
  employmentType: "full-time" | "part-time" | "contract" | "internship"; level: "internship" | "entry" | "associate" | "mid-senior";
  description: string; requirements: string[]; createdAt: string;
  applied: boolean; saved: boolean; viewed: boolean; applicantsCount: number }; // "16 people clicked apply"
// The search and its filters (q, type, level, employment, posted, company, few, tracker) are applied on the web page (features/jobs/filters.ts)
```

| Method | Path | Body | Answer |
|---|---|---|---|
| GET | /jobs | | `Job[]` newest first (without `description` is fine) |
| GET | /jobs/:id | | `Job`; 404. Opening it marks the job "Viewed" for me |
| POST | /jobs/:id/save | | `{ saved }`: saves the job, or takes it back ("Save" / "Saved", the Job tracker) |
| GET | /jobs/:id/application | | my application `{ fullName, email, phone, coverLetter, resumeName, createdAt }`; 404 when I haven't applied |
| POST | /jobs/:id/apply | `{ fullName, email, phone, coverLetter, resumeUrl, resumeName }` (resumeUrl = data URL of a pdf/doc/docx, ~2 MB at most) | `201 { ok: true }`; 400 with `errors` per field, or "You already applied" |

### Messages (D2, 11-messaging)

```ts
type Conversation = { user: UserCard; lastMessage: { text: string; createdAt: string; mine: boolean }; unread: number;
  starred: boolean; connected: boolean }; // for the Starred, Connections and InMail filters
type Message = { id: number; text: string; imageUrl: string; fileUrl: string; fileName: string; createdAt: string; mine: boolean; read: boolean }; // "" = no photo / no file
```

| Method | Path | Body | Answer |
|---|---|---|---|
| GET | /conversations | | `Conversation[]` newest last message first |
| GET | /conversations/:userId/messages?after=0 | | `{ messages: Message[], canSend: boolean, starred: boolean }` oldest first; with `after` = a message id, only the newer messages (the chat's 4-second poll); marks theirs as read. History stays readable after the connection is removed; `canSend` is false then |
| GET | /conversations/unread | | `{ unread: number }` all unread messages to me, for the badge on the Messaging icon (bonus, not built yet) |
| POST | /conversations/:userId/messages | `{ text?, imageUrl?, fileUrl?, fileName? }` (one is needed; imageUrl = data:image, fileUrl = any data URL, each up to ~2 MB) | `201 Message`; 403 "You can only message your connections" |
| POST | /conversations/:userId/star | | `{ starred }`: stars the chat, or takes the star off |

### Notifications (D2, 12-notifications)

```ts
type Notification = { id: number; type: "like" | "comment" | "request" | "accepted"; read: boolean; createdAt: string;
  from: UserCard; postId?: number;
  post?: { text: string; likesCount: number; commentsCount: number } }; // like and comment only: the first 120 characters
```

| Method | Path | Answer |
|---|---|---|
| GET | /notifications | `{ items: Notification[], unread: number }` newest first |
| GET | /notifications/unread | `{ unread: number }` only the number, for the header badge (polled every 10 s) |
| PUT | /notifications/read-all | `{ unread: 0 }` |
| DELETE | /notifications/:id | `{ unread }` after deleting one of mine; 404 "Notification not found" |
