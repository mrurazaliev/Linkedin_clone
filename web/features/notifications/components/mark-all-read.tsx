"use client";

import { useTransition } from "react";
import { Button } from "@/shared/ui/button";
import { readAll } from "../actions";

// tells the header badge to drop to 0 at once instead of waiting for its next 10-second check
export const READ_ALL_EVENT = "notifications:read-all";

export function MarkAllRead() {
  const [pending, startTransition] = useTransition();

  function onClick() {
    startTransition(async () => {
      await readAll();
      window.dispatchEvent(new Event(READ_ALL_EVENT));
    });
  }

  return (
    <Button variant="ghost" onClick={onClick} disabled={pending}>
      {pending ? "Marking…" : "Mark all as read"}
    </Button>
  );
}
