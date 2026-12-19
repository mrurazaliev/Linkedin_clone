"use client";

import { useState } from "react";
import Link from "next/link";
import type { Suggestion } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { CloseIcon } from "@/shared/ui/icons";
import { TooltipButton } from "@/shared/ui/tooltip-button";
import { ConnectButton } from "./connect-button";
import { Cover } from "@/shared/ui/cover";
import { countText, type Lang } from "@/shared/lib/i18n";
import { useLang } from "@/shared/lib/i18n-client";

type Props = {
  people: Suggestion[]; // from GET /api/users/suggestions
  // grid: big cards on /network; list: a narrow column (profile and feed sidebars)
  layout?: "grid" | "list";
};

function mutualText(lang: Lang, count = 0) {
  if (!count) return null;
  return countText(lang, count, "mutual connection", "mutual connections");
}

// people with no connection with me yet, each with a Connect button. × hides a card until the page loads again
export function PeopleYouMayKnow({ people, layout = "grid" }: Props) {
  const lang = useLang();
  const [hidden, setHidden] = useState<number[]>([]);
  const shown = people.filter((person) => !hidden.includes(person.id));
  if (!shown.length) return <p className="text-muted-foreground">No new people to suggest right now.</p>;

  if (layout === "list") {
    return (
      <ul className="divide-y">
        {shown.map((person) => (
          <li key={person.id} className="flex gap-3 py-3">
            <Link href={`/profile/${person.id}`}><Avatar user={person} /></Link>
            <div className="min-w-0 flex-1">
              <Link href={`/profile/${person.id}`} className="block font-semibold hover:underline">{fullName(person)}</Link>
              <p className="line-clamp-2 text-muted-foreground">{person.headline}</p>
              <ConnectButton userId={person.id} requestId={person.requestId} className="mt-2 w-28" />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
      {shown.map((person) => (
        <li key={person.id} className="relative flex flex-col overflow-hidden rounded-lg text-center ring-1 ring-border">
          <Cover seed={person.id} className="h-[62px]" />
          <TooltipButton label="Dismiss" onClick={() => setHidden([...hidden, person.id])}
            className="absolute top-2 right-2 bg-black/60 p-1 text-white hover:bg-black/80">
            <CloseIcon className="size-4" />
          </TooltipButton>
          <Link href={`/profile/${person.id}`} className="-mt-[52px] flex flex-1 flex-col items-center px-3">
            <Avatar user={person} className="size-[104px] border-2 border-white text-2xl" />
            <span className="mt-3 text-base font-semibold hover:underline">{fullName(person)}</span>
            <span className="line-clamp-2 text-muted-foreground">{person.headline}</span>
            {mutualText(lang, person.mutualCount) && <span className="mt-2 text-xs text-muted-foreground">{mutualText(lang, person.mutualCount)}</span>}
          </Link>
          <ConnectButton userId={person.id} requestId={person.requestId} className="p-3" />
        </li>
      ))}
    </ul>
  );
}
