import Link from "next/link";
import type { Connection, Follows, Suggestion, UserCard } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Card, CardTitle } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { CalendarIcon, GroupIcon, NewsletterIcon, PageIcon } from "@/shared/ui/icons";
import { Tabs } from "@/shared/ui/tabs";
import { ConnectionCard } from "./connection-card";
import { FollowButton } from "./follow-button";
import { PeopleYouMayKnow } from "./people-you-may-know";
import { RequestCard } from "./request-card";
import { SentCard } from "./sent-card";
import { getT } from "@/shared/lib/i18n-server";

// the right side of /network, one view per ?tab=

// default view: a short invitations card, then the suggestions grid
export async function GrowView({ requests, suggestions }: { requests: Connection[]; suggestions: Suggestion[] }) {
  const t = await getT();
  return (
    <>
      <Card className="p-4">
        {requests.length ? (
          <>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Invitations ({requests.length})</CardTitle>
              <Link href="/network?tab=invitations" className="font-semibold text-muted-foreground hover:underline">{t("Show all")}</Link>
            </div>
            <ul className="mt-1 divide-y">
              {requests.slice(0, 3).map((request) => <RequestCard key={request.id} request={request} />)}
            </ul>
          </>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground">{t("No pending invitations")}</p>
            <Link href="/network?tab=invitations" className="font-semibold text-muted-foreground hover:underline">{t("Manage")}</Link>
          </div>
        )}
      </Card>

      <Card className="p-4">
        <CardTitle className="mb-3 text-base font-normal">{t("People you may know based on your recent activity")}</CardTitle>
        <PeopleYouMayKnow people={suggestions} />
      </Card>
    </>
  );
}

export async function ConnectionsView({ connections }: { connections: Connection[] }) {
  const t = await getT();
  return (
    <Card>
      <CardTitle className="border-b p-4 text-base">{connections.length} {t(connections.length === 1 ? "connection" : "connections")}</CardTitle>
      {connections.length ? (
        <ul className="divide-y px-4">
          {connections.map((connection) => <ConnectionCard key={connection.id} connection={connection} />)}
        </ul>
      ) : (
        <EmptyState text="No connections yet." action={{ href: "/network", label: "Find people you know" }} />
      )}
    </Card>
  );
}

// "Received" (Ignore / Accept) and "Sent" (Withdraw) tabs, like LinkedIn's Manage invitations
export async function InvitationsView({ requests, sent, view }: { requests: Connection[]; sent: Connection[]; view?: string }) {
  const t = await getT();
  const showSent = view === "sent";
  return (
    <Card>
      <CardTitle className="p-4 pb-0 text-base">{t("Manage invitations")}</CardTitle>
      <Tabs
        tabs={[
          { href: "/network?tab=invitations", label: `Received (${requests.length})`, active: !showSent },
          { href: "/network?tab=invitations&view=sent", label: `Sent (${sent.length})`, active: showSent },
        ]}
      />
      {showSent ? (
        sent.length ? (
          <ul className="divide-y px-4">{sent.map((request) => <SentCard key={request.id} request={request} />)}</ul>
        ) : (
          <EmptyState text="No sent invitations." action={{ href: "/network", label: "Find people to connect with" }} />
        )
      ) : requests.length ? (
        <ul className="divide-y px-4">{requests.map((request) => <RequestCard key={request.id} request={request} />)}</ul>
      ) : (
        <EmptyState text="No pending invitations." />
      )}
    </Card>
  );
}

// "Following" and "Followers": a follow is one way, so each person has a Follow / Following button
export function FollowingView({ follows, view }: { follows: Follows; view?: string }) {
  const showFollowers = view === "followers";
  const people = showFollowers ? follows.followers : follows.following;
  const followingIds = follows.following.map((person) => person.id);

  return (
    <Card>
      <CardTitle className="p-4 pb-0 text-base">Following &amp; followers</CardTitle>
      <Tabs
        tabs={[
          { href: "/network?tab=following", label: `Following (${follows.following.length})`, active: !showFollowers },
          { href: "/network?tab=following&view=followers", label: `Followers (${follows.followers.length})`, active: showFollowers },
        ]}
      />
      {people.length ? (
        <ul className="divide-y px-4">
          {people.map((person) => (
            <PersonRow key={person.id} person={person}>
              <FollowButton userId={person.id} following={followingIds.includes(person.id)} />
            </PersonRow>
          ))}
        </ul>
      ) : (
        <EmptyState
          text={showFollowers ? "No one follows you yet." : "You don’t follow anyone yet. Press “+ Follow” on a post in the feed."}
          action={showFollowers ? undefined : { href: "/feed", label: "Go to feed" }}
        />
      )}
    </Card>
  );
}

// sections LinkedIn has and we don't build (no data behind them): a friendly empty state
export const EMPTY_SECTIONS: Record<string, { title: string; text: string; Icon: React.ComponentType<{ className?: string }> }> = {
  groups: { title: "Groups", text: "You haven’t joined any groups yet.", Icon: GroupIcon },
  events: { title: "Events", text: "No upcoming events.", Icon: CalendarIcon },
  pages: { title: "Pages", text: "You don’t follow any pages yet.", Icon: PageIcon },
  newsletters: { title: "Newsletters", text: "You aren’t subscribed to any newsletters yet.", Icon: NewsletterIcon },
};

export function EmptySection({ tab }: { tab: string }) {
  const { title, text, Icon } = EMPTY_SECTIONS[tab];
  return (
    <Card>
      <CardTitle className="border-b p-4 text-base">{title}</CardTitle>
      <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
        <Icon className="size-12 text-muted-foreground" />
        <p className="text-muted-foreground">{text}</p>
      </div>
    </Card>
  );
}

function PersonRow({ person, children }: { person: UserCard; children: React.ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <Link href={`/profile/${person.id}`} className="flex min-w-60 flex-1 items-center gap-3">
        <Avatar user={person} className="size-14" />
        <span className="min-w-0">
          <span className="block font-semibold hover:underline">{fullName(person)}</span>
          <span className="block truncate text-muted-foreground">{person.headline}</span>
        </span>
      </Link>
      {children}
    </li>
  );
}
