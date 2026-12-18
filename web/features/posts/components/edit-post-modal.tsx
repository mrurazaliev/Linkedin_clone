"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import type { FormState, Post } from "@/shared/api/types";
import { Button } from "@/shared/ui/button";
import { PencilIcon, TrashIcon } from "@/shared/ui/icons";
import { Modal } from "@/shared/ui/modal";
import { deletePost, updatePost } from "../actions";
import { PostForm } from "./post-form";

// the "•••" menu on my own posts: Edit post / Delete post
export function PostMenu({ post }: { post: Post }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState<"edit" | "delete" | null>(null);
  const menu = useRef<HTMLDivElement>(null);

  // a click anywhere else closes the menu
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (event: MouseEvent) => {
      if (!menu.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [menuOpen]);

  function open(which: "edit" | "delete") {
    setMenuOpen(false);
    setModal(which);
  }

  return (
    <div ref={menu} className="relative -mt-1 self-start">
      <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Post options" aria-expanded={menuOpen}
        className="rounded-full px-2 py-1 text-lg leading-none font-bold text-muted-foreground hover:bg-black/5">
        •••
      </button>
      {menuOpen && (
        <div className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-lg bg-card py-1 shadow-lg ring-1 ring-border">
          <button type="button" onClick={() => open("edit")} className="flex w-full items-center gap-2 px-4 py-2 font-semibold text-muted-foreground hover:bg-black/5">
            <PencilIcon className="size-5" /> Edit post
          </button>
          <button type="button" onClick={() => open("delete")} className="flex w-full items-center gap-2 px-4 py-2 font-semibold text-muted-foreground hover:bg-black/5">
            <TrashIcon className="size-5" /> Delete post
          </button>
        </div>
      )}
      {modal === "edit" && <EditPostModal post={post} onClose={() => setModal(null)} />}
      {modal === "delete" && <DeletePostModal postId={post.id} onClose={() => setModal(null)} />}
    </div>
  );
}

function EditPostModal({ post, onClose }: { post: Post; onClose: () => void }) {
  // the action answers null when the API saved it: then the modal can close
  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await updatePost(post.id, prev, formData);
    if (!result) onClose();
    return result;
  }, null);

  return (
    <Modal title="Edit post" onClose={onClose}>
      <PostForm action={formAction} state={state} pending={pending} submitLabel="Save" initial={post} />
    </Modal>
  );
}

// "Delete this post?" before it's gone for good
function DeletePostModal({ postId, onClose }: { postId: number; onClose: () => void }) {
  const [pending, startTransition] = useTransition();

  function onDelete() {
    startTransition(async () => {
      await deletePost(postId);
      onClose();
    });
  }

  return (
    <Modal title="Delete post?" onClose={onClose}>
      <p>Are you sure you want to permanently remove this post from the feed? Its comments and likes go too.</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button variant="danger" onClick={onDelete} disabled={pending}>{pending ? "Deleting…" : "Delete"}</Button>
      </div>
    </Modal>
  );
}
