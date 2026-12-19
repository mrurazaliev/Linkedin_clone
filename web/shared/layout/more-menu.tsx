"use client";

import Link from "next/link";
import { useT } from "@/shared/lib/i18n-client";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { CalendarIcon, CaretDownIcon, GroupIcon, MailIcon, MenuIcon, SearchIcon, UserIcon } from "@/shared/ui/icons";

// LinkedIn's "More ▾" after Notifications: shortcuts to the pages that don't fit in the bar
const ITEMS = [
  { href: "/search", label: "Search people", Icon: SearchIcon },
  { href: "/network?tab=invitations", label: "Invitations", Icon: MailIcon },
  { href: "/network?tab=following", label: "Following & followers", Icon: UserIcon },
  { href: "/network?tab=groups", label: "Groups", Icon: GroupIcon },
  { href: "/network?tab=events", label: "Events", Icon: CalendarIcon },
];

export function MoreMenu() {
  const t = useT();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="hidden h-[52px] w-20 flex-col items-center justify-center text-muted-foreground outline-none hover:text-foreground data-[state=open]:text-foreground lg:flex">
        <MenuIcon className="size-6" />
        <span className="flex items-center text-xs">{t("More")} <CaretDownIcon className="size-3" /></span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-lg py-2 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]">
        {ITEMS.map(({ href, label, Icon }) => (
          <DropdownMenuItem key={href} asChild className="gap-3 rounded-none px-4 py-2.5 font-semibold text-muted-foreground">
            <Link href={href}><Icon className="size-5" />{t(label)}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
