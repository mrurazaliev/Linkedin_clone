"use client";

import { useState, useTransition } from "react";
import { CheckIcon, PlusIcon } from "@/shared/ui/icons";
import { toggleFollow } from "../actions";
import { useT } from "@/shared/lib/i18n-client";

// the blue "+ Follow" at the top right of a stranger's post: one click follows (no approval needed,
// unlike Connect). "✓ Following" after it; a second click unfollows
export function FollowButton({ userId, following }: { userId: number; following: boolean }) {
  const t = useT();
  const [now, setNow] = useState(following);
  const [pending, startTransition] = useTransition();

  function onClick() {
    startTransition(async () => {
      setNow(await toggleFollow(userId));
    });
  }

  return (
    <button type="button" onClick={onClick} disabled={pending} aria-pressed={now}
      className="flex items-center gap-1 self-start rounded px-2 py-1 font-semibold text-primary hover:bg-primary-soft disabled:opacity-50 aria-pressed:text-muted-foreground aria-pressed:hover:bg-black/8">
      {now ? <><CheckIcon className="size-4" /> {t("Following")}</> : <><PlusIcon className="size-4" /> {t("Follow")}</>}
    </button>
  );
}
