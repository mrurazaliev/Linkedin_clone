"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/shared/lib/i18n-client";
import { cn } from "@/shared/lib/utils";
import {
  BellIcon, BellSolidIcon, HomeIcon, HomeSolidIcon, JobsIcon, JobsSolidIcon,
  MessageIcon, MessageSolidIcon, NetworkIcon, NetworkSolidIcon,
} from "@/shared/ui/icons";

// each link has a line icon and a solid one: LinkedIn fills the icon of the page you are on
const LINKS = [
  { href: "/feed", label: "Home", Icon: HomeIcon, ActiveIcon: HomeSolidIcon },
  { href: "/network", label: "Network", Icon: NetworkIcon, ActiveIcon: NetworkSolidIcon },
  { href: "/jobs", label: "Jobs", Icon: JobsIcon, ActiveIcon: JobsSolidIcon },
  { href: "/messages", label: "Messaging", Icon: MessageIcon, ActiveIcon: MessageSolidIcon },
  { href: "/notifications", label: "Notifications", Icon: BellIcon, ActiveIcon: BellSolidIcon },
];

// icon over label, the active one dark and solid with a line under it. `badge` sits on the Notifications icon
export function NavLinks({ badge, className }: { badge?: React.ReactNode; className?: string }) {
  const pathname = usePathname();
  const t = useT();

  return (
    <nav className={cn("flex", className)}>
      {LINKS.map(({ href, label, Icon, ActiveIcon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        const Shown = active ? ActiveIcon : Icon;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex flex-1 flex-col items-center justify-center px-1 text-muted-foreground hover:text-foreground md:w-20 md:flex-none",
              active && "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-foreground",
            )}
          >
            <span className="relative">
              <Shown className="size-6" />
              {href === "/notifications" && badge && <span className="absolute -top-1 -right-2">{badge}</span>}
            </span>
            <span className="text-[11px] md:text-xs">{t(label)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
