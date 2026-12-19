"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/shared/lib/utils";
import { initials } from "@/shared/lib/format";

type Person = { firstName: string; lastName: string; avatarUrl?: string };

export function Avatar({ user, className }: { user: Person; className?: string }) {
  const [brokenUrl, setBrokenUrl] = useState("");
  const broken = Boolean(user.avatarUrl) && brokenUrl === user.avatarUrl;
  const img = useRef<HTMLImageElement>(null);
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
  return <img ref={img} src={user.avatarUrl} alt="" className={base} onError={() => setBrokenUrl(user.avatarUrl ?? "")} />;
}
