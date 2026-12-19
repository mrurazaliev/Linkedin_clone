"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Comment, UserCard } from "@/shared/api/types";
import { fullName, timeAgo } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Avatar } from "@/shared/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { CaretDownIcon, CommentIcon, CopyIcon, DotsIcon, LikeIcon, TrashIcon } from "@/shared/ui/icons";
import { Skeleton } from "@/shared/ui/skeleton";
import { deleteComment, likeComment, loadComments } from "../actions";
import { CommentForm } from "./comment-form";
import { ReactionIcon } from "./reactions";
import { useT } from "@/shared/lib/i18n-client";

type Sort = "relevant" | "recent";

type Props = {
  postId: number;
  commentsCount: number; // when it changes (a comment added or deleted), the list loads again
  me: UserCard;
  canComment: boolean;
  commentsSetting: "anyone" | "connections" | "off";
};

// "Most relevant": most liked first, then oldest. "Most recent": newest first
function sorted(list: Comment[], sort: Sort) {
  const copy = [...list];
  if (sort === "recent") return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return copy.sort((a, b) => b.likesCount - a.likesCount || a.createdAt.localeCompare(b.createdAt));
}

// opens under a card: my comment box, "Most relevant ▾", then the comments with their replies under them
export function CommentList({ postId, commentsCount, me, canComment, commentsSetting }: Props) {
  const t = useT();
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [error, setError] = useState("");
  const [sort, setSort] = useState<Sort>("relevant");
  const [replyTo, setReplyTo] = useState<Comment | null>(null);

  const refresh = useCallback(async () => {
    try {
      setComments(await loadComments(postId));
      setError("");
    } catch {
      setError("Couldn't load comments. Try again.");
    }
  }, [postId]);

  useEffect(() => {
    refresh();
  }, [refresh, commentsCount]);

  async function onDelete(commentId: number) {
    // its replies go too (ON DELETE CASCADE on the server)
    setComments((list) => list?.filter((c) => c.id !== commentId && c.parentId !== commentId) ?? null);
    await deleteComment(postId, commentId);
  }

  // the number moves at once; the server's answer then puts in the real one
  async function onLike(comment: Comment) {
    const flip = (c: Comment) =>
      c.id === comment.id ? { ...c, likedByMe: !c.likedByMe, likesCount: c.likesCount + (c.likedByMe ? -1 : 1) } : c;
    setComments((list) => list?.map(flip) ?? null);
    const result = await likeComment(postId, comment.id);
    setComments((list) => list?.map((c) => (c.id === comment.id ? { ...c, likedByMe: result.liked, likesCount: result.likesCount } : c)) ?? null);
  }

  const top = sorted(comments?.filter((c) => !c.parentId) ?? [], sort);
  const repliesOf = (id: number) => (comments ?? []).filter((c) => c.parentId === id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  return (
    <div className="space-y-3 px-4 pb-4">
      {canComment ? (
        <CommentForm postId={postId} me={me} />
      ) : (
        <p className="rounded-lg bg-muted px-4 py-3 text-muted-foreground">
          {commentsSetting === "off" ? "The author has turned off comments on this post." : "Only the author’s connections can comment on this post."}
        </p>
      )}

      {error && (
        <p className="text-sm text-danger">
          {error} <button type="button" onClick={refresh} className="font-semibold underline">Retry</button>
        </p>
      )}
      {!comments && !error && <Skeleton className="h-16 w-full" />}

      {top.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-1 rounded px-1 font-semibold text-muted-foreground hover:bg-black/8">
            {sort === "relevant" ? "Most relevant" : "Most recent"} <CaretDownIcon className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64 rounded-lg p-0 py-1">
            <DropdownMenuItem onSelect={() => setSort("relevant")} className="flex-col items-start gap-0 rounded-none px-4 py-2">
              <span className="font-semibold">{t("Most relevant")}</span>
              <span className="text-xs text-muted-foreground">See the most liked comments first</span>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setSort("recent")} className="flex-col items-start gap-0 rounded-none px-4 py-2">
              <span className="font-semibold">{t("Most recent")}</span>
              <span className="text-xs text-muted-foreground">See all comments, the newest first</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {top.map((comment) => (
        <div key={comment.id}>
          <CommentItem comment={comment} onLike={onLike} onDelete={onDelete} onReply={canComment ? setReplyTo : undefined} />
          {(repliesOf(comment.id).length > 0 || replyTo?.id === comment.id || replyTo?.parentId === comment.id) && (
            // replies sit under the comment, after a thin line, like LinkedIn
            <div className="mt-2 ml-5 space-y-3 border-l-2 border-black/10 pl-6">
              {repliesOf(comment.id).map((reply) => (
                <CommentItem key={reply.id} comment={reply} small onLike={onLike} onDelete={onDelete} onReply={canComment ? setReplyTo : undefined} />
              ))}
              {replyTo && (replyTo.id === comment.id || replyTo.parentId === comment.id) && (
                <CommentForm
                  key={replyTo.id}
                  postId={postId}
                  me={me}
                  parentId={comment.id}
                  start={replyTo.mine ? "" : `${fullName(replyTo.author)} `}
                  onSent={() => setReplyTo(null)}
                />
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

type ItemProps = {
  comment: Comment;
  small?: boolean; // a reply: smaller photo
  onLike: (comment: Comment) => void;
  onDelete: (id: number) => void;
  onReply?: (comment: Comment) => void; // missing when I may not comment
};

// one comment: photo, name, "19h · headline", "…" menu, the text, then 👍 count and reply, and the like icon on the right
function CommentItem({ comment, small, onLike, onDelete, onReply }: ItemProps) {
  const t = useT();
  return (
    <div className="flex gap-2">
      <Link href={`/profile/${comment.author.id}`} className="shrink-0">
        <Avatar user={comment.author} className={small ? "size-8 text-xs" : "size-10 text-sm"} />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1 leading-tight">
            <Link href={`/profile/${comment.author.id}`} className="font-semibold hover:text-primary hover:underline">{fullName(comment.author)}</Link>
            <p className="truncate text-xs text-muted-foreground">
              <time dateTime={comment.createdAt} title={new Date(comment.createdAt).toLocaleString("en-GB")}>{timeAgo(comment.createdAt)}</time>
              {comment.author.headline && <> · {comment.author.headline}</>}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="Comment options" className="-mt-1 rounded-full p-1 text-muted-foreground hover:bg-black/8 hover:text-foreground">
              <DotsIcon className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-lg p-0 py-1">
              <DropdownMenuItem onSelect={() => navigator.clipboard.writeText(comment.text)} className="gap-3 rounded-none px-4 py-2.5 text-sm font-semibold">
                <CopyIcon className="size-5" /> Copy text
              </DropdownMenuItem>
              {comment.mine && (
                <DropdownMenuItem onSelect={() => onDelete(comment.id)} className="gap-3 rounded-none px-4 py-2.5 text-sm font-semibold">
                  <TrashIcon className="size-5" /> Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <p className="mt-1.5 break-words whitespace-pre-line">{comment.text}</p>

        <div className="mt-1 flex items-center gap-1 text-muted-foreground">
          <button
            type="button"
            onClick={() => onLike(comment)}
            aria-pressed={comment.likedByMe}
            aria-label="Like comment"
            className={cn("flex h-8 items-center gap-1 rounded px-1.5 font-semibold hover:bg-black/8", comment.likedByMe && "text-like")}
          >
            {comment.likedByMe ? <ReactionIcon type="like" size={18} /> : <LikeIcon className="size-5" />}
            {comment.likesCount > 0 && <span>{comment.likesCount}</span>}
          </button>
          {onReply && (
            <button type="button" onClick={() => onReply(comment)} aria-label={t("Reply")} className="flex h-8 items-center rounded px-1.5 hover:bg-black/8">
              <CommentIcon className="size-5" />
            </button>
          )}
          {comment.likesCount > 0 && <ReactionIcon type="like" size={16} className="ml-auto" />}
        </div>
      </div>
    </div>
  );
}
