"use client";

import { useState, useTransition } from "react";
import { sendRequest } from "@/features/network";
import { PlusIcon } from "@/shared/ui/icons";

// the blue "+ Follow" at the top right of a stranger's post. We have no followers, so it sends a connection request
export function FollowButton({ userId }: { userId: number }) {
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  function onClick() {
    startTransition(async () => {
      // an error here is "already sent": either way the request is waiting now
      await sendRequest(userId);
      setSent(true);
    });
  }

  if (sent) return <span className="self-start px-2 py-1 font-semibold text-muted-foreground">Pending</span>;
  return (
    <button type="button" onClick={onClick} disabled={pending}
      className="flex items-center gap-1 self-start rounded px-2 py-1 font-semibold text-primary hover:bg-primary-soft disabled:opacity-50">
      <PlusIcon className="size-4" /> Follow
    </button>
  );
}
