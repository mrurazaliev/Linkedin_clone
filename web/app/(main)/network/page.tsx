import { ConnectionCard, PeopleYouMayKnow, RequestCard } from "@/features/network";
import { api } from "@/shared/api/server";
import type { Connection, UserCard } from "@/shared/api/types";
import { Card, CardTitle } from "@/shared/ui/card";

export const metadata = { title: "My Network" };

// left: "Manage my network" counts; right: invitations, people you may know, my connections
export default async function NetworkPage() {
  const [requests, suggestions, connections] = await Promise.all([
    api<Connection[]>("/api/connections/requests"),
    api<UserCard[]>("/api/users/suggestions"),
    api<Connection[]>("/api/connections"),
  ]);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[225px_1fr]">
      <Card className="p-4">
        <h1 className="text-base font-semibold">Manage my network</h1>
        <ul className="mt-2 space-y-1 text-muted-foreground">
          <li>
            <a href="#invitations" className="flex justify-between rounded px-1 py-1 hover:bg-black/5">
              Invitations <span>{requests.length}</span>
            </a>
          </li>
          <li>
            <a href="#connections" className="flex justify-between rounded px-1 py-1 hover:bg-black/5">
              Connections <span>{connections.length}</span>
            </a>
          </li>
        </ul>
      </Card>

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
