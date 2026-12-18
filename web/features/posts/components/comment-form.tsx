"use client";

import { useActionState } from "react";
import { Button } from "@/shared/ui/button";
import { addComment } from "../actions";

// one line + "Comment". After it's saved the page sends a new commentsCount and the list reloads
export function CommentForm({ postId }: { postId: number }) {
  const [state, formAction, pending] = useActionState(addComment.bind(null, postId), null);
  const error = state?.errors?.text ?? state?.message;

  return (
    <form action={formAction} className="space-y-1" noValidate>
      <div className="flex gap-2">
        <input
          name="text"
          placeholder="Add a comment…"
          aria-label="Add a comment"
          aria-invalid={Boolean(error)}
          maxLength={1250}
          defaultValue={state?.values?.text}
          key={state?.values?.text}
          className="h-10 min-w-0 flex-1 rounded-full px-4 ring-1 ring-black/40 outline-none ring-inset focus:ring-2 focus:ring-primary aria-invalid:ring-danger"
        />
        <Button type="submit" disabled={pending} className="h-10">{pending ? "Posting…" : "Comment"}</Button>
      </div>
      {error && <p className="px-4 text-sm font-semibold text-danger">{error}</p>}
    </form>
  );
}
