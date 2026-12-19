"use client";

import { useOptimistic, useState, useTransition } from "react";
import type { Post, Reaction } from "@/shared/api/types";
import { CommentIcon, RepostIcon, SendIcon } from "@/shared/ui/icons";
import { reactPost } from "../actions";
import { LikeButton } from "./like-button";
import { ReactionIcon } from "./reactions";
import { CommentList } from "./comment-list";

type Likes = { reaction: Reaction | null; count: number; top: Reaction[] };

// what a click does to the numbers, before the API answers: same reaction = take back, other = switch, none = add
function nextLikes(now: Likes, type: Reaction): Likes {
  if (now.reaction === type) return { reaction: null, count: now.count - 1, top: now.top };
  const top = now.top.includes(type) ? now.top : [type, ...now.top].slice(0, 3);
  return { reaction: type, count: now.reaction ? now.count : now.count + 1, top };
}

// bottom of a card, LinkedIn 2026 style: like, comment, repost and send icons with counts on the left, the reaction icons on the right,
// and the comments under it once opened
export function PostFooter({ post }: { post: Post }) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  // useOptimistic: the icon and the number change at once; revalidatePath brings the real ones after
  const [likes, react] = useOptimistic<Likes, Reaction>(
    { reaction: post.myReaction, count: post.likesCount, top: post.topReactions },
    nextLikes,
  );
  const [, startTransition] = useTransition();

  function onReact(type: Reaction) {
    startTransition(async () => {
      react(type);
      await reactPost(post.id, type);
    });
  }

  const action = "flex h-10 items-center gap-1.5 rounded px-2 font-semibold text-muted-foreground hover:bg-black/8";
  return (
    <>
      <div className="mt-1 flex items-center gap-1 px-2 py-1">
        <LikeButton reaction={likes.reaction} count={likes.count} onReact={onReact} />
        <button type="button" onClick={() => setCommentsOpen(!commentsOpen)} className={action} aria-label="Comment">
          <CommentIcon className="size-5" />
          {post.commentsCount > 0 && <span>{post.commentsCount}</span>}
        </button>
        {/* not in the ТЗ yet: shown so the row looks like LinkedIn's */}
        <button type="button" disabled title="Repost: coming soon" aria-label="Repost" className={`${action} disabled:opacity-100`}>
          <RepostIcon className="size-5" />
        </button>
        <button type="button" disabled title="Send: coming soon" aria-label="Send" className={`${action} disabled:opacity-100`}>
          <SendIcon className="size-5" />
        </button>

        {likes.count > 0 && (
          <span className="ml-auto flex pr-2" title={`${likes.count} reactions`}>
            {likes.top.map((type, i) => (
              <ReactionIcon key={type} type={type} className={i > 0 ? "-ml-1 ring-2 ring-card" : "ring-2 ring-card"} />
            ))}
          </span>
        )}
      </div>

      {commentsOpen && <CommentList postId={post.id} commentsCount={post.commentsCount} />}
    </>
  );
}
