import Link from "next/link";
import type { Notification } from "@/shared/api/types";
import { fullName, timeAgo } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Avatar } from "@/shared/ui/avatar";

const TEXT = {
  like: "liked your post",
  comment: "commented on your post",
  request: "wants to connect with you",
  accepted: "accepted your invitation to connect",
};

// where a click goes: likes and comments to the feed, a request to the invitations, an accept to their profile
function linkFor(item: Notification) {
  if (item.type === "request") return "/network";
  if (item.type === "accepted") return `/profile/${item.from.id}`;
  return "/feed";
}

// one row: photo, "Aziz Karimov liked your post", time. New ones have a light blue background
export function NotificationItem({ item }: { item: Notification }) {
  return (
    <li>
      <Link href={linkFor(item)} className={cn("flex items-start gap-3 px-4 py-3 hover:bg-black/5", !item.read && "bg-primary-soft hover:bg-[#dcebfb]")}>
        {!item.read && <span className="mt-5 size-2 shrink-0 rounded-full bg-primary" aria-label="New" />}
        <Avatar user={item.from} />
        <p className="min-w-0 flex-1 pt-1">
          <span className="font-semibold">{fullName(item.from)}</span> {TEXT[item.type]}
        </p>
        <time dateTime={item.createdAt} title={new Date(item.createdAt).toLocaleString("en-GB")} className="shrink-0 pt-1 text-xs text-muted-foreground">
          {timeAgo(item.createdAt)}
        </time>
      </Link>
    </li>
  );
}
