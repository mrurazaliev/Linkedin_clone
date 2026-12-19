"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Conversation } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Avatar } from "@/shared/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { CaretDownIcon, ComposeIcon, SearchIcon, StarSolidIcon } from "@/shared/ui/icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";
import { loadConversations } from "../actions";
import { useT } from "@/shared/lib/i18n-client";
import { TimeAgo } from "@/shared/ui/time-ago";

// the pills under the search, like LinkedIn's. "Other" and InMail are chats with people I'm not connected to;
// Jobs are chats with recruiters (their headline says HR, recruiter or hiring)
type FilterName = "focused" | "other" | "jobs" | "unread" | "connections" | "inmail" | "starred";
const FILTERS: Record<FilterName, { label: string; keep: (chat: Conversation, activeId?: number) => boolean }> = {
  focused: { label: "Focused", keep: () => true },
  other: { label: "Other", keep: (chat) => !chat.connected },
  jobs: { label: "Jobs", keep: (chat) => /\b(hr|recruit\w*|hiring)\b/i.test(chat.user.headline) },
  unread: { label: "Unread", keep: (chat, activeId) => chat.unread > 0 && chat.user.id !== activeId },
  connections: { label: "Connections", keep: (chat) => chat.connected },
  inmail: { label: "InMail", keep: (chat) => !chat.connected },
  starred: { label: "Starred", keep: (chat) => chat.starred },
};

type Props = {
  initial: Conversation[]; // loaded by the page on the server
  activeId?: number; // the open chat
};

// left column like LinkedIn's: "Messaging", "Search messages" and compose in one row, the filter pills,
// then one row per person, newest last message first. Refreshes every 5 seconds
export function ConversationList({ initial, activeId }: Props) {
  const t = useT();
  const [list, setList] = useState(initial);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterName>("focused");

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

  // search by name, then the filter pill; both only filter what is already loaded
  const query = search.trim().toLowerCase();
  const shown = list.filter((chat) => fullName(chat.user).toLowerCase().includes(query) && FILTERS[filter].keep(chat, activeId));

  const pill = "shrink-0 rounded-full px-3 py-1 font-semibold whitespace-nowrap ring-1 ring-black/60 ring-inset hover:bg-black/5";
  const on = "bg-[#01754f] text-white ring-[#01754f] hover:bg-[#004d33]";
  return (
    <>
      <div className="sticky top-0 z-10 bg-card">
        {/* LinkedIn: title, search and the two buttons in one row */}
        <div className="flex items-center gap-2 border-b px-3 py-2">
          <h1 className="text-base font-semibold">{t("Messaging")}</h1>
          <label className="ml-1 flex h-[34px] min-w-0 flex-1 items-center gap-2 rounded bg-input px-3 text-muted-foreground">
            <SearchIcon className="size-4 shrink-0" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("Search messages")}
              aria-label={t("Search messages")} className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground" />
          </label>
          {/* a new message starts from a connection: My Network → Connections → Message */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Link href="/network?tab=connections" aria-label="Compose a new message" className="rounded-full p-2 text-muted-foreground hover:bg-black/8">
                <ComposeIcon className="size-5" />
              </Link>
            </TooltipTrigger>
            <TooltipContent>Compose a new message</TooltipContent>
          </Tooltip>
        </div>
        {/* the pills scroll sideways; no scrollbar, and the right edge fades so it is clear there are more */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto border-b px-3 py-2 [mask-image:linear-gradient(to_right,black_85%,transparent)]">
          <DropdownMenu>
            <DropdownMenuTrigger className={cn(pill, "flex items-center gap-1", (filter === "focused" || filter === "other") && on)}>
              {filter === "other" ? "Other" : "Focused"} <CaretDownIcon className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48 rounded-lg py-2 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]">
              <DropdownMenuItem onSelect={() => setFilter("focused")} className="rounded-none px-4 py-2 font-semibold">{t("Focused")}</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setFilter("other")} className="rounded-none px-4 py-2 font-semibold">{t("Other")}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <span className="w-px shrink-0 bg-border" aria-hidden />
          {(["jobs", "unread", "connections", "inmail", "starred"] as const).map((name) => (
            <button key={name} type="button" onClick={() => setFilter(filter === name ? "focused" : name)} aria-pressed={filter === name}
              className={cn(pill, filter === name && on)}>
              {FILTERS[name].label}
            </button>
          ))}
        </div>
      </div>

      {!list.length && <p className="p-4 text-muted-foreground">No messages yet. Open a connection&apos;s profile and press Message.</p>}
      {list.length > 0 && !shown.length && <p className="p-4 text-muted-foreground">No conversations match.</p>}

      <ul>
        {shown.map(({ user, lastMessage, unread, starred }) => {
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
                    {starred && <StarSolidIcon className="size-3.5 shrink-0 text-[#c37d16]" aria-label={t("Starred")} />}
                    <TimeAgo iso={lastMessage.createdAt} className="ml-auto shrink-0 text-xs text-muted-foreground" />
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
