"use client";

import { useState, useTransition } from "react";
// straight from the file: the network index also exports server views, which a client file must not pull in
import { removeConnection } from "@/features/network/actions";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { buttonVariants } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";
import { CopyIcon, CloseIcon } from "@/shared/ui/icons";
import { useT } from "@/shared/lib/i18n-client";

// LinkedIn's "More" pill on a profile (shadcn/ui DropdownMenu): copy the profile link, remove the connection
export function ProfileMoreMenu({ connectionId }: { connectionId?: number }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const [, startTransition] = useTransition();

  function copyLink() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
  }

  return (
    <DropdownMenu onOpenChange={() => setCopied(false)}>
      <DropdownMenuTrigger className={cn(buttonVariants({ variant: "outline", size: "md" }), "text-muted-foreground ring-black/60 hover:bg-black/5")}>
        {t("More")}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64 rounded-lg p-0 py-1">
        <DropdownMenuItem onSelect={(event) => { event.preventDefault(); copyLink(); }} className="gap-3 rounded-none px-4 py-2.5 text-sm font-semibold">
          <CopyIcon className="size-5" /> {copied ? "Link copied" : "Copy link to profile"}
        </DropdownMenuItem>
        {connectionId && (
          <DropdownMenuItem onSelect={() => startTransition(() => removeConnection(connectionId))} className="gap-3 rounded-none px-4 py-2.5 text-sm font-semibold">
            <CloseIcon className="size-5" /> Remove connection
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
