"use client";

import { useActionState, useState } from "react";
import type { FormState, Me } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Card } from "@/shared/ui/card";
import { Modal } from "@/shared/ui/modal";
import { createPost } from "../actions";
import { PostForm } from "./post-form";

// LinkedIn's "Start a post" card: a round fake input that opens the real form in a modal
export function CreatePost({ me }: { me: Me }) {
  const [open, setOpen] = useState(false);

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2">
        <Avatar user={me} />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="h-12 flex-1 rounded-full px-4 text-left font-semibold text-muted-foreground ring-1 ring-black/40 ring-inset hover:bg-black/5"
        >
          Start a post
        </button>
      </div>
      {open && <CreatePostModal me={me} onClose={() => setOpen(false)} />}
    </Card>
  );
}

function CreatePostModal({ me, onClose }: { me: Me; onClose: () => void }) {
  // the action answers null when the API saved it: then the modal can close
  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await createPost(prev, formData);
    if (!result) onClose();
    return result;
  }, null);

  return (
    <Modal title={fullName(me)} onClose={onClose}>
      <PostForm action={formAction} state={state} pending={pending} submitLabel="Post" />
    </Modal>
  );
}
