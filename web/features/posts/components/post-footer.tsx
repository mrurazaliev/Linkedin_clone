"use client";

import { useOptimistic, useState, useTransition } from "react";
import type { Post, Reaction, UserCard } from "@/shared/api/types";
import { CommentIcon } from "@/shared/ui/icons";
import { RepostMenu } from "./repost-menu";
import { SendButton } from "./send-dialog";
import { reactPost } from "../actions";
import { LikeButton } from "./like-button";
import { ReactionIcon } from "./reactions";
import { CommentList } from "./comment-list";
import { useT } from "@/shared/lib/i18n-client";

type Likes = { reaction: Reaction | null; count: number; top: Reaction[] };

// what a click does to the numbers, before the API answers: same reaction = take back, other = switch, none = add
function nextLikes(now: Likes, type: Reaction): Likes {
  if (now.reaction === type) return { reaction: null, count: now.count - 1, top: now.top };
  const top = now.top.includes(type) ? now.top : [type, ...now.top].slice(0, 3);
  return { reaction: type, count: now.reaction ? now.count : now.count + 1, top };
}

// bottom of a card, LinkedIn 2026 style: like, comment, repost and send icons with counts on the left, the reaction icons on the right,
// and the comments under it once opened
export function PostFooter({ post, me }: { post: Post; me: UserCard }) {
  const t = useT();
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
        <button type="button" onClick={() => setCommentsOpen(!commentsOpen)} className={action} aria-label={t("Comment")}>
          <CommentIcon className="size-5" />
          {post.commentsCount > 0 && <span>{post.commentsCount}</span>}
        </button>
        <RepostMenu post={post} me={me} className={action} />
        <SendButton postId={post.id} className={action} />

        {likes.count > 0 && (
          <span className="ml-auto flex pr-2" title={`${likes.count} reactions`}>
            {likes.top.map((type, i) => (
              <ReactionIcon key={type} type={type} className={i > 0 ? "-ml-1 ring-2 ring-card" : "ring-2 ring-card"} />
            ))}
          </span>
        )}
      </div>

      {commentsOpen && (
        <CommentList postId={post.id} commentsCount={post.commentsCount} me={me} canComment={post.canComment} commentsSetting={post.commentsSetting} />
      )}
    </>
  );
}
