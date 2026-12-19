import {
  ConnectionsView, EMPTY_SECTIONS, EmptySection, FollowingView, GrowView, InvitationsView, NetworkOverview,
} from "@/features/network";
import { api } from "@/shared/api/server";
import type { Connection, Follows, Suggestion } from "@/shared/api/types";
import { SiteFooter } from "@/shared/layout/site-footer";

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
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[300px_1fr]">
      <aside className="space-y-2 lg:sticky lg:top-[68px]">
        <NetworkOverview invitesSent={sent.length} connections={connections.length} following={follows.following.length} tab={tab} />
        <div className="hidden lg:block"><SiteFooter /></div>
      </aside>
      <div className="min-w-0 space-y-2">{main}</div>
    </div>
  );
}
