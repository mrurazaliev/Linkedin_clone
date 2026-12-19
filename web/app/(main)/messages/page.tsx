import { requireUser } from "@/features/auth";
import { ChatWindow, ConversationList } from "@/features/messages";
import { api, apiOrNull } from "@/shared/api/server";
import type { Chat, Conversation, UserCard } from "@/shared/api/types";
import { Card } from "@/shared/ui/card";
import { cn } from "@/shared/lib/utils";
import { MessageIcon } from "@/shared/ui/icons";
import { getT } from "@/shared/lib/i18n-server";
import Link from "next/link";

type Props = { searchParams: Promise<{ with?: string }> };

// one card: conversations on the left (1/3), the open chat on the right (2/3).
// ?with=<userId> opens that chat; the profile's "Message" button links here.
// On phones only one of them shows: the list, or the chat with a back arrow.
export default async function MessagesPage({ searchParams }: Props) {
  const withId = Number((await searchParams).with) || null;
  const me = await requireUser();
  const t = await getT();

  const conversations = await api<Conversation[]>("/api/conversations");
  // the person of the open chat (also someone I have never written to) and the messages with them
  const [user, chat] = withId
    ? await Promise.all([apiOrNull<UserCard>(`/api/users/${withId}`), apiOrNull<Chat>(`/api/conversations/${withId}/messages`)])
    : [null, null];
  const open = user && chat;

  return (
    <Card className="mx-auto flex h-[calc(100dvh-10rem)] min-h-[420px] max-w-[1128px] overflow-hidden md:h-[calc(100dvh-6.5rem)]">
      <section className={cn("w-full overflow-y-auto border-r md:block md:w-1/3", withId && "hidden")}>
        <ConversationList initial={conversations} activeId={withId ?? undefined} />
      </section>

      <section className={cn("min-w-0 flex-1 md:flex md:flex-col", !withId && "hidden")}>
        {open ? (
          // key: a new chat starts with its own state and its own timer
          <ChatWindow key={user.id} user={user} me={me} initial={chat} />
        ) : (
          // the empty right side: what to do next, not just grey text
          <div className="m-auto flex max-w-[320px] flex-col items-center gap-3 p-6 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
              <MessageIcon className="size-8" />
            </span>
            <p className="text-base font-semibold">{withId ? t("This person doesn’t exist") : t("Select a conversation")}</p>
            <p className="text-muted-foreground">{t("Pick a chat on the left, or start one with a connection.")}</p>
            <Link href="/network?tab=connections" className="rounded-full border border-primary px-4 py-1.5 font-semibold text-primary hover:bg-primary-soft">
              {t("Message a connection")}
            </Link>
          </div>
        )}
      </section>
    </Card>
  );
}
