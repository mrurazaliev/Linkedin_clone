"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Chat, Message, UserCard } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { loadMessages, sendMessage } from "../actions";
import { MessageBubble } from "./message-bubble";

const POLL_MS = 4000; // docs/tz.md §3.10: the chat refreshes every 4 seconds

// a message I typed that the server hasn't saved yet
type Sending = { key: number; text: string; createdAt: string };

// The open chat. The first messages come from the page (server); then every 4 s we ask the server
// for the whole list again and replace ours with it, so nothing is ever shown twice.
export function ChatWindow({ user, initial }: { user: UserCard; initial: Chat }) {
  const [messages, setMessages] = useState<Message[]>(initial.messages);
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

  // ---------- polling ----------
  useEffect(() => {
    async function poll() {
      // hidden tab: no requests. A slow answer: don't stack a second request on it
      if (document.visibilityState === "hidden" || busy.current) return;
      busy.current = true;
      const startedAt = version.current;
      try {
        const chat = await loadMessages(user.id);
        // a message was sent while we waited: this answer may not have it, so wait for the next one
        if (startedAt === version.current) {
          setMessages(chat.messages);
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
    if (!body) return;
    setText("");
    setError("");
    const item = { key: Date.now(), text: body, createdAt: new Date().toISOString() };
    atBottom.current = true; // my own message: always scroll down to it
    setSending((list) => [...list, item]);

    const result = await sendMessage(user.id, body);
    version.current += 1;
    if (result.message) {
      const saved = result.message;
      // a poll may have brought it already: add it only if it isn't there
      setMessages((list) => (list.some((m) => m.id === saved.id) ? list : [...list, saved]));
    } else {
      setError(result.error ?? "Couldn't send the message");
      setText(body); // give the text back so it isn't lost
      if (result.error === "You can only message your connections") setCanSend(false);
    }
    setSending((list) => list.filter((s) => s.key !== item.key));
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends, Shift+Enter makes a new line
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b px-3 py-2">
        <Link href="/messages" aria-label="Back to conversations" className="rounded-full p-2 text-xl leading-none text-muted-foreground hover:bg-black/5 md:hidden">
          ←
        </Link>
        <Link href={`/profile/${user.id}`} className="flex min-w-0 items-center gap-2">
          <Avatar user={user} className="size-10" />
          <div className="min-w-0">
            <p className="truncate font-semibold hover:underline">{fullName(user)}</p>
            <p className="truncate text-xs text-muted-foreground">{user.headline}</p>
          </div>
        </Link>
      </header>

      <div ref={listRef} onScroll={onScroll} className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-3">
        {messages.length === 0 && sending.length === 0 && (
          <p className="py-8 text-center text-muted-foreground">No messages yet. Say hello to {user.firstName}!</p>
        )}
        {messages.map((message) => <MessageBubble key={message.id} message={message} showTime={inBrowser} />)}
        {sending.map((item) => <MessageBubble key={`sending-${item.key}`} message={{ ...item, mine: true }} sending showTime />)}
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
          <div className="flex items-end gap-2">
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Write a message…"
              aria-label="Write a message"
              rows={2}
              maxLength={2000}
              className="min-h-11 flex-1 resize-none rounded-lg bg-muted px-3 py-2 outline-none focus:ring-2 focus:ring-primary"
            />
            <Button type="submit" disabled={!text.trim()}>Send</Button>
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
