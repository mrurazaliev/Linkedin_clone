"use client";

import Link from "next/link";
import type { Me } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { useT } from "@/shared/lib/i18n-client";
import { Avatar } from "@/shared/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { ChevronDownIcon, ChevronRightIcon, GlobeIcon, SettingsIcon } from "@/shared/ui/icons";

// "Me ▾" like LinkedIn's: my card (opens my profile), Job tracker, Settings & Privacy, Language, Sign out.
// shadcn/ui DropdownMenu: Esc, click outside and arrow keys come with it
export function MeMenu({ user }: { user: Me }) {
  const t = useT();
  const row = "gap-3 rounded-none px-2 py-2.5 text-base font-semibold text-muted-foreground";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-[52px] flex-col items-center justify-center text-muted-foreground outline-none hover:text-foreground data-[state=open]:text-foreground md:w-20 md:border-l md:border-border">
        <Avatar user={user} className="size-7 text-[10px]" />
        <span className="hidden items-center text-xs md:flex">{t("Me")} <ChevronDownIcon className="size-4" /></span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 rounded-lg p-3 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]">
        <DropdownMenuItem asChild className="gap-3 rounded-lg p-3 ring-1 ring-border">
          <Link href={`/profile/${user.id}`}>
            <Avatar user={user} className="size-12" />
            <span className="min-w-0 flex-1">
              <span className="block text-base font-semibold">{fullName(user)}</span>
              <span className="line-clamp-2 block text-sm text-muted-foreground">{user.headline}</span>
            </span>
            <ChevronRightIcon className="size-5 text-muted-foreground" />
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="mt-2 justify-between rounded-lg p-3 text-base font-semibold ring-1 ring-border">
          <Link href="/jobs?tracker=1">{t("Job tracker")} <ChevronRightIcon className="size-5 text-muted-foreground" /></Link>
        </DropdownMenuItem>
        <div className="mt-2">
          <DropdownMenuItem asChild className={row}>
            <Link href="/settings"><SettingsIcon className="size-6" /> {t("Settings & Privacy")}</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className={row}>
            <Link href="/settings?section=language"><GlobeIcon className="size-6" /> {t("Language")}</Link>
          </DropdownMenuItem>
        </div>
        <DropdownMenuSeparator className="my-2" />
        {/* a plain link: /logout clears the cookies and goes to /login */}
        <DropdownMenuItem asChild className="rounded-none px-2 py-2 text-base text-muted-foreground">
          <a href="/logout">{t("Sign out")}</a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
