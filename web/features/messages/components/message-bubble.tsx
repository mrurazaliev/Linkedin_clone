import Link from "next/link";
import type { Message } from "@/shared/api/types";
import { cn } from "@/shared/lib/utils";

type Props = {
  message: Pick<Message, "text" | "createdAt" | "mine">;
  sending?: boolean; // still on its way to the server
  showTime: boolean; // false on the server: it doesn't know the reader's time zone
};

// a post shared with "Send" comes as "/feed#post-12": show that word as a link, the rest as plain text
function withLinks(text: string, mine: boolean) {
  return text.split(/(\/feed#post-\d+)/).map((part, i) =>
    /^\/feed#post-\d+$/.test(part) ? (
      <Link key={i} href={part} className={cn("font-semibold underline", mine ? "text-white" : "text-primary")}>View post</Link>
    ) : (
      part
    ),
  );
}

// mine on the right in blue, theirs on the left in grey (ТЗ 3.7)
export function MessageBubble({ message, sending, showTime }: Props) {
  const time = showTime ? new Date(message.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "\u00a0";

  return (
    <div className={cn("flex", message.mine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-3 py-2 break-words whitespace-pre-line",
          message.mine ? "rounded-br-sm bg-primary text-white" : "rounded-bl-sm bg-muted",
          sending && "opacity-60",
        )}
      >
        {withLinks(message.text, message.mine)}
        <span className={cn("mt-0.5 block text-right text-[11px]", message.mine ? "text-white/75" : "text-muted-foreground")}>
          {sending ? "Sending…" : time}
        </span>
      </div>
    </div>
  );
}
