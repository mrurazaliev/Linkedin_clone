import { ConnectionCard, PeopleYouMayKnow, RequestCard } from "@/features/network";
import { api } from "@/shared/api/server";
import type { Connection, Suggestion } from "@/shared/api/types";
import { Card, CardTitle } from "@/shared/ui/card";
import { SiteFooter } from "@/shared/layout/site-footer";
import { CalendarIcon, GroupIcon, HashIcon, MailIcon, NetworkIcon, NewsletterIcon, PageIcon, UserIcon } from "@/shared/ui/icons";

export const metadata = { title: "My Network" };

// left: "Manage my network" counts; right: invitations, people you may know, my connections
export default async function NetworkPage() {
  const [requests, suggestions, connections] = await Promise.all([
    api<Connection[]>("/api/connections/requests"),
    api<Suggestion[]>("/api/users/suggestions"),
    api<Connection[]>("/api/connections"),
  ]);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[300px_1fr]">
      <aside className="space-y-2 lg:sticky lg:top-[68px]">
        <Card className="overflow-hidden py-2">
          <h1 className="px-4 py-2 text-base font-semibold">Manage my network</h1>
          <ul className="text-muted-foreground">
            {/* the first two are ours; the rest are LinkedIn's sections we don't have yet, shown without a count */}
            <ManageRow href="#connections" Icon={NetworkIcon} label="Connections" count={connections.length} />
            <ManageRow href="#invitations" Icon={MailIcon} label="Invitations" count={requests.length} />
            <ManageRow Icon={UserIcon} label="Following & followers" />
            <ManageRow Icon={GroupIcon} label="Groups" />
            <ManageRow Icon={CalendarIcon} label="Events" />
            <ManageRow Icon={PageIcon} label="Pages" />
            <ManageRow Icon={NewsletterIcon} label="Newsletters" />
            <ManageRow Icon={HashIcon} label="Hashtags" />
          </ul>
        </Card>
        <SiteFooter />
      </aside>

      <div className="min-w-0 space-y-2">
        <Card id="invitations" className="p-4">
          <CardTitle className="text-base">Invitations ({requests.length})</CardTitle>
          {requests.length ? (
            <ul className="mt-1 divide-y">
              {requests.map((request) => <RequestCard key={request.id} request={request} />)}
            </ul>
          ) : (
            <p className="mt-2 text-muted-foreground">No pending invitations.</p>
          )}
        </Card>

        <Card className="p-4">
          <CardTitle className="mb-3 text-base">People you may know</CardTitle>
          <PeopleYouMayKnow people={suggestions} />
        </Card>

        <Card id="connections" className="p-4">
          <CardTitle className="text-base">My connections ({connections.length})</CardTitle>
          {connections.length ? (
            <ul className="mt-1 divide-y">
              {connections.map((connection) => <ConnectionCard key={connection.id} connection={connection} />)}
            </ul>
          ) : (
            <p className="mt-2 text-muted-foreground">No connections yet. Start with the people above.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

// one row of "Manage my network": icon, label, count on the right. Without href it is a LinkedIn section we don't have
function ManageRow({ href, Icon, label, count }: { href?: string; Icon: React.ComponentType<{ className?: string }>; label: string; count?: number }) {
  const inner = (
    <>
      <Icon className="size-6" />
      <span className="flex-1">{label}</span>
      {count !== undefined && <span>{count}</span>}
    </>
  );
  return (
    <li>
      {href ? (
        <a href={href} className="flex items-center gap-3 px-4 py-2.5 font-semibold hover:bg-black/5">{inner}</a>
      ) : (
        <span className="flex items-center gap-3 px-4 py-2.5 font-semibold">{inner}</span>
      )}
    </li>
  );
}
