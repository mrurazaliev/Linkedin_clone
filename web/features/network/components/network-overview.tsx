"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/shared/ui/card";
import { CalendarIcon, ChevronDownIcon, GroupIcon, NewsletterIcon, PageIcon } from "@/shared/ui/icons";
import { cn } from "@/shared/lib/utils";
import { useT } from "@/shared/lib/i18n-client";

type Props = {
  invitesSent: number;
  connections: number;
  following: number;
  tab: string; // the open view of /network, to mark it
};

// the left card of /network, like LinkedIn's "Network overview": three big counts on top,
// then the other sections (we have none of them yet, so they show 0). "Show less" folds the rows away
export function NetworkOverview({ invitesSent, connections, following, tab }: Props) {
  const t = useT();
  const [open, setOpen] = useState(true);

  return (
    <Card className="overflow-hidden">
      <h1 className="px-4 pt-3 pb-2 text-base font-semibold">{t("Network overview")}</h1>
      <div className="grid grid-cols-3 border-b pb-3 text-center">
        <Count href="/network?tab=invitations&view=sent" value={invitesSent} label={t("Invites sent")} active={tab === "invitations"} />
        <Count href="/network?tab=connections" value={connections} label={t("Connections")} active={tab === "connections"} />
        <Count href="/network?tab=following" value={following} label={t("Following")} active={tab === "following"} />
      </div>

      {open && (
        <ul className="py-1 text-muted-foreground">
          <Row href="/network?tab=groups" Icon={GroupIcon} label={t("Groups")} active={tab === "groups"} />
          <Row href="/network?tab=events" Icon={CalendarIcon} label={t("Events")} active={tab === "events"} />
          <Row href="/network?tab=pages" Icon={PageIcon} label={t("Pages")} active={tab === "pages"} />
          <Row href="/network?tab=newsletters" Icon={NewsletterIcon} label={t("Newsletters")} active={tab === "newsletters"} />
        </ul>
      )}
      <button type="button" onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-center gap-1 border-t py-3 font-semibold text-muted-foreground hover:bg-black/5">
        {t(open ? "Show less" : "Show more")}
        <ChevronDownIcon className={cn("size-4 transition-transform", open && "rotate-180")} />
      </button>
    </Card>
  );
}

function Count({ href, value, label, active }: { href: string; value: number; label: string; active: boolean }) {
  return (
    <Link href={href} className="group px-1 py-1">
      <span className={cn("block text-lg font-semibold", active ? "text-primary" : "text-foreground")}>{value}</span>
      <span className="block text-xs text-muted-foreground group-hover:underline">{label}</span>
    </Link>
  );
}

type RowProps = { href: string; Icon: React.ComponentType<{ className?: string }>; label: string; active: boolean };

function Row({ href, Icon, label, active }: RowProps) {
  return (
    <li>
      <Link href={href} className={cn("flex items-center gap-3 px-4 py-2.5 font-semibold hover:bg-black/5", active && "text-foreground")}>
        <Icon className="size-6" />
        <span className="flex-1">{label}</span>
        <span>0</span>
      </Link>
    </li>
  );
}
