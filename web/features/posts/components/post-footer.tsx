"use client";

import { useOptimistic, useState, useTransition } from "react";
import type { Post } from "@/shared/api/types";
import { CommentIcon, LikeIcon } from "@/shared/ui/icons";
import { toggleLike } from "../actions";
import { LikeButton } from "./like-button";
import { CommentList } from "./comment-list";

// bottom of a card: "👍 12 · 3 comments", the Like and Comment buttons, and the comments once opened
export function PostFooter({ post }: { post: Post }) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  // useOptimistic: the thumb and the number change at once; revalidatePath brings the real ones after
  const [like, flipLike] = useOptimistic(
    { liked: post.likedByMe, count: post.likesCount },
    (now) => ({ liked: !now.liked, count: now.count + (now.liked ? -1 : 1) }),
  );
  const [, startTransition] = useTransition();

  function onLike() {
    startTransition(async () => {
      flipLike(null);
      await toggleLike(post.id);
    });
  }

  return (
    <>
      {(like.count > 0 || post.commentsCount > 0) && (
        <div className="mx-4 flex items-center gap-1 border-b py-2 text-xs text-muted-foreground">
          {like.count > 0 && (
            <span className="flex items-center gap-1">
              <span className="inline-flex size-4 items-center justify-center rounded-full bg-like text-white"><LikeIcon className="size-2.5" /></span>
              {like.count}
            </span>
          )}
          {post.commentsCount > 0 && (
            <button type="button" onClick={() => setCommentsOpen(!commentsOpen)} className="ml-auto hover:text-primary hover:underline">
              {post.commentsCount} {post.commentsCount === 1 ? "comment" : "comments"}
            </button>
          )}
        </div>
      )}

      <div className="flex px-2 py-1">
        <LikeButton liked={like.liked} onClick={onLike} />
        <button
          type="button"
          onClick={() => setCommentsOpen(true)}
          className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded font-semibold text-muted-foreground hover:bg-black/5"
        >
          <CommentIcon className="size-5" /> Comment
        </button>
      </div>

      {commentsOpen && <CommentList postId={post.id} commentsCount={post.commentsCount} />}
    </>
  );
}
