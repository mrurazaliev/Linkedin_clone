# 12 Notifications

Owner: **D2 Ibrohim** · Branch: `feature/notifications` · Model: **Haiku 5.5** (the polling `unread-badge`: Sonnet 5.5) · Depends on: 01, 02 (and `createNotification` from 00) · Points: 7

## Goal

You see who liked or commented on your posts and who sent or accepted a connection request; the header shows how many are new; one click marks all read.

## ТЗ points (§3.8)

Backend создаёт уведомление при like, комментарии, connection request, принятии запроса · страница /notifications, новые выделены · badge в header · отметить все как прочитанные.

## Files

- `server/src/routes/notifications.js` (mount `/api/notifications`)
- `web/shared/api/types.ts`: `Notification`
- `web/features/notifications/`: `actions.ts` (`readAll`, `unreadCount`), `components/` `notification-item`, `unread-badge`, `index.ts`
- `web/app/(main)/notifications/page.tsx`
- one line in `web/shared/layout/header.tsx`: put `<UnreadBadge />` in the badge slot

## Endpoints

[api.md → Notifications](../api.md#notifications-d2-12-notifications). Creation lives in `notify.js` and is called from posts (10) and connections (21).

## Steps

1. `GET /notifications` with `from: UserCard`, newest first, `unread` count. Commit.
2. `PUT /notifications/read-all`. Commit.
3. Page: list of items, avatar + "**Aziz** liked your post" / "commented on your post" / "wants to connect" / "accepted your invitation", time ago; unread ones with a light blue background. Click → the post (`/feed`) or the profile. Commit.
4. "Mark all as read" button. Commit.
5. **Sonnet 5.5:** `unread-badge` (client): red dot with the number, hidden at 0, refreshes every 10 s through `unreadCount` server action and after `readAll`. Commit.

## Done when

- Like a post as user A → user B's badge shows 1 within 10 s → `/notifications` shows it highlighted → "Mark all as read" → badge gone, highlight gone.
- Connection request and accept (once 21 is merged) show up too.

## Watch out

- Badge shows "9+" above 9 so it never breaks the header on mobile.
