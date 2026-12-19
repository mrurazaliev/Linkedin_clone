"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Conversation, Me } from "@/shared/api/types";
import { fullName, timeAgo } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Avatar } from "@/shared/ui/avatar";
import { ChevronUpIcon, ComposeIcon } from "@/shared/ui/icons";
import { loadConversations } from "../actions";
import { useT } from "@/shared/lib/i18n-client";

// LinkedIn's "Messaging" box in the bottom-right corner of every page (wide screens, not on /messages itself).
// Click the bar to open it: the chats load then, and a row opens that chat on /messages
export function MessagingDock({ me }: { me: Me }) {
  const t = useT();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<Conversation[] | null>(null);

  if (pathname.startsWith("/messages")) return null;

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next) {
      try {
        setList(await loadConversations());
      } catch {
        setList([]);
      }
    }
  }

  return (
    <aside className="fixed right-4 bottom-0 z-20 hidden w-72 overflow-hidden rounded-t-lg bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)] md:block">
      <div className="flex items-center gap-2 px-3 py-2">
        <button type="button" onClick={toggle} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <span className="relative">
            <Avatar user={me} className="size-8 text-xs" />
            <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-white bg-success" aria-hidden />
          </span>
          <span className="font-semibold">{t("Messaging")}</span>
        </button>
        <Link href="/network?tab=connections" aria-label="Compose a new message" className="rounded-full p-1.5 text-muted-foreground hover:bg-black/8">
          <ComposeIcon className="size-5" />
        </Link>
        <button type="button" onClick={toggle} aria-label={open ? "Close messaging" : "Open messaging"} className="rounded-full p-1.5 text-muted-foreground hover:bg-black/8">
          <ChevronUpIcon className={cn("size-5 transition-transform", open && "rotate-180")} />
        </button>
      </div>

      {open && (
        <div className="max-h-[60vh] overflow-y-auto border-t">
          {list === null && <p className="p-4 text-muted-foreground">Loading…</p>}
          {list?.length === 0 && <p className="p-4 text-muted-foreground">No messages yet.</p>}
          <ul>
            {list?.map(({ user, lastMessage, unread }) => (
              <li key={user.id}>
                <Link href={`/messages?with=${user.id}`} className="flex gap-2 px-3 py-2.5 hover:bg-black/5">
                  <Avatar user={user} className="size-12" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2">
                      <span className={cn("truncate", unread ? "font-bold" : "font-semibold")}>{fullName(user)}</span>
                      <span className="ml-auto shrink-0 text-xs text-muted-foreground">{timeAgo(lastMessage.createdAt)}</span>
                    </span>
                    <span className={cn("block truncate text-sm text-muted-foreground", unread > 0 && "font-semibold text-foreground")}>
                      {lastMessage.mine && "You: "}{lastMessage.text}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
