import Link from "next/link";
import type { Connection } from "@/shared/api/types";
import { fullName, timeAgo } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { acceptRequest, declineRequest } from "../actions";
import { getT } from "@/shared/lib/i18n-server";

// Ignore / Accept for a request sent to me. Plain forms: the server action runs without any client code
export async function RequestButtons({ connectionId }: { connectionId: number }) {
  const t = await getT();
  return (
    <div className="flex gap-2">
      <form action={declineRequest.bind(null, connectionId)}>
        <Button type="submit" variant="ghost">{t("Ignore")}</Button>
      </form>
      <form action={acceptRequest.bind(null, connectionId)}>
        <Button type="submit" variant="outline">{t("Accept")}</Button>
      </form>
    </div>
  );
}

// one incoming invitation: who, their headline, when, and the two buttons
export function RequestCard({ request }: { request: Connection }) {
  const sent = timeAgo(request.createdAt);

  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <Link href={`/profile/${request.user.id}`} className="flex min-w-60 flex-1 items-center gap-3">
        <Avatar user={request.user} className="size-14" />
        <span className="min-w-0">
          <span className="block font-semibold hover:underline">{fullName(request.user)}</span>
          <span className="block truncate text-muted-foreground">{request.user.headline}</span>
          <span className="block text-xs text-muted-foreground">{sent === "now" ? "just now" : `${sent} ago`}</span>
        </span>
      </Link>
      <RequestButtons connectionId={request.id} />
    </li>
  );
}
