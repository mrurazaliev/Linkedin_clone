"use client";

import Link from "next/link";
import type { Connection } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Button, buttonVariants } from "@/shared/ui/button";
import { removeConnection } from "../actions";
import { useT } from "@/shared/lib/i18n-client";

// one of my connections: open the profile, write to them, or remove them (asks first)
export function ConnectionCard({ connection }: { connection: Connection }) {
  const t = useT();
  const { user } = connection;

  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <Link href={`/profile/${user.id}`} className="flex min-w-60 flex-1 items-center gap-3">
        <Avatar user={user} className="size-14" />
        <span className="min-w-0">
          <span className="block font-semibold hover:underline">{fullName(user)}</span>
          <span className="block truncate text-muted-foreground">{user.headline}</span>
        </span>
      </Link>
      <div className="flex gap-2">
        <form
          action={removeConnection.bind(null, connection.id)}
          onSubmit={(event) => !confirm(`Remove ${fullName(user)} from your connections?`) && event.preventDefault()}
        >
          <Button type="submit" variant="ghost">{t("Remove")}</Button>
        </form>
        <Link href={`/messages?with=${user.id}`} className={buttonVariants({ variant: "outline" })}>{t("Message")}</Link>
      </div>
    </li>
  );
}
