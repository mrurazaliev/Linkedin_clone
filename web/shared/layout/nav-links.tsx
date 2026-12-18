"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/shared/lib/utils";
import { BellIcon, HomeIcon, JobsIcon, MessageIcon, NetworkIcon } from "@/shared/ui/icons";

const LINKS = [
  { href: "/feed", label: "Home", Icon: HomeIcon },
  { href: "/network", label: "My Network", Icon: NetworkIcon },
  { href: "/jobs", label: "Jobs", Icon: JobsIcon },
  { href: "/messages", label: "Messaging", Icon: MessageIcon },
  { href: "/notifications", label: "Notifications", Icon: BellIcon },
];

// icon over label, the active one dark with a line under it. `badge` sits on the Notifications icon
export function NavLinks({ badge, className }: { badge?: React.ReactNode; className?: string }) {
  const pathname = usePathname();

  return (
    <nav className={cn("flex", className)}>
      {LINKS.map(({ href, label, Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "relative flex flex-1 flex-col items-center justify-center px-1 text-muted-foreground hover:text-foreground md:w-20 md:flex-none",
              active && "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-foreground",
            )}
          >
            <span className="relative">
              <Icon className="size-6" />
              {href === "/notifications" && badge && <span className="absolute -top-1 -right-2">{badge}</span>}
            </span>
            <span className="text-[11px] md:text-xs">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
