"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Conversation } from "@/shared/api/types";
import { fullName, timeAgo } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Avatar } from "@/shared/ui/avatar";
import { ComposeIcon, DotsIcon, SearchIcon } from "@/shared/ui/icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";
import { TooltipButton } from "@/shared/ui/tooltip-button";
import { loadConversations } from "../actions";

type Props = {
  initial: Conversation[]; // loaded by the page on the server
  activeId?: number; // the open chat
};

// left column like LinkedIn's: "Messaging" with "…" and compose, "Search messages", the Focused / Unread pills,
// then one row per person, newest last message first. Refreshes every 5 seconds
export function ConversationList({ initial, activeId }: Props) {
  const [list, setList] = useState(initial);
  const [search, setSearch] = useState("");
  const [onlyUnread, setOnlyUnread] = useState(false);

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

  // search by name, and "Unread" keeps only chats with new messages; both only filter what is already loaded
  const query = search.trim().toLowerCase();
  const shown = list.filter(({ user, unread }) =>
    fullName(user).toLowerCase().includes(query) && (!onlyUnread || (unread > 0 && user.id !== activeId)));

  const pill = "rounded-full px-3 py-0.5 font-semibold ring-1 ring-black/60 ring-inset hover:bg-black/5";
  const active = "bg-[#01754f] text-white ring-[#01754f] hover:bg-[#004d33]";
  return (
    <>
      <div className="sticky top-0 z-10 bg-card">
        <div className="flex items-center gap-1 border-b px-4 py-2">
          <h1 className="flex-1 text-base font-semibold">Messaging</h1>
          <TooltipButton label="More options (coming soon)" className="p-2 text-muted-foreground"><DotsIcon className="size-5" /></TooltipButton>
          {/* a new message starts from a connection's card or profile */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Link href="/network" aria-label="Compose a new message" className="rounded-full p-2 text-muted-foreground hover:bg-black/8">
                <ComposeIcon className="size-5" />
              </Link>
            </TooltipTrigger>
            <TooltipContent>Compose a new message</TooltipContent>
          </Tooltip>
        </div>
        <div className="space-y-2 border-b px-3 py-2">
          <label className="flex h-[34px] items-center gap-2 rounded bg-input px-3 text-muted-foreground">
            <SearchIcon className="size-4 shrink-0" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search messages"
              aria-label="Search messages" className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground" />
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={() => setOnlyUnread(false)} aria-pressed={!onlyUnread} className={cn(pill, !onlyUnread && active)}>Focused</button>
            <button type="button" onClick={() => setOnlyUnread(true)} aria-pressed={onlyUnread} className={cn(pill, onlyUnread && active)}>Unread</button>
          </div>
        </div>
      </div>

      {!list.length && <p className="p-4 text-muted-foreground">No messages yet. Open a connection&apos;s profile and press Message.</p>}
      {list.length > 0 && !shown.length && <p className="p-4 text-muted-foreground">No conversations match.</p>}

      <ul>
        {shown.map(({ user, lastMessage, unread }) => {
          // the open chat marks messages read, so it never shows as new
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
                    {/* LinkedIn marks a chat with new messages by a blue dot, the number is for screen readers */}
                    {count > 0 && <span className="ml-auto size-2.5 shrink-0 rounded-full bg-primary" aria-label={`${count} unread`} />}
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
