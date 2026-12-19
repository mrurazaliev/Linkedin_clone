import Link from "next/link";
import { cn } from "@/shared/lib/utils";

// LinkedIn's green-underlined tabs under a card title ("Received / Sent", "Following / Followers"). Each tab is a link
export function Tabs({ tabs }: { tabs: { href: string; label: string; active: boolean }[] }) {
  return (
    <nav className="mt-2 flex border-b px-2">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href}
          className={cn("border-b-2 px-3 py-3 font-semibold", t.active ? "border-success text-success" : "border-transparent text-muted-foreground hover:bg-black/5")}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
