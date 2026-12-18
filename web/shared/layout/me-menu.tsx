"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Me } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { ChevronDownIcon } from "@/shared/ui/icons";

// "Me ▾": my card, View profile, Sign out. Closes on a click outside or Esc
export function MeMenu({ user }: { user: Me }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => !box.current?.contains(event.target as Node) && setOpen(false);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} className="flex h-[52px] flex-col items-center justify-center text-muted-foreground hover:text-foreground md:w-20 md:border-l md:border-border" aria-expanded={open}>
        <Avatar user={user} className="size-6 text-[10px]" />
        <span className="hidden items-center text-xs md:flex">Me <ChevronDownIcon className="size-4" /></span>
      </button>

      {open && (
        <div className="absolute right-0 top-[50px] z-40 w-72 rounded-lg bg-card p-3 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]">
          <div className="flex gap-3">
            <Avatar user={user} className="size-14" />
            <div className="min-w-0">
              <p className="font-semibold">{fullName(user)}</p>
              <p className="text-sm text-muted-foreground">{user.headline}</p>
            </div>
          </div>
          <Link href={`/profile/${user.id}`} onClick={() => setOpen(false)} className="mt-3 block rounded-full py-1 text-center font-semibold text-primary ring-1 ring-primary hover:bg-primary-soft">
            View profile
          </Link>
          <div className="mt-3 border-t pt-2">
            {/* a plain link: /logout clears the cookie and goes to /login */}
            <a href="/logout" className="block rounded px-1 py-1 text-muted-foreground hover:underline">Sign out</a>
          </div>
        </div>
      )}
    </div>
  );
}
