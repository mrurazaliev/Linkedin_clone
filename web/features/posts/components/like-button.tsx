"use client";

import { useRef, useState } from "react";
import type { Reaction } from "@/shared/api/types";
import { cn } from "@/shared/lib/utils";
import { LikeIcon } from "@/shared/ui/icons";
import { ReactionIcon, ReactionPicker, reactionInfo } from "./reactions";

type Props = { reaction: Reaction | null; count: number; onReact: (type: Reaction) => void };

// "👍 92": a click likes (or takes my reaction back); holding the mouse over it opens the six reactions, like LinkedIn
export function LikeButton({ reaction, count, onReact }: Props) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // a short wait, so moving the mouse across the button doesn't flash the popup
  function hover(show: boolean) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(show), show ? 500 : 300);
  }

  function pick(type: Reaction) {
    clearTimeout(timer.current);
    setOpen(false);
    onReact(type);
  }

  const info = reaction ? reactionInfo(reaction) : null;
  return (
    <div className="relative" onMouseEnter={() => hover(true)} onMouseLeave={() => hover(false)}>
      {open && <ReactionPicker onPick={pick} />}
      <button
        type="button"
        // my reaction again takes it back; nothing yet = a like
        onClick={() => pick(reaction ?? "like")}
        aria-pressed={Boolean(reaction)}
        aria-label={info ? `${info.label}, click to take it back` : "Like"}
        className={cn("flex h-10 items-center gap-1.5 rounded px-2 font-semibold text-muted-foreground hover:bg-black/8", info?.text)}
      >
        {reaction ? <ReactionIcon type={reaction} className="size-5 text-[22px]" /> : <LikeIcon className="size-5" />}
        {count > 0 && <span>{count}</span>}
      </button>
    </div>
  );
}
