"use client";

import { useState } from "react";
import type { Me } from "@/shared/api/types";
import { Avatar } from "@/shared/ui/avatar";
import { Card } from "@/shared/ui/card";
import { ArticleIcon, ImageIcon, VideoIcon } from "@/shared/ui/icons";
import { createPost } from "../actions";
import { Composer } from "./composer";

// LinkedIn's "Start a post" card: a round fake input that opens the post window,
// and Video · Photo · Write article under it
export function CreatePost({ me }: { me: Me }) {
  // null = closed; "media" opens the window on its picture screen
  const [open, setOpen] = useState<"post" | "media" | null>(null);

  const tool = "flex h-12 flex-1 items-center justify-center gap-2 rounded px-2 font-semibold text-muted-foreground hover:bg-black/8";
  return (
    <Card className="px-4 pt-3 pb-1">
      <div className="flex items-center gap-2">
        <Avatar user={me} />
        <button
          type="button"
          onClick={() => setOpen("post")}
          className="h-12 flex-1 rounded-full px-4 text-left font-semibold text-muted-foreground ring-1 ring-black/40 ring-inset hover:bg-black/5"
        >
          Start a post
        </button>
      </div>
      <div className="mt-1 flex">
        <button type="button" onClick={() => setOpen("media")} className={tool}><VideoIcon className="size-6 text-[#5f9b41]" /> Video</button>
        <button type="button" onClick={() => setOpen("media")} className={tool}><ImageIcon className="size-6 text-[#378fe9]" /> Photo</button>
        <button type="button" onClick={() => setOpen("post")} className={tool}><ArticleIcon className="size-6 text-[#e06847]" /><span className="sm:hidden">Article</span><span className="hidden sm:inline">Write article</span></button>
      </div>
      {open && <Composer me={me} save={createPost} startWith={open} onClose={() => setOpen(null)} />}
    </Card>
  );
}
