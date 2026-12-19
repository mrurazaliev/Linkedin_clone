"use client";

import { useActionState, useState } from "react";
import type { UserCard } from "@/shared/api/types";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { addComment } from "../actions";

type Props = {
  postId: number;
  me: UserCard;
  parentId?: number; // a reply: the comment it answers
  start?: string; // "@Aziz Karimov " in a reply
  onSent?: () => void;
};

// my photo + a round "Add a comment…" box; the blue "Comment" (or "Reply") appears once there is text, like LinkedIn.
// After it's saved the page sends a new commentsCount and the list reloads
export function CommentForm({ postId, me, parentId, start = "", onSent }: Props) {
  const [text, setText] = useState(start);
  const [state, formAction, pending] = useActionState(async (prev: Parameters<typeof addComment>[1], formData: FormData) => {
    const result = await addComment(postId, prev, formData);
    if (!result) {
      setText("");
      onSent?.();
    }
    return result;
  }, null);
  const error = state?.errors?.text ?? state?.message;

  return (
    <form action={formAction} className="space-y-1" noValidate>
      {parentId && <input type="hidden" name="parentId" value={parentId} />}
      <div className="flex items-start gap-2">
        <Avatar user={me} className={parentId ? "size-8 text-xs" : "size-10 text-sm"} />
        <div className="min-w-0 flex-1 rounded-3xl ring-1 ring-black/40 ring-inset focus-within:ring-2 focus-within:ring-black/60">
          <textarea
            name="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={parentId ? "Add a reply…" : "Add a comment…"}
            aria-label={parentId ? "Add a reply" : "Add a comment"}
            aria-invalid={Boolean(error)}
            maxLength={1250}
            rows={1}
            autoFocus={Boolean(parentId)}
            // a reply starts with the person's name: put the cursor after it, not before
            onFocus={(event) => event.target.setSelectionRange(text.length, text.length)}
            className="block max-h-40 min-h-10 w-full resize-none bg-transparent px-4 py-2.5 outline-none [field-sizing:content] placeholder:text-muted-foreground"
          />
        </div>
      </div>
      {text.trim() && (
        <div className="flex justify-start pl-12">
          <Button type="submit" disabled={pending}>{pending ? "Posting…" : parentId ? "Reply" : "Comment"}</Button>
        </div>
      )}
      {error && <p className="pl-12 text-sm font-semibold text-danger" role="alert">{error}</p>}
    </form>
  );
}
