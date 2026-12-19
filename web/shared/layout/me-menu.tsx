"use client";

import Link from "next/link";
import type { Me } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { ChevronDownIcon } from "@/shared/ui/icons";

// "Me ▾" (shadcn/ui DropdownMenu): my card, View profile, Sign out. Esc, click outside and arrow keys come with it
export function MeMenu({ user }: { user: Me }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-[52px] flex-col items-center justify-center text-muted-foreground outline-none hover:text-foreground data-[state=open]:text-foreground md:w-20 md:border-l md:border-border">
        <Avatar user={user} className="size-6 text-[10px]" />
        <span className="hidden items-center text-xs md:flex">Me <ChevronDownIcon className="size-4" /></span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-72 rounded-lg p-3 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]">
        <div className="flex gap-3">
          <Avatar user={user} className="size-14" />
          <div className="min-w-0">
            <p className="font-semibold">{fullName(user)}</p>
            <p className="text-sm text-muted-foreground">{user.headline}</p>
          </div>
        </div>
        <DropdownMenuItem asChild className="mt-3 justify-center rounded-full py-1 font-semibold text-primary ring-1 ring-primary focus:bg-primary-soft focus:text-primary">
          <Link href={`/profile/${user.id}`}>View profile</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="my-3" />
        {/* a plain link: /logout clears the cookie and goes to /login */}
        <DropdownMenuItem asChild className="text-muted-foreground">
          <a href="/logout">Sign out</a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
