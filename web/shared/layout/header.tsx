import Link from "next/link";
import type { Me } from "@/shared/api/types";
import { Logo } from "@/shared/ui/logo";
import { SearchIcon } from "@/shared/ui/icons";
import { NavLinks } from "./nav-links";
import { MeMenu } from "./me-menu";
import { MoreMenu } from "./more-menu";
import { BusinessMenu } from "./business-menu";

type Props = {
  user: Me;
  search?: React.ReactNode;
  badge?: React.ReactNode;
};

export function Header({ user, search, badge }: Props) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b bg-card">
        <div className="mx-auto flex h-[52px] max-w-[1128px] items-center gap-2 px-3">
          <Link href="/feed" aria-label="Home"><Logo /></Link>
          <div className="min-w-0 flex-1 md:max-w-[300px]">{search ?? <SearchPlaceholder />}</div>
          <NavLinks badge={badge} className="ml-auto hidden h-[52px] md:flex" />
          <MoreMenu />
          <div className="ml-auto md:ml-0"><MeMenu user={user} /></div>
          <BusinessMenu />
        </div>
      </header>
      <NavLinks badge={badge} className="fixed inset-x-0 bottom-0 z-30 h-14 border-t bg-card md:hidden" />
    </>
  );
}

function SearchPlaceholder() {
  return (
    <div className="flex h-[34px] items-center gap-2 rounded-full border border-muted-foreground/60 bg-card px-3 text-muted-foreground">
      <SearchIcon className="size-4 shrink-0" />
      <span className="truncate">Search</span>
    </div>
  );
}
