"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Connection, Conversation, Me, UserCard } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { useT } from "@/shared/lib/i18n-client";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { ChevronUpIcon, CloseIcon, ComposeIcon, DotsIcon, SearchIcon } from "@/shared/ui/icons";
import { loadConnections, loadConversations, sendMessage } from "../actions";
import { TimeAgo } from "@/shared/ui/time-ago";

const BOX = "overflow-hidden rounded-t-lg bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]";

// LinkedIn's "Messaging" box in the bottom-right corner of every page (wide screens, not on /messages itself).
// Open: search, Focused / Other tabs and the chats. The pencil opens "New message" on its left
export function MessagingDock({ me }: { me: Me }) {
  const t = useT();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [composing, setComposing] = useState(false);
  const [list, setList] = useState<Conversation[] | null>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"focused" | "other">("focused");

  if (pathname.startsWith("/messages")) return null;

  async function load() {
    try {
      setList(await loadConversations());
    } catch {
      setList([]);
    }
  }

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next) load();
  }

  // Focused = people I'm connected to, Other = everyone else (like the pills on /messages)
  const text = query.trim().toLowerCase();
  const shown = (list ?? []).filter((chat) =>
    (tab === "focused" ? chat.connected : !chat.connected) &&
    (!text || fullName(chat.user).toLowerCase().includes(text) || chat.lastMessage.text.toLowerCase().includes(text)),
  );

  return (
    <div className="fixed right-4 bottom-0 z-20 hidden items-end gap-2 md:flex">
      {composing && <NewMessage onClose={() => setComposing(false)} />}

      <aside className={cn(BOX, "w-80")}>
        <div className="flex items-center gap-1 px-3 py-2">
          <button type="button" onClick={toggle} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-2 text-left">
            <span className="relative">
              <Avatar user={me} className="size-8 text-xs" />
              <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-white bg-success" aria-hidden />
            </span>
            <span className="font-semibold">{t("Messaging")}</span>
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger aria-label={t("More options")} className="rounded-full p-1.5 text-muted-foreground outline-none hover:bg-black/8">
              <DotsIcon className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-lg py-1">
              <DropdownMenuItem asChild className="rounded-none px-4 py-2.5 font-semibold text-muted-foreground">
                <Link href="/messages">{t("Manage conversations")}</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="rounded-none px-4 py-2.5 font-semibold text-muted-foreground">
                <Link href="/settings">{t("Settings")}</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <button type="button" onClick={() => setComposing(true)} aria-label={t("New message")} className="rounded-full p-1.5 text-muted-foreground hover:bg-black/8">
            <ComposeIcon className="size-5" />
          </button>
          <button type="button" onClick={toggle} aria-label={open ? "Close messaging" : "Open messaging"} className="rounded-full p-1.5 text-muted-foreground hover:bg-black/8">
            <ChevronUpIcon className={cn("size-5 transition-transform", open && "rotate-180")} />
          </button>
        </div>

        {open && (
          <div className="border-t">
            <label className="m-2 flex items-center gap-2 rounded bg-[#edf3f8] px-3 py-1.5 text-muted-foreground focus-within:outline-2 focus-within:outline-foreground">
              <SearchIcon className="size-4 shrink-0" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Search messages")}
                className="min-w-0 flex-1 bg-transparent text-foreground outline-none" />
            </label>
            <div className="flex border-b">
              {(["focused", "other"] as const).map((name) => (
                <button key={name} type="button" onClick={() => setTab(name)}
                  className={cn("flex-1 py-2.5 font-semibold", tab === name ? "border-b-2 border-success text-success" : "text-muted-foreground hover:bg-black/5")}>
                  {t(name === "focused" ? "Focused" : "Other")}
                </button>
              ))}
            </div>
            <div className="h-[50vh] max-h-96 overflow-y-auto">
              {list === null && <p className="p-4 text-muted-foreground">{t("Loading…")}</p>}
              {list !== null && shown.length === 0 && <p className="p-4 text-muted-foreground">{t("No messages yet.")}</p>}
              <ul>
                {shown.map(({ user, lastMessage, unread }) => (
                  <li key={user.id}>
                    <Link href={`/messages?with=${user.id}`} className="flex gap-2 px-3 py-2.5 hover:bg-black/5">
                      <Avatar user={user} className="size-12" />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline gap-2">
                          <span className={cn("truncate", unread ? "font-bold" : "font-semibold")}>{fullName(user)}</span>
                          <TimeAgo iso={lastMessage.createdAt} className="ml-auto shrink-0 text-xs text-muted-foreground" />
                        </span>
                        <span className={cn("block truncate text-sm text-muted-foreground", unread > 0 && "font-semibold text-foreground")}>
                          {lastMessage.mine && `${t("You")}: `}{lastMessage.text}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

// "New message": pick one of my connections ("Suggested", or type a name), write, Send → that chat on /messages
function NewMessage({ onClose }: { onClose: () => void }) {
  const t = useT();
  const router = useRouter();
  const [people, setPeople] = useState<Connection[] | null>(null);
  const [name, setName] = useState("");
  const [to, setTo] = useState<UserCard | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  // load my connections when the window opens
  useEffect(() => {
    loadConnections().then(setPeople, () => setPeople([]));
  }, []);

  const typed = name.trim().toLowerCase();
  const suggested = (people ?? []).filter((c) => !typed || fullName(c.user).toLowerCase().includes(typed));

  function send() {
    if (!to || !text.trim()) return;
    startTransition(async () => {
      const result = await sendMessage(to.id, text.trim());
      if (result.error) setError(result.error);
      else {
        onClose();
        router.push(`/messages?with=${to.id}`);
      }
    });
  }

  return (
    <section className={cn(BOX, "flex h-[60vh] max-h-[480px] w-96 flex-col")} aria-label={t("New message")}>
      <div className="flex items-center border-b px-3 py-2">
        <h2 className="flex-1 font-semibold">{t("New message")}</h2>
        <button type="button" onClick={onClose} aria-label={t("Close")} className="rounded-full p-1.5 text-muted-foreground hover:bg-black/8">
          <CloseIcon className="size-5" />
        </button>
      </div>

      {to ? (
        <>
          <div className="flex items-center gap-2 border-b px-3 py-2">
            <Avatar user={to} className="size-8 text-xs" />
            <span className="flex-1 font-semibold">{fullName(to)}</span>
            <button type="button" onClick={() => setTo(null)} aria-label={t("Remove")} className="rounded-full p-1 text-muted-foreground hover:bg-black/8">
              <CloseIcon className="size-4" />
            </button>
          </div>
          <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Write a message…")}
            className="min-h-0 flex-1 resize-none p-3 outline-none" />
          {error && <p className="px-3 text-sm text-danger" role="alert">{error}</p>}
          <div className="flex justify-end border-t p-2">
            <Button size="sm" onClick={send} disabled={pending || !text.trim()}>{pending ? t("Sending…") : t("Send")}</Button>
          </div>
        </>
      ) : (
        <>
          <div className="border-b p-2">
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Type a name or multiple names")}
              className="w-full rounded-full border border-muted-foreground/60 px-3 py-1.5 outline-none focus:border-foreground" />
          </div>
          <p className="px-3 pt-3 pb-1 text-sm text-muted-foreground">{t("Suggested")}</p>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {suggested.map(({ user }) => (
              <li key={user.id}>
                <button type="button" onClick={() => setTo(user)} className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-black/5">
                  <Avatar user={user} className="size-10" />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{fullName(user)}</span>
                    <span className="block truncate text-xs text-muted-foreground">{user.headline}</span>
                  </span>
                </button>
              </li>
            ))}
            {people === null && <li className="px-3 py-2 text-sm text-muted-foreground">{t("Loading…")}</li>}
            {people !== null && suggested.length === 0 && <li className="px-3 py-2 text-sm text-muted-foreground">{t("No connections found")}</li>}
          </ul>
        </>
      )}
    </section>
  );
}
