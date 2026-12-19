"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Chat, Message, UserCard } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { readFile, shrinkImage } from "@/shared/lib/image";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { CloseIcon, DocumentIcon, DotsIcon, ImageIcon, PaperclipIcon, StarIcon, StarSolidIcon, UserIcon } from "@/shared/ui/icons";
import { TooltipButton } from "@/shared/ui/tooltip-button";
import { loadMessages, sendMessage, toggleStar } from "../actions";
import { DayLine, MessageRow } from "./message-row";
import { EmojiPicker } from "./emoji-picker";
import { useT } from "@/shared/lib/i18n-client";

const POLL_MS = 4000; // docs/tz.md §3.10: the chat refreshes every 4 seconds

// a message I typed that the server hasn't saved yet
type Sending = { key: number; text: string; imageUrl: string; fileUrl: string; fileName: string; createdAt: string };
// a file picked for the next message
type Attachment = { url: string; name: string };

// a new run starts when the author changes or 10 minutes pass; a new day gets a "SEP 24" line
const RUN_GAP_MS = 10 * 60_000;
function sameDay(a: string, b: string) {
  return new Date(a).toDateString() === new Date(b).toDateString();
}

// The open chat. The first messages come from the page (server); then every 4 s we ask the server
// only for messages newer than the last one we show, and add the ones we don't have yet.
export function ChatWindow({ user, me, initial }: { user: UserCard; me: UserCard; initial: Chat }) {
  const t = useT();
  const [messages, setMessages] = useState<Message[]>(initial.messages);
  const [starred, setStarred] = useState(initial.starred);
  const [photo, setPhoto] = useState(""); // a picture picked for the next message
  const fileRef = useRef<HTMLInputElement>(null);
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const attachRef = useRef<HTMLInputElement>(null);
  const [canSend, setCanSend] = useState(initial.canSend);
  const [sending, setSending] = useState<Sending[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  // times are shown in the reader's time zone, which only the browser knows: so only after the page starts
  const [inBrowser, setInBrowser] = useState(false);
  useEffect(() => setInBrowser(true), []);

  const listRef = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true); // was the user at the bottom before the list changed?
  const busy = useRef(false); // a poll is still waiting for the server: skip the next tick
  const version = useRef(0); // goes up after each send; a poll that started before it is out of date
  const lastId = useRef(0); // the newest message id we show: the poll asks only for newer ones
  useEffect(() => {
    lastId.current = messages.length ? Math.max(...messages.map((m) => m.id)) : 0;
  }, [messages]);

  // ---------- polling ----------
  useEffect(() => {
    async function poll() {
      // hidden tab: no requests. A slow answer: don't stack a second request on it
      if (document.visibilityState === "hidden" || busy.current) return;
      busy.current = true;
      const startedAt = version.current;
      try {
        const chat = await loadMessages(user.id, lastId.current);
        // a message was sent while we waited: this answer may not have it, so wait for the next one
        if (startedAt === version.current) {
          // add only the ones we don't have (my own sent message may be there already)
          setMessages((list) => {
            const fresh = chat.messages.filter((m) => !list.some((old) => old.id === m.id));
            return fresh.length ? [...list, ...fresh] : list;
          });
          setCanSend(chat.canSend);
        }
      } catch {
        // the API is down for a moment: keep what we show, try again on the next tick
      } finally {
        busy.current = false;
      }
    }

    const timer = setInterval(poll, POLL_MS);
    // back to the tab: catch up at once instead of waiting up to 4 s
    const onVisible = () => document.visibilityState === "visible" && poll();
    document.addEventListener("visibilitychange", onVisible);
    // leaving the page stops the requests
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [user.id]);

  // ---------- scrolling ----------
  function onScroll() {
    const box = listRef.current!;
    atBottom.current = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
  }

  // after the list changes: follow new messages only if the user was already at the bottom,
  // so reading old messages isn't interrupted. useLayoutEffect: before paint, so it doesn't jump
  useLayoutEffect(() => {
    const box = listRef.current;
    if (box && atBottom.current) box.scrollTop = box.scrollHeight;
  }, [messages, sending]);

  // ---------- sending ----------
  async function send() {
    const body = text.trim();
    if (!body && !photo && !attachment) return;
    const image = photo;
    const file = attachment;
    setText("");
    setPhoto("");
    setAttachment(null);
    setError("");
    const item = { key: Date.now(), text: body, imageUrl: image, fileUrl: file?.url ?? "", fileName: file?.name ?? "", createdAt: new Date().toISOString() };
    atBottom.current = true; // my own message: always scroll down to it
    setSending((list) => [...list, item]);

    const result = await sendMessage(user.id, body, image, file);
    version.current += 1;
    if (result.message) {
      const saved = result.message;
      // a poll may have brought it already: add it only if it isn't there
      setMessages((list) => (list.some((m) => m.id === saved.id) ? list : [...list, saved]));
    } else {
      setError(result.error ?? "Couldn't send the message");
      setText(body); // give the text and the photo back so they aren't lost
      setPhoto(image);
      setAttachment(file);
      if (result.error === "You can only message your connections") setCanSend(false);
    }
    setSending((list) => list.filter((s) => s.key !== item.key));
  }

  async function onPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      setPhoto(await shrinkImage(file));
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Couldn't read this picture");
    }
  }

  // the paperclip: any file up to 2 MB, sent as it is
  async function onAttach(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      setAttachment({ url: await readFile(file), name: file.name });
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Couldn't read this file");
    }
  }

  async function star() {
    setStarred(await toggleStar(user.id));
  }

  // all messages in order, with the ones still sending at the end
  const rows = [...messages, ...sending.map((item) => ({ ...item, id: -item.key, mine: true, read: true, sending: true }))];

  function onKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends, Shift+Enter makes a new line
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-2 border-b px-3 py-2">
        <Link href="/messages" aria-label="Back to conversations" className="rounded-full p-2 text-xl leading-none text-muted-foreground hover:bg-black/5 md:hidden">
          ←
        </Link>
        <Link href={`/profile/${user.id}`} className="min-w-0 flex-1">
          <p className="truncate font-semibold hover:underline">{fullName(user)}</p>
          <p className="truncate text-xs text-muted-foreground">{user.headline}</p>
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="More options for this conversation" className="rounded-full p-2 text-muted-foreground outline-none hover:bg-black/8">
            <DotsIcon className="size-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-lg py-2 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]">
            <DropdownMenuItem asChild className="gap-3 rounded-none px-4 py-2.5 font-semibold">
              <Link href={`/profile/${user.id}`}><UserIcon className="size-5" /> {t("View profile")}</Link>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={star} className="gap-3 rounded-none px-4 py-2.5 font-semibold">
              {starred ? <StarSolidIcon className="size-5" /> : <StarIcon className="size-5" />} {starred ? "Unstar" : "Star"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <TooltipButton label={starred ? "Unstar conversation" : "Star conversation"} onClick={star} aria-pressed={starred} className="p-2 text-muted-foreground">
          {starred ? <StarSolidIcon className="size-5 text-[#c37d16]" /> : <StarIcon className="size-5" />}
        </TooltipButton>
      </header>

      <div ref={listRef} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto pb-3">
        {/* LinkedIn starts a chat with the person's card */}
        <Link href={`/profile/${user.id}`} className="block border-b px-4 py-4 hover:bg-black/5">
          <Avatar user={user} className="size-16" />
          <p className="mt-2 text-base font-semibold">{fullName(user)}</p>
          <p className="text-muted-foreground">{user.headline}</p>
        </Link>
        {rows.length === 0 && <p className="py-8 text-center text-muted-foreground">No messages yet. Say hello to {user.firstName}!</p>}
        {rows.map((message, i) => {
          const before = rows[i - 1];
          const newDay = !before || !sameDay(before.createdAt, message.createdAt);
          const first = newDay || before.mine !== message.mine
            || new Date(message.createdAt).getTime() - new Date(before.createdAt).getTime() > RUN_GAP_MS;
          return (
            <div key={message.id}>
              {newDay && inBrowser && <DayLine createdAt={message.createdAt} />}
              <MessageRow message={message} author={message.mine ? me : user} first={first}
                sending={"sending" in message} showTime={inBrowser} />
            </div>
          );
        })}
      </div>

      {canSend ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
          className="border-t p-3"
        >
          {error && <p className="mb-2 text-sm font-semibold text-danger" role="alert">{error}</p>}
          {photo && (
            <div className="relative mb-2 inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element -- a picture from the computer as a data URL */}
              <img src={photo} alt="Photo to send" className="max-h-32 rounded-lg border" />
              <TooltipButton label="Remove photo" onClick={() => setPhoto("")} className="absolute top-1 right-1 bg-black/60 p-1 text-white hover:bg-black/80">
                <CloseIcon className="size-4" />
              </TooltipButton>
            </div>
          )}
          {attachment && (
            <div className="mb-2 flex items-center gap-2 rounded-lg border px-3 py-2">
              <DocumentIcon className="size-5 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate font-semibold">{attachment.name}</span>
              <TooltipButton label="Remove file" onClick={() => setAttachment(null)} className="p-1 text-muted-foreground">
                <CloseIcon className="size-4" />
              </TooltipButton>
            </div>
          )}
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t("Write a message…")}
            aria-label="Write a message"
            rows={3}
            maxLength={2000}
            className="block w-full resize-none rounded-lg bg-muted px-3 py-2 outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="mt-2 flex items-center gap-1 border-t pt-2">
            <TooltipButton label="Attach a photo" onClick={() => fileRef.current?.click()} className="p-2 text-muted-foreground">
              <ImageIcon className="size-5" />
            </TooltipButton>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={onPhoto} className="hidden" />
            <TooltipButton label="Attach a file" onClick={() => attachRef.current?.click()} className="p-2 text-muted-foreground">
              <PaperclipIcon className="size-5" />
            </TooltipButton>
            <input ref={attachRef} type="file" onChange={onAttach} className="hidden" />
            <EmojiPicker onPick={(emoji) => setText((now) => now + emoji)} />
            <span className="ml-auto hidden text-xs text-muted-foreground sm:inline">Enter to send · Shift+Enter for a new line</span>
            <Button type="submit" disabled={!text.trim() && !photo && !attachment} className="ml-2">{t("Send")}</Button>
          </div>
        </form>
      ) : (
        // not a connection: no form (ТЗ 3.7). Old messages stay readable after a connection is removed
        <p className="border-t p-4 text-center text-muted-foreground">
          {messages.length ? "You are no longer connected, so you can't send messages." : "You can only message your connections."}
        </p>
      )}
    </div>
  );
}
