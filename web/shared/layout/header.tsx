import Link from "next/link";
import type { Me } from "@/shared/api/types";
import { getT } from "@/shared/lib/i18n-server";
import { Logo } from "@/shared/ui/logo";
import { CaretDownIcon, GridIcon, PremiumIcon, SearchIcon } from "@/shared/ui/icons";
import { NavLinks } from "./nav-links";
import { MeMenu } from "./me-menu";
import { MoreMenu } from "./more-menu";

type Props = {
  user: Me;
  // two slots, so neither developer edits the rest of the header:
  search?: React.ReactNode; // Dev 1 (task 22): <SearchBox />
  badge?: React.ReactNode; //  Dev 2 (task 12): <UnreadBadge />
};

// LinkedIn header: logo + search on the left, nav on the right. On phones the nav moves to a bar at the bottom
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
          <BusinessLinks />
        </div>
      </header>
      <NavLinks badge={badge} className="fixed inset-x-0 bottom-0 z-30 h-14 border-t bg-card md:hidden" />
    </>
  );
}

// "For Business ▾" and "Try Premium" on the right of LinkedIn's header (wide screens only).
// We have no business or premium pages, so they are only shown
async function BusinessLinks() {
  const t = await getT();
  return (
    <div className="hidden h-[52px] items-center xl:flex">
      <span className="flex w-24 flex-col items-center justify-center border-l text-xs text-muted-foreground">
        <GridIcon className="size-6" />
        <span className="flex items-center">{t("For Business")} <CaretDownIcon className="size-3" /></span>
      </span>
      <span className="flex items-center gap-1.5 px-2 text-xs whitespace-nowrap text-[#915907]">
        <PremiumIcon className="size-5 shrink-0" />
        {t("Try Premium for $0")}
      </span>
    </div>
  );
}

// until task 22 puts the real search box in the slot
function SearchPlaceholder() {
  return (
    <div className="flex h-[34px] items-center gap-2 rounded-full border border-muted-foreground/60 bg-card px-3 text-muted-foreground">
      <SearchIcon className="size-4 shrink-0" />
      <span className="truncate">Search</span>
    </div>
  );
}
