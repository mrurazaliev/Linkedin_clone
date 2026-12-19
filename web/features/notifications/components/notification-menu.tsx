"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { DotsIcon, TrashIcon } from "@/shared/ui/icons";
import { deleteNotification } from "../actions";

// the "…" under the time: one item, "Delete notification". Closes on a click outside
export function NotificationMenu({ id }: { id: number }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => !box.current?.contains(event.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  function onDelete() {
    startTransition(async () => {
      await deleteNotification(id);
      setOpen(false);
    });
  }

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-label="Notification options" aria-expanded={open}
        className="rounded-full p-1.5 text-muted-foreground hover:bg-black/8 hover:text-foreground">
        <DotsIcon className="size-5" />
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-1 w-56 rounded-lg bg-card py-1 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]">
          <button type="button" onClick={onDelete} disabled={pending}
            className="flex w-full items-center gap-2 px-4 py-2 text-left font-semibold text-muted-foreground hover:bg-black/5 disabled:opacity-50">
            <TrashIcon className="size-5" /> {pending ? "Deleting…" : "Delete notification"}
          </button>
        </div>
      )}
    </div>
  );
}
