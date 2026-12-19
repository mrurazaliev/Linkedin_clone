"use client";

import { useState, useTransition } from "react";
import type { Post, UserCard } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { PencilIcon, RepostIcon } from "@/shared/ui/icons";
import { Modal } from "@/shared/ui/modal";
import { repostPost, undoRepost } from "../actions";
import { useT } from "@/shared/lib/i18n-client";

// LinkedIn's Repost button: a menu with "Repost with your thoughts" (a window with a text box) and "Repost" (at once)
export function RepostMenu({ post, me, className }: { post: Post; me: UserCard; className: string }) {
  const t = useT();
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function repost(text: string) {
    startTransition(async () => {
      const message = await repostPost(post.id, text);
      if (message) setError(message);
      else setWriting(false);
    });
  }

  function undo() {
    startTransition(async () => {
      await undoRepost(post.id);
    });
  }

  return (
    <>
      <DropdownMenu>
        {/* a "Connections only" post can't be reposted: the button stays, greyed out, and says why */}
        <DropdownMenuTrigger aria-label={t("Repost")} className={className} disabled={pending || !post.canRepost}
          title={post.canRepost ? undefined : t("Only public posts can be reposted")}>
          <RepostIcon className="size-5" />
          {post.repostsCount > 0 && <span>{post.repostsCount}</span>}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-80 rounded-lg p-0 py-1">
          <DropdownMenuItem onSelect={() => setWriting(true)} className="items-start gap-3 rounded-none px-4 py-3">
            <PencilIcon className="mt-0.5 size-6" />
            <span>
              <span className="block font-semibold">{t("Repost with your thoughts")}</span>
              <span className="block text-xs text-muted-foreground">{t("Create a new post with this post attached")}</span>
            </span>
          </DropdownMenuItem>
          {post.repostedByMe ? (
            <DropdownMenuItem onSelect={undo} className="items-start gap-3 rounded-none px-4 py-3">
              <RepostIcon className="mt-0.5 size-6" />
              <span>
                <span className="block font-semibold">{t("Undo repost")}</span>
                <span className="block text-xs text-muted-foreground">{t("Remove your repost from feeds")}</span>
              </span>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => repost("")} className="items-start gap-3 rounded-none px-4 py-3">
              <RepostIcon className="mt-0.5 size-6" />
              <span>
                <span className="block font-semibold">{t("Repost")}</span>
                <span className="block text-xs text-muted-foreground">{t("Instantly bring this post to others’ feeds")}</span>
              </span>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {error && !writing && <span className="text-xs font-semibold text-danger" role="alert">{error}</span>}
      {writing && <ThoughtsModal post={post} me={me} pending={pending} error={error} onRepost={repost} onClose={() => setWriting(false)} />}
    </>
  );
}

function ThoughtsModal({ post, me, pending, error, onRepost, onClose }: {
  post: Post; me: UserCard; pending: boolean; error: string; onRepost: (text: string) => void; onClose: () => void;
}) {
  const t = useT();
  const [text, setText] = useState("");
  const original = post.repostOf ?? post;
  return (
    <Modal title={t("Repost with your thoughts")} onClose={onClose}>
      <div className="flex items-center gap-2">
        <Avatar user={me} />
        <span className="font-semibold">{fullName(me)}</span>
      </div>
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Start writing or use @ to mention people"
        aria-label="Your thoughts"
        maxLength={3000}
        autoFocus
        className="mt-3 min-h-28 w-full resize-none text-lg outline-none placeholder:text-muted-foreground"
      />
      <div className="rounded-lg p-3 ring-1 ring-border">
        <p className="font-semibold">{fullName(original.author)}</p>
        <p className="line-clamp-3 text-muted-foreground">{original.text}</p>
      </div>
      {error && <p className="mt-2 text-sm font-semibold text-danger" role="alert">{error}</p>}
      <div className="mt-4 flex justify-end">
        <Button size="md" onClick={() => onRepost(text)} disabled={pending}>{pending ? "Posting…" : "Post"}</Button>
      </div>
    </Modal>
  );
}
