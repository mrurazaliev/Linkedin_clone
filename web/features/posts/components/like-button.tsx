"use client";

import { useState } from "react";
import type { Reaction } from "@/shared/api/types";
import { cn } from "@/shared/lib/utils";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/shared/ui/hover-card";
import { LikeIcon } from "@/shared/ui/icons";
import { ReactionIcon, ReactionPicker, reactionInfo } from "./reactions";

type Props = { reaction: Reaction | null; count: number; onReact: (type: Reaction) => void };

// thumb + "92": a click likes (or takes my reaction back); keeping the mouse on it opens the six reactions.
// The popup is shadcn/ui's HoverCard: it waits half a second before opening, so passing the mouse over doesn't flash it
export function LikeButton({ reaction, count, onReact }: Props) {
  const [open, setOpen] = useState(false);

  function pick(type: Reaction) {
    setOpen(false);
    onReact(type);
  }

  const info = reaction ? reactionInfo(reaction) : null;
  return (
    <HoverCard open={open} onOpenChange={setOpen} openDelay={500} closeDelay={300}>
      <HoverCardTrigger asChild>
        <button
          type="button"
          // my reaction again takes it back; nothing yet = a like
          onClick={() => pick(reaction ?? "like")}
          aria-pressed={Boolean(reaction)}
          aria-label={info ? `${info.label}, click to take it back` : "Like"}
          className={cn("flex h-10 items-center gap-1.5 rounded px-2 font-semibold text-muted-foreground hover:bg-black/8", info?.text)}
        >
          {reaction ? <ReactionIcon type={reaction} size={22} /> : <LikeIcon className="size-5" />}
          {count > 0 && <span>{count}</span>}
        </button>
      </HoverCardTrigger>
      <HoverCardContent side="top" align="start" className="w-auto rounded-full border-none p-1.5 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]">
        <ReactionPicker onPick={pick} />
      </HoverCardContent>
    </HoverCard>
  );
}
