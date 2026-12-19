import Link from "next/link";
import type { Message, UserCard } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Avatar } from "@/shared/ui/avatar";

type Props = {
  message: Pick<Message, "text" | "imageUrl" | "createdAt" | "mine">;
  author: UserCard; // me or the other person
  first: boolean; // the first of a run of messages by the same person: shows photo, name and time
  sending?: boolean; // still on its way to the server
  showTime: boolean; // false on the server: it doesn't know the reader's time zone
};

// a post shared with "Send" comes as "/feed#post-12": show that part as a "View post" link
function withLinks(text: string) {
  return text.split(/(\/feed#post-\d+)/).map((part, i) =>
    /^\/feed#post-\d+$/.test(part) ? (
      <Link key={i} href={part} className="font-semibold text-primary underline">View post</Link>
    ) : (
      part
    ),
  );
}

export function timeText(createdAt: string) {
  return new Date(createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

// LinkedIn shows a chat as rows, not bubbles: photo, "Name · 9:52 PM", then the text.
// Messages that follow by the same person only add their text under it
export function MessageRow({ message, author, first, sending, showTime }: Props) {
  return (
    <div className={cn("flex gap-3 px-4", first ? "pt-3" : "pt-0.5", sending && "opacity-60")}>
      <div className="w-10 shrink-0">
        {first && <Link href={`/profile/${author.id}`}><Avatar user={author} className="size-10 text-sm" /></Link>}
      </div>
      <div className="min-w-0 flex-1">
        {first && (
          <p>
            <Link href={`/profile/${author.id}`} className="font-semibold hover:underline">{fullName(author)}</Link>
            <span className="text-xs text-muted-foreground"> · {sending ? "Sending…" : showTime ? timeText(message.createdAt) : ""}</span>
          </p>
        )}
        {message.text && <p className="break-words whitespace-pre-line">{withLinks(message.text)}</p>}
        {message.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- a picture from the user's computer as a data URL
          <img src={message.imageUrl} alt="Photo in the message" className="mt-1 max-h-72 max-w-full rounded-lg border" />
        )}
      </div>
    </div>
  );
}

// "TODAY", "YESTERDAY" or "SEP 24" between days
export function dayText(createdAt: string) {
  const day = new Date(createdAt);
  const today = new Date();
  const yesterday = new Date(Date.now() - 86_400_000);
  if (day.toDateString() === today.toDateString()) return "TODAY";
  if (day.toDateString() === yesterday.toDateString()) return "YESTERDAY";
  return day.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase();
}

export function DayLine({ createdAt }: { createdAt: string }) {
  return (
    <div className="flex items-center gap-3 px-4 pt-4 text-xs font-semibold text-muted-foreground" role="separator">
      <span className="h-px flex-1 bg-border" />
      {dayText(createdAt)}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
