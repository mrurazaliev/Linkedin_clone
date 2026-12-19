"use client";

import { useTransition } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { DotsIcon, TrashIcon } from "@/shared/ui/icons";
import { deleteNotification } from "../actions";

// the "…" under the time (shadcn/ui DropdownMenu): one item, "Delete notification"
export function NotificationMenu({ id }: { id: number }) {
  const [pending, startTransition] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Notification options" disabled={pending}
        className="rounded-full p-1.5 text-muted-foreground hover:bg-black/8 hover:text-foreground disabled:opacity-50">
        <DotsIcon className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-lg p-0 py-1">
        <DropdownMenuItem onSelect={() => startTransition(() => deleteNotification(id))} className="gap-3 rounded-none px-4 py-2.5 text-sm font-semibold">
          <TrashIcon className="size-5" /> Delete notification
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
