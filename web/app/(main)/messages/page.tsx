import { ChatWindow, ConversationList } from "@/features/messages";
import { api, apiOrNull } from "@/shared/api/server";
import type { Chat, Conversation, UserCard } from "@/shared/api/types";
import { Card } from "@/shared/ui/card";
import { cn } from "@/shared/lib/utils";

type Props = { searchParams: Promise<{ with?: string }> };

// one card: conversations on the left (1/3), the open chat on the right (2/3).
// ?with=<userId> opens that chat; the profile's "Message" button links here.
// On phones only one of them shows: the list, or the chat with a back arrow.
export default async function MessagesPage({ searchParams }: Props) {
  const withId = Number((await searchParams).with) || null;

  const conversations = await api<Conversation[]>("/api/conversations");
  // the person of the open chat (also someone I have never written to) and the messages with them
  const [user, chat] = withId
    ? await Promise.all([apiOrNull<UserCard>(`/api/users/${withId}`), apiOrNull<Chat>(`/api/conversations/${withId}/messages`)])
    : [null, null];
  const open = user && chat;

  return (
    <Card className="mx-auto flex h-[calc(100dvh-10rem)] min-h-[420px] max-w-[1128px] overflow-hidden md:h-[calc(100dvh-6.5rem)]">
      <section className={cn("w-full overflow-y-auto border-r md:block md:w-1/3", withId && "hidden")}>
        <h1 className="sticky top-0 z-10 border-b bg-card px-4 py-3 text-base font-semibold">Messaging</h1>
        <ConversationList initial={conversations} activeId={withId ?? undefined} />
      </section>

      <section className={cn("min-w-0 flex-1 md:flex md:flex-col", !withId && "hidden")}>
        {open ? (
          // key: a new chat starts with its own state and its own timer
          <ChatWindow key={user.id} user={user} initial={chat} />
        ) : (
          <p className="m-auto p-6 text-center text-muted-foreground">
            {withId ? "This person doesn't exist." : "Choose a conversation to start messaging."}
          </p>
        )}
      </section>
    </Card>
  );
}
