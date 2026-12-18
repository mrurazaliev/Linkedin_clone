"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Comment } from "@/shared/api/types";
import { fullName, timeAgo } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { TrashIcon } from "@/shared/ui/icons";
import { Skeleton } from "@/shared/ui/skeleton";
import { deleteComment, loadComments } from "../actions";
import { CommentForm } from "./comment-form";

// opens under a card: the form, then the comments oldest first.
// commentsCount comes from the page: when it changes (a comment added or deleted), load the list again
export function CommentList({ postId, commentsCount }: { postId: number; commentsCount: number }) {
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [error, setError] = useState("");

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
    setComments((list) => list?.filter((c) => c.id !== commentId) ?? null);
    await deleteComment(postId, commentId);
  }

  return (
    <div className="space-y-3 px-4 pb-4">
      <CommentForm postId={postId} />

      {error && (
        <p className="text-sm text-danger">
          {error} <button type="button" onClick={refresh} className="font-semibold underline">Retry</button>
        </p>
      )}
      {!comments && !error && <Skeleton className="h-16 w-full" />}
      {comments?.length === 0 && <p className="text-sm text-muted-foreground">No comments yet. Be the first.</p>}

      {comments?.map((comment) => (
        <div key={comment.id} className="flex gap-2">
          <Link href={`/profile/${comment.author.id}`} className="shrink-0"><Avatar user={comment.author} className="size-8 text-xs" /></Link>
          <div className="min-w-0 flex-1 rounded-lg rounded-tl-none bg-muted px-3 py-2">
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <Link href={`/profile/${comment.author.id}`} className="text-sm font-semibold hover:text-primary hover:underline">
                  {fullName(comment.author)}
                </Link>
                <p className="truncate text-xs text-muted-foreground">{comment.author.headline}</p>
              </div>
              <time dateTime={comment.createdAt} title={new Date(comment.createdAt).toLocaleString("en-GB")} className="shrink-0 text-xs text-muted-foreground">
                {timeAgo(comment.createdAt)}
              </time>
              {comment.mine && (
                <button type="button" onClick={() => onDelete(comment.id)} aria-label="Delete comment" className="-m-1 rounded-full p-1 text-muted-foreground hover:bg-black/5 hover:text-danger">
                  <TrashIcon className="size-4" />
                </button>
              )}
            </div>
            <p className="mt-1 break-words whitespace-pre-line">{comment.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
