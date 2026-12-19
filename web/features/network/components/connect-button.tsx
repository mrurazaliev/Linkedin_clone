"use client";

import { useState, useTransition } from "react";
import { Button } from "@/shared/ui/button";
import { ClockIcon, PlusIcon } from "@/shared/ui/icons";
import { Modal } from "@/shared/ui/modal";
import { cn } from "@/shared/lib/utils";
import { removeConnection, sendRequest } from "../actions";
import { useT } from "@/shared/lib/i18n-client";

type Props = {
  userId: number;
  requestId?: number | null; // a request I already sent them: start on "Pending"
  className?: string;
};

// "+ Connect" for anyone I have no connection with (profile, network, search, feed sidebar).
// Like LinkedIn, a click only sends a request: the button says "Pending" until they accept.
// Clicking "Pending" asks to withdraw the request
export function ConnectButton({ userId, requestId = null, className }: Props) {
  const t = useT();
  const [sentId, setSentId] = useState<number | null>(requestId);
  const [askWithdraw, setAskWithdraw] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function connect() {
    setError("");
    startTransition(async () => {
      const result = await sendRequest(userId);
      if (result.error) setError(result.error);
      else setSentId(result.id ?? null);
    });
  }

  function withdraw() {
    if (!sentId) return;
    const id = sentId;
    setAskWithdraw(false);
    startTransition(async () => {
      await removeConnection(id);
      setSentId(null);
    });
  }

  return (
    <div className={cn("space-y-1", className)}>
      {sentId ? (
        <Button variant="outline" onClick={() => setAskWithdraw(true)} disabled={pending}
          className="w-full !border-muted-foreground !text-muted-foreground hover:bg-black/5">
          <ClockIcon className="size-4" /> {t("Pending")}
        </Button>
      ) : (
        <Button variant="outline" onClick={connect} disabled={pending} className="w-full">
          <PlusIcon className="size-4" /> {t("Connect")}
        </Button>
      )}
      {error && <p className="text-xs font-semibold text-danger" role="alert">{error}</p>}

      {askWithdraw && (
        <Modal title="Withdraw invitation" onClose={() => setAskWithdraw(false)}>
          <p>If you withdraw now, you can send a new invitation later.</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAskWithdraw(false)}>Cancel</Button>
            <Button onClick={withdraw}>{t("Withdraw")}</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
