"use client";

import { useState } from "react";
import { CheckIcon, ShareIcon } from "@/shared/ui/icons";
import { useT } from "@/shared/lib/i18n-client";

// "Share" on the job page: copies the job page's link to send it to someone
export function ShareButton({ jobId }: { jobId: number }) {
  const t = useT();
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(`${window.location.origin}/jobs/${jobId}/apply`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button type="button" onClick={copy}
      className="flex h-10 items-center gap-2 rounded-full bg-card px-4 font-semibold ring-1 ring-border hover:bg-black/5">
      {copied ? <CheckIcon className="size-5 text-success" /> : <ShareIcon className="size-5" />}
      {t(copied ? "Link copied" : "Share")}
    </button>
  );
}
