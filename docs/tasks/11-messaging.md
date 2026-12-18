# 11 Messaging

Owner: **D2 Ibrohim** · Branch: `feature/messaging` · Model: **Sonnet 5.5**; **Opus 5.5 only for step 5** (`chat-window` polling: timing, no duplicates, no flicker, scroll position); list markup Haiku 5.5 · Depends on: 01, 02; reads `connections.json` from 21 (seed already has accepted pairs) · Points: 8

## Goal

On `/messages` you see your conversations on the left and the open chat on the right, send messages to your connections, and new messages from the other person appear within a few seconds without reloading.

## ТЗ points (§3.7)

Слева список диалогов, справа открытый чат · написать можно только своему connection · отправка и история (свои справа, чужие слева) · polling раз в 3–5 секунд.
Bonus later: unread counter.

## Files

- `server/src/routes/conversations.js` (mount `/api/conversations`), uses `areConnected()` from `db.js`
- `web/shared/api/types.ts`: `Conversation`, `Message`
- `web/features/messages/`: `actions.ts` (`sendMessage`, `loadMessages(userId)`, `loadConversations()`), `components/` `conversation-list`, `chat-window`, `message-bubble`, `index.ts`
- `web/app/(main)/messages/page.tsx`: `?with=<userId>` opens that chat (the profile "Message" button links here)

## Endpoints

[api.md → Messages](../api.md#messages-d2-11-messaging)

## Steps

1. `GET /conversations`: group my messages by the other user, last message, unread count. Commit.
2. `GET /conversations/:userId/messages` (marks theirs read, returns `canSend`; history stays readable after a connection is removed) and `POST` with the `areConnected` 403. Commit each.
3. Postman: message a non-connection → 403.
4. **Haiku 5.5:** page layout + `conversation-list` markup: two columns on `md:`, on mobile the list OR the chat (back arrow). Commit.
5. **Opus 5.5:** `chat-window` (client): first messages come from the page (server), then `setInterval` every **4 s** calls the `loadMessages` server action; stop it on unmount and while the tab is hidden (`document.visibilityState`). Commit.
6. Send form: clear the field, add the message right away, scroll to bottom. Commit.
7. Conversation list refreshes on the same tick (or every 5 s). Commit.
8. `?with=<id>` (the profile's "Message" button) opens the existing chat with that person, or an empty one if there are no messages yet. Commit.
9. Bonus: `GET /conversations/unread` and a red number on the Messaging icon, polled every 10 s with the notifications badge. Commit.

## Done when

- Two browsers (normal + private) logged in as two connected seed users: a message from one shows in the other within 3–5 s, mine on the right in blue, theirs on the left in grey.
- Trying to open a chat with a non-connection shows "You can only message your connections" and no form. After a connection is removed, the old messages stay and the input says «Вы больше не в контактах».
- Leaving the page stops the requests (check the server log / Network tab).

## Watch out

- Polling replaces the whole list with the server's list (by id), so a message you just sent is never shown twice.
- Only auto-scroll to the bottom if the user was already at the bottom.
- The browser can't read the httpOnly cookie, so polling must go through a server action, not `fetch` to the API.
