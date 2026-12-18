import Link from "next/link";
import type { UserCard } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { ConnectButton } from "./connect-button";

type Props = {
  people: UserCard[]; // from GET /api/users/suggestions
  // grid: big cards on /network; list: a narrow column (profile and feed sidebars)
  layout?: "grid" | "list";
};

// people with no connection with me yet, each with a Connect button
export function PeopleYouMayKnow({ people, layout = "grid" }: Props) {
  if (!people.length) return <p className="text-muted-foreground">No new people to suggest right now.</p>;

  if (layout === "list") {
    return (
      <ul className="divide-y">
        {people.map((person) => (
          <li key={person.id} className="flex gap-3 py-3">
            <Link href={`/profile/${person.id}`}><Avatar user={person} /></Link>
            <div className="min-w-0 flex-1">
              <Link href={`/profile/${person.id}`} className="block font-semibold hover:underline">{fullName(person)}</Link>
              <p className="line-clamp-2 text-muted-foreground">{person.headline}</p>
              <ConnectButton userId={person.id} className="mt-2 w-28" />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-2 md:grid-cols-3">
      {people.map((person) => (
        <li key={person.id} className="flex flex-col overflow-hidden rounded-lg text-center ring-1 ring-border">
          <div className="h-14 bg-[#a0b4b7]" />
          <Link href={`/profile/${person.id}`} className="-mt-10 flex flex-1 flex-col items-center px-3">
            <Avatar user={person} className="size-20 border-2 border-white text-xl" />
            <span className="mt-2 font-semibold hover:underline">{fullName(person)}</span>
            <span className="line-clamp-2 text-muted-foreground">{person.headline}</span>
          </Link>
          <ConnectButton userId={person.id} className="p-3" />
        </li>
      ))}
    </ul>
  );
}
