"use client";

import Link from "next/link";
import type { Connection } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { removeConnection } from "../actions";
import { useT } from "@/shared/lib/i18n-client";
import { TimeAgo } from "@/shared/ui/time-ago";

// one request I sent that waits for an answer ("Invitations → Sent"). Withdraw deletes it
export function SentCard({ request }: { request: Connection }) {
  const t = useT();

  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <Link href={`/profile/${request.user.id}`} className="flex min-w-60 flex-1 items-center gap-3">
        <Avatar user={request.user} className="size-14" />
        <span className="min-w-0">
          <span className="block font-semibold hover:underline">{fullName(request.user)}</span>
          <span className="block truncate text-muted-foreground">{request.user.headline}</span>
          <span className="block text-xs text-muted-foreground">{t("Invitation sent")} <TimeAgo iso={request.createdAt} long /></span>
        </span>
      </Link>
      <form action={removeConnection.bind(null, request.id)}>
        <Button type="submit" variant="ghost">{t("Withdraw")}</Button>
      </form>
    </li>
  );
}
