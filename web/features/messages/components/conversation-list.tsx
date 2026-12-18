"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Conversation } from "@/shared/api/types";
import { fullName, timeAgo } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Avatar } from "@/shared/ui/avatar";
import { loadConversations } from "../actions";

type Props = {
  initial: Conversation[]; // loaded by the page on the server
  activeId?: number; // the open chat
};

// left column: one row per person, newest last message first. Refreshes every 5 seconds
export function ConversationList({ initial, activeId }: Props) {
  const [list, setList] = useState(initial);

  // the page sends a fresh list after navigation (another chat opened)
  useEffect(() => setList(initial), [initial]);

  useEffect(() => {
    const timer = setInterval(async () => {
      if (document.visibilityState === "hidden") return;
      try {
        setList(await loadConversations());
      } catch {
        // keep the old list; the next tick tries again
      }
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  if (!list.length) {
    return <p className="p-4 text-muted-foreground">No messages yet. Open a connection&apos;s profile and press Message.</p>;
  }

  return (
    <ul>
      {list.map(({ user, lastMessage, unread }) => {
        // the open chat marks messages read, so it never shows a number
        const count = user.id === activeId ? 0 : unread;
        return (
          <li key={user.id}>
            <Link
              href={`/messages?with=${user.id}`}
              className={cn(
                "flex gap-3 border-l-4 border-transparent px-3 py-3 hover:bg-black/5",
                user.id === activeId && "border-l-success bg-primary-soft hover:bg-primary-soft",
              )}
            >
              <Avatar user={user} className="size-14" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className={cn("truncate", count > 0 ? "font-bold" : "font-semibold")}>{fullName(user)}</span>
                  <time dateTime={lastMessage.createdAt} className="ml-auto shrink-0 text-xs text-muted-foreground">{timeAgo(lastMessage.createdAt)}</time>
                </div>
                <div className="flex items-center gap-2">
                  <p className={cn("truncate text-muted-foreground", count > 0 && "font-semibold text-foreground")}>
                    {lastMessage.mine && "You: "}{lastMessage.text}
                  </p>
                  {count > 0 && <span className="ml-auto shrink-0 rounded-full bg-success px-1.5 text-xs font-semibold text-white">{count}</span>}
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
