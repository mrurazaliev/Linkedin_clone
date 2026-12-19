"use client";

import { useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { CheckIcon, CopyIcon, DotsIcon } from "@/shared/ui/icons";

// "…" next to the company: copy the job's link to send it to someone
export function JobMenu({ jobId }: { jobId: number }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(`${window.location.origin}/jobs/${jobId}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="More options for this job" className="rounded-full p-2 text-muted-foreground outline-none hover:bg-black/8">
        <DotsIcon className="size-6" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-lg py-2 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]">
        <DropdownMenuItem onSelect={(event) => { event.preventDefault(); copy(); }} className="gap-3 rounded-none px-4 py-2.5 font-semibold">
          {copied ? <CheckIcon className="size-5 text-success" /> : <CopyIcon className="size-5" />}
          {copied ? "Link copied" : "Copy link"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
