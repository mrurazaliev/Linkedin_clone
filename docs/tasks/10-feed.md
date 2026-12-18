# 10 Feed / Posts

Owner: **D2 Ibrohim** · Branch: `feature/feed` · Model: **Sonnet 5.5** (biggest grade, 15 points, but every piece is plain CRUD; simple steps marked Haiku 5.5) · Depends on: 01, 02 · Points: 15

## Goal

On `/feed` you write a post (text + image URL), see everyone's posts newest first, like / unlike, read and add comments, and edit or delete only your own posts.

## ТЗ points (§3.3 + feed sidebars from §3.9)

Форма создания поста · карточка: автор (avatar, имя, headline), время, текст, картинка · Like / Unlike, счётчик · Comments: список, добавить · редактировать и удалять только свой пост · новые сверху · left sidebar мини-профиль, right sidebar «People you may know».
Bonus later: repost, bookmark, pagination.

## Files

- `server/src/routes/posts.js` (mount `/api/posts`)
- `web/shared/api/types.ts`: `Post`, `Comment`
- `web/features/posts/`: `actions.ts` (`createPost`, `updatePost`, `deletePost`, `toggleLike`, `addComment`, `deleteComment`, `loadComments`), `components/` `create-post`, `post-card`, `edit-post-modal`, `like-button`, `comment-list`, `comment-form`, `profile-mini`, `people-aside`, `index.ts`
- `web/app/(main)/feed/page.tsx` (+ `loading.tsx` with skeleton cards)

## Endpoints

[api.md → Posts](../api.md#posts-d2-10-feed). Likes are rows in `post_likes` (post_id, user_id, one per pair); comments in `comments`. Deleting a post deletes both (ON DELETE CASCADE).

## Steps

1. **Haiku 5.5:** `GET /posts` with `postView(post, me)` (author, counts, `likedByMe`, `mine`). Commit.
2. `POST /posts`, `PUT /posts/:id`, `DELETE /posts/:id` with the 403 check. Commit each.
3. `POST /posts/:id/like` toggle: `createNotification` on like (not on my own post, not twice), delete that notification on unlike. Commit.
4. Comments GET (**Haiku 5.5**) / POST + notification / DELETE (only the comment's author). Commit.
5. Postman: all of the above, plus editing someone else's post → 403.
6. Web: types + `create-post` + `post-card` (markup: **Haiku 5.5**) + page. Commit.
7. `like-button` (client, `useOptimistic` so the heart reacts at once, server action behind it). Commit.
8. Comments: hidden until "N comments" is clicked, then list + form; a delete button on my own comments. Commit.
9. Edit modal and delete (ask "Delete this post?") on own posts only. Commit.
10. **Haiku 5.5:** sidebars: left `profile-mini` (avatar, name, headline, link), right `people-aside` from `GET /api/users/suggestions` (shows an empty card until 21 is merged). Three columns on `lg:`, one column on mobile. Commit.

## Done when

- New post appears on top without a full reload (`revalidatePath("/feed")`).
- Like count goes up and down; liking your own post doesn't notify you; liking someone's post shows in their `/notifications`.
- Edit / delete buttons only on your posts; calling the API by hand on someone else's post gives 403.
- Deleting a post removes its comments, likes and notifications.
- Time shows as "2h" / "3d" (full date on hover) and "• Edited" after an edit.
- No text and no image → error under the field; text over 3000 or a comment over 1250 characters → error. Broken image URL → card still looks fine.

## Watch out

- Sort by `createdAt` descending on the server, not the client.
- Like toggle: `DELETE ... RETURNING` first, `INSERT` only if nothing was deleted; notification in the same `transaction()`.
- `imageUrl` is optional; use `<img>` (not `next/image`) so any host works without config.
