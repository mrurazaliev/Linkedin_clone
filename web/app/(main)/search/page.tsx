import Link from "next/link";
import { UserCard } from "@/features/search";
import { api } from "@/shared/api/server";
import type { Connection, UserCard as Person } from "@/shared/api/types";
import { buttonVariants } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";

export const metadata = { title: "Search" };

// /search?q=dev: the API matches the name or the headline; an empty query asks for one instead of listing everyone
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const query = ((await searchParams).q ?? "").trim();

  if (!query) {
    return (
      <Card className="mx-auto max-w-[804px] p-6">
        <CardTitle className="text-base">Search for people</CardTitle>
        <p className="mt-1 text-muted-foreground">Type a name or a job title in the search box at the top, for example “developer”.</p>
      </Card>
    );
  }

  const [people, connections] = await Promise.all([
    api<Person[]>(`/api/users/search?q=${encodeURIComponent(query)}`),
    api<Connection[]>("/api/connections"),
  ]);
  // people I'm connected with get "Message", everyone else "View profile" (Connect is on the profile)
  const connectedIds = new Set(connections.map((connection) => connection.user.id));

  return (
    <Card className="mx-auto max-w-[804px] p-4">
      <CardTitle className="text-base">
        {people.length ? `People · ${people.length} result${people.length === 1 ? "" : "s"} for “${query}”` : "People"}
      </CardTitle>
      {people.length ? (
        <ul className="mt-1 divide-y">
          {people.map((person) => (
            <UserCard
              key={person.id}
              user={person}
              action={
                connectedIds.has(person.id) ? (
                  <Link href={`/messages?with=${person.id}`} className={buttonVariants({ variant: "outline" })}>Message</Link>
                ) : (
                  <Link href={`/profile/${person.id}`} className={buttonVariants({ variant: "outline" })}>View profile</Link>
                )
              }
            />
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-muted-foreground">No results for “{query}”. Try a shorter name or another job title.</p>
      )}
    </Card>
  );
}
