"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/shared/lib/utils";
import { initials } from "@/shared/lib/format";

type Person = { firstName: string; lastName: string; avatarUrl?: string };

// round photo; a missing or broken URL shows the initials instead
export function Avatar({ user, className }: { user: Person; className?: string }) {
  // remember WHICH address failed: a new photo (just uploaded) gets its own chance
  const [brokenUrl, setBrokenUrl] = useState("");
  const broken = Boolean(user.avatarUrl) && brokenUrl === user.avatarUrl;
  const img = useRef<HTMLImageElement>(null);
  // an image that failed before React started on the page never fires onError, so check after start
  useEffect(() => {
    if (img.current?.complete && img.current.naturalWidth === 0) setBrokenUrl(user.avatarUrl ?? "");
  }, [user.avatarUrl]);
  const base = cn("size-12 shrink-0 rounded-full object-cover", className);

  if (!user.avatarUrl || broken) {
    return (
      <span className={cn(base, "inline-flex items-center justify-center bg-[#d0e2f5] font-semibold text-primary-hover")} aria-hidden>
        {initials(user)}
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- any host, no next/image config
  return <img ref={img} src={user.avatarUrl} alt="" className={base} onError={() => setBrokenUrl(user.avatarUrl ?? "")} />;
}
