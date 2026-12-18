"use client";

import { useState, useTransition } from "react";
import { Button } from "@/shared/ui/button";
import { PlusIcon } from "@/shared/ui/icons";
import { cn } from "@/shared/lib/utils";
import { sendRequest } from "../actions";

// "+ Connect" for anyone I have no connection with (profile, network, search, feed sidebar).
// After a click it says "Pending" at once; the API error, if any, shows under it
export function ConnectButton({ userId, className }: { userId: number; className?: string }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function connect() {
    startTransition(async () => {
      const message = await sendRequest(userId);
      if (message) setError(message);
      else setSent(true);
    });
  }

  return (
    <div className={cn("space-y-1", className)}>
      <Button variant="outline" onClick={connect} disabled={pending || sent} className="w-full">
        {sent ? "Pending" : <><PlusIcon className="size-4" /> Connect</>}
      </Button>
      {error && <p className="text-xs font-semibold text-danger" role="alert">{error}</p>}
    </div>
  );
}
