"use client";

import Link from "next/link";
import { useT } from "@/shared/lib/i18n-client";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { BookmarkIcon, CaretDownIcon, GridIcon, JobsIcon, ListIcon, MessageIcon, SearchIcon, UserIcon } from "@/shared/ui/icons";

// LinkedIn's "For Business ▾": "My apps" and tools for hiring. Every item opens a page we really have
const APPS = [
  { href: "/jobs", label: "Jobs", Icon: JobsIcon },
  { href: "/jobs?tracker=1", label: "Job tracker", Icon: ListIcon },
  { href: "/jobs?all=1", label: "All jobs", Icon: BookmarkIcon },
  { href: "/messages", label: "Messaging", Icon: MessageIcon },
];
const HIRING = [
  { href: "/search?type=people", label: "Find people to hire", Icon: SearchIcon },
  { href: "/network?tab=connections", label: "Your connections", Icon: UserIcon },
];

export function BusinessMenu() {
  const t = useT();
  const item = ({ href, label, Icon }: (typeof APPS)[number]) => (
    <DropdownMenuItem key={href} asChild className="gap-3 rounded-none px-4 py-2.5 font-semibold text-muted-foreground">
      <Link href={href}><Icon className="size-5" />{t(label)}</Link>
    </DropdownMenuItem>
  );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="hidden h-[52px] w-24 flex-col items-center justify-center border-l text-xs text-muted-foreground outline-none hover:text-foreground data-[state=open]:text-foreground xl:flex">
        <GridIcon className="size-6" />
        <span className="flex items-center">{t("For Business")} <CaretDownIcon className="size-3" /></span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-lg py-2 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]">
        <DropdownMenuLabel className="px-4 text-base font-semibold">{t("My apps")}</DropdownMenuLabel>
        {APPS.map(item)}
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="px-4 text-base font-semibold">{t("Hire on Linkup")}</DropdownMenuLabel>
        {HIRING.map(item)}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
