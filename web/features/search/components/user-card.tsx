import Link from "next/link";
import type { UserCard as Person } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";

// one person in a list: photo, name and headline open the profile; `action` is the button on the right
export function UserCard({ user, action }: { user: Person; action?: React.ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <Link href={`/profile/${user.id}`} className="flex min-w-60 flex-1 items-center gap-3">
        <Avatar user={user} className="size-14" />
        <span className="min-w-0">
          <span className="block text-base font-semibold hover:underline">{fullName(user)}</span>
          <span className="block text-muted-foreground">{user.headline}</span>
        </span>
      </Link>
      {action}
    </li>
  );
}
