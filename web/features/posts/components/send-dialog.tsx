"use client";

import { useEffect, useState, useTransition } from "react";
import type { Connection } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { CheckIcon, SearchIcon, SendIcon } from "@/shared/ui/icons";
import { Modal } from "@/shared/ui/modal";
import { loadConnections, sendPost } from "../actions";
import { useT } from "@/shared/lib/i18n-client";

// LinkedIn's "Send": pick connections, add a note, and the post's link goes to each of them in Messaging
export function SendButton({ postId, className }: { postId: number; className: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={t("Send")} className={className}>
        <SendIcon className="size-5" />
      </button>
      {open && <SendDialog postId={postId} onClose={() => setOpen(false)} />}
    </>
  );
}

function SendDialog({ postId, onClose }: { postId: number; onClose: () => void }) {
  const t = useT();
  const [connections, setConnections] = useState<Connection[] | null>(null);
  const [chosen, setChosen] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    loadConnections().then(setConnections, () => setConnections([]));
  }, []);

  function toggle(id: number) {
    setChosen(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id]);
  }

  function send() {
    startTransition(async () => {
      await sendPost(postId, chosen, note);
      setSent(true);
    });
  }

  const query = search.trim().toLowerCase();
  const shown = (connections ?? []).filter((c) => fullName(c.user).toLowerCase().includes(query));

  return (
    <Modal title={t("Send")} onClose={onClose}>
      {sent ? (
        <div className="py-6 text-center">
          <p className="text-base font-semibold">Sent to {chosen.length} {chosen.length === 1 ? "person" : "people"}</p>
          <p className="mt-1 text-muted-foreground">They will find the post in Messaging.</p>
          <Button variant="outline" size="md" className="mt-4" onClick={onClose}>Done</Button>
        </div>
      ) : (
        <>
          <label className="flex h-10 items-center gap-2 rounded bg-input px-3 text-muted-foreground">
            <SearchIcon className="size-4 shrink-0" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Type a name"
              aria-label="Search connections" className="min-w-0 flex-1 bg-transparent text-foreground outline-none" />
          </label>

          {!connections && <p className="py-4 text-muted-foreground">Loading your connections…</p>}
          {connections?.length === 0 && <p className="py-4 text-muted-foreground">You have no connections yet. Connect with people first.</p>}
          <ul className="mt-2 max-h-64 overflow-y-auto">
            {shown.map(({ user }) => (
              <li key={user.id}>
                <button type="button" onClick={() => toggle(user.id)} aria-pressed={chosen.includes(user.id)}
                  className="flex w-full items-center gap-3 rounded px-2 py-2 text-left hover:bg-black/5">
                  <Avatar user={user} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{fullName(user)}</span>
                    <span className="block truncate text-xs text-muted-foreground">{user.headline}</span>
                  </span>
                  <span className={cn("flex size-6 items-center justify-center rounded-full ring-1 ring-black/60",
                    chosen.includes(user.id) && "bg-[#01754f] text-white ring-[#01754f]")}>
                    {chosen.includes(user.id) && <CheckIcon className="size-4" />}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {chosen.length > 0 && (
            <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Write a message (optional)"
              aria-label={t("Message")} maxLength={1500} rows={2}
              className="mt-3 w-full resize-none rounded-lg px-3 py-2 ring-1 ring-black/40 outline-none focus:ring-2 focus:ring-primary" />
          )}
          <div className="mt-4 flex justify-end">
            <Button size="md" onClick={send} disabled={!chosen.length || pending}>{pending ? "Sending…" : "Send"}</Button>
          </div>
        </>
      )}
    </Modal>
  );
}
