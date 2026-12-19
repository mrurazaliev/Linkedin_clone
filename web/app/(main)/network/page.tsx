import Link from "next/link";
import { ConnectionCard, NetworkOverview, PeopleYouMayKnow, RequestCard, SentCard } from "@/features/network";
import { FollowButton } from "@/features/posts";
import { api } from "@/shared/api/server";
import type { Connection, Follows, Suggestion, UserCard } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Avatar } from "@/shared/ui/avatar";
import { Card, CardTitle } from "@/shared/ui/card";
import { SiteFooter } from "@/shared/layout/site-footer";
import { CalendarIcon, GroupIcon, NewsletterIcon, PageIcon } from "@/shared/ui/icons";

export const metadata = { title: "My Network" };

type Props = { searchParams: Promise<{ tab?: string; view?: string }> };

// LinkedIn's /mynetwork: "Network overview" on the left; on the right the view picked there
// (?tab=connections | invitations | following | groups | events | pages | newsletters), or by default
// invitations + people you may know
export default async function NetworkPage({ searchParams }: Props) {
  const { tab = "grow", view } = await searchParams;
  const [requests, sent, suggestions, connections, follows] = await Promise.all([
    api<Connection[]>("/api/connections/requests"),
    api<Connection[]>("/api/connections/sent"),
    api<Suggestion[]>("/api/users/suggestions"),
    api<Connection[]>("/api/connections"),
    api<Follows>("/api/follows"),
  ]);

  let main;
  if (tab === "connections") main = <ConnectionsView connections={connections} />;
  else if (tab === "invitations") main = <InvitationsView requests={requests} sent={sent} view={view} />;
  else if (tab === "following") main = <FollowingView follows={follows} view={view} />;
  else if (EMPTY_SECTIONS[tab]) main = <EmptySection tab={tab} />;
  else main = <GrowView requests={requests} suggestions={suggestions} />;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[300px_1fr]">
      <aside className="space-y-2 lg:sticky lg:top-[68px]">
        <NetworkOverview invitesSent={sent.length} connections={connections.length} following={follows.following.length} tab={tab} />
        <div className="hidden lg:block"><SiteFooter /></div>
      </aside>
      <div className="min-w-0 space-y-2">{main}</div>
    </div>
  );
}

// default view: a short invitations card, then the suggestions grid
function GrowView({ requests, suggestions }: { requests: Connection[]; suggestions: Suggestion[] }) {
  return (
    <>
      <Card className="p-4">
        {requests.length ? (
          <>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Invitations ({requests.length})</CardTitle>
              <Link href="/network?tab=invitations" className="font-semibold text-muted-foreground hover:underline">Show all</Link>
            </div>
            <ul className="mt-1 divide-y">
              {requests.slice(0, 3).map((request) => <RequestCard key={request.id} request={request} />)}
            </ul>
          </>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground">No pending invitations</p>
            <Link href="/network?tab=invitations" className="font-semibold text-muted-foreground hover:underline">Manage</Link>
          </div>
        )}
      </Card>

      <Card className="p-4">
        <CardTitle className="mb-3 text-base font-normal">People you may know based on your recent activity</CardTitle>
        <PeopleYouMayKnow people={suggestions} />
      </Card>
    </>
  );
}

function ConnectionsView({ connections }: { connections: Connection[] }) {
  return (
    <Card>
      <CardTitle className="border-b p-4 text-base">{connections.length} connection{connections.length === 1 ? "" : "s"}</CardTitle>
      {connections.length ? (
        <ul className="divide-y px-4">
          {connections.map((connection) => <ConnectionCard key={connection.id} connection={connection} />)}
        </ul>
      ) : (
        <Empty text="No connections yet." action={{ href: "/network", label: "Find people you know" }} />
      )}
    </Card>
  );
}

// "Received" (Ignore / Accept) and "Sent" (Withdraw) tabs, like LinkedIn's Manage invitations
function InvitationsView({ requests, sent, view }: { requests: Connection[]; sent: Connection[]; view?: string }) {
  const showSent = view === "sent";
  return (
    <Card>
      <CardTitle className="p-4 pb-0 text-base">Manage invitations</CardTitle>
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
          <Empty text="No sent invitations." action={{ href: "/network", label: "Find people to connect with" }} />
        )
      ) : requests.length ? (
        <ul className="divide-y px-4">{requests.map((request) => <RequestCard key={request.id} request={request} />)}</ul>
      ) : (
        <Empty text="No pending invitations." />
      )}
    </Card>
  );
}

// "Following" and "Followers": a follow is one way, so each person has a Follow / Following button
function FollowingView({ follows, view }: { follows: Follows; view?: string }) {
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
        <Empty
          text={showFollowers ? "No one follows you yet." : "You don’t follow anyone yet. Press “+ Follow” on a post in the feed."}
          action={showFollowers ? undefined : { href: "/feed", label: "Go to feed" }}
        />
      )}
    </Card>
  );
}

// sections LinkedIn has and we don't build (no data behind them): a friendly empty state
const EMPTY_SECTIONS: Record<string, { title: string; text: string; Icon: React.ComponentType<{ className?: string }> }> = {
  groups: { title: "Groups", text: "You haven’t joined any groups yet.", Icon: GroupIcon },
  events: { title: "Events", text: "No upcoming events.", Icon: CalendarIcon },
  pages: { title: "Pages", text: "You don’t follow any pages yet.", Icon: PageIcon },
  newsletters: { title: "Newsletters", text: "You aren’t subscribed to any newsletters yet.", Icon: NewsletterIcon },
};

function EmptySection({ tab }: { tab: string }) {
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

function Tabs({ tabs }: { tabs: { href: string; label: string; active: boolean }[] }) {
  return (
    <nav className="mt-2 flex border-b px-2">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href}
          className={cn("border-b-2 px-3 py-3 font-semibold", t.active ? "border-success text-success" : "border-transparent text-muted-foreground hover:bg-black/5")}>
          {t.label}
        </Link>
      ))}
    </nav>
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

function Empty({ text, action }: { text: string; action?: { href: string; label: string } }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
      <p className="text-muted-foreground">{text}</p>
      {action && <Link href={action.href} className="rounded-full border border-primary px-4 py-1.5 font-semibold text-primary hover:bg-primary-soft">{action.label}</Link>}
    </div>
  );
}
