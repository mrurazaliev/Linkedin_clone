"use client";

import { useState, useTransition } from "react";
import type { FormState, Post } from "@/shared/api/types";
import { Button } from "@/shared/ui/button";
import { DotsIcon, PencilIcon, TrashIcon } from "@/shared/ui/icons";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { Modal } from "@/shared/ui/modal";
import { deletePost, updatePost } from "../actions";
import { Composer } from "./composer";

// the "•••" menu on my own posts (shadcn/ui DropdownMenu): Edit post / Delete post
export function PostMenu({ post }: { post: Post }) {
  const [modal, setModal] = useState<"edit" | "delete" | null>(null);

  return (
    <div className="-mt-1 self-start">
      <DropdownMenu>
        <DropdownMenuTrigger aria-label="Post options" className="rounded-full p-1.5 text-muted-foreground hover:bg-black/8 hover:text-foreground">
          <DotsIcon className="size-6" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 rounded-lg p-0 py-1">
          <DropdownMenuItem onSelect={() => setModal("edit")} className="gap-3 rounded-none px-4 py-2.5 text-sm font-semibold">
            <PencilIcon className="size-5" /> Edit post
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setModal("delete")} className="gap-3 rounded-none px-4 py-2.5 text-sm font-semibold">
            <TrashIcon className="size-5" /> Delete post
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {modal === "edit" && <EditPostModal post={post} onClose={() => setModal(null)} />}
      {modal === "delete" && <DeletePostModal postId={post.id} onClose={() => setModal(null)} />}
    </div>
  );
}

// the same window as a new post, filled with this one; "Save" sends it to the API
function EditPostModal({ post, onClose }: { post: Post; onClose: () => void }) {
  const save = (prev: FormState, formData: FormData) => updatePost(post.id, prev, formData);
  return <Composer me={post.author} save={save} onClose={onClose} initial={post} submitLabel="Save" />;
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
