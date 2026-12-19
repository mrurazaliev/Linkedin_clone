import Link from "next/link";
import type { Notification } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Avatar } from "@/shared/ui/avatar";
import { NotificationMenu } from "./notification-menu";
import { getLang } from "@/shared/lib/i18n-server";
import { countText, translate } from "@/shared/lib/i18n";
import { TimeAgo } from "@/shared/ui/time-ago";

const TEXT = {
  like: "reacted to your post",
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

// one row like LinkedIn's: blue dot and light blue background while new, photo,
// "Aziz Karimov commented on your post: “Started a…”", "3 reactions • 2 comments", time and "…" on the right
export async function NotificationItem({ item }: { item: Notification }) {
  const lang = await getLang();
  const t = (text: string) => translate(lang, text);
  return (
    <li className={cn("relative flex items-start gap-3 py-3 pr-3 pl-6 hover:bg-black/5", !item.read && "bg-primary-soft hover:bg-[#dcebfb]")}>
      {!item.read && <span className="absolute top-8 left-2 size-2 rounded-full bg-primary" aria-label="New" />}
      <Link href={`/profile/${item.from.id}`} className="shrink-0"><Avatar user={item.from} className="size-14" /></Link>

      <div className="min-w-0 flex-1 pt-1">
        <Link href={linkFor(item)} className="block hover:underline">
          <span className="font-semibold">{fullName(item.from)}</span> {t(TEXT[item.type])}
          {item.post?.text && <>: “{item.post.text}{item.post.text.length >= 120 && "…"}”</>}
        </Link>
        {item.post && (item.post.likesCount > 0 || item.post.commentsCount > 0) && (
          <p className="mt-1 text-muted-foreground">
            {countText(lang, item.post.likesCount, "reaction", "reactions")} • {countText(lang, item.post.commentsCount, "comment", "comments")}
          </p>
        )}
        {item.type === "request" && (
          <Link href="/network" className="mt-2 inline-flex h-8 items-center rounded-full px-4 font-semibold text-primary ring-1 ring-primary ring-inset hover:bg-primary-soft hover:ring-2">
            {t("View invitation")}
          </Link>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        <time dateTime={item.createdAt} title={new Date(item.createdAt).toLocaleString("en-GB")} className="pt-1 text-xs text-muted-foreground">
          <TimeAgo iso={item.createdAt} />
        </time>
        <NotificationMenu id={item.id} />
      </div>
    </li>
  );
}
