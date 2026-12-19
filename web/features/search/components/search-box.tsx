"use client";

import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";
import { SearchIcon } from "@/shared/ui/icons";

// the header search: a plain form that opens /search?q=…, so Enter works even before the page's JS loads.
// On the results page it shows what was searched
export function SearchBox() {
  const pathname = usePathname();
  const params = useSearchParams();
  const query = pathname === "/search" ? params.get("q") ?? "" : "";

  return (
    <Form action="/search" role="search" className="flex h-[34px] items-center gap-2 rounded-full border border-muted-foreground/60 bg-card px-3 focus-within:border-foreground focus-within:ring-1 focus-within:ring-foreground">
      <SearchIcon className="size-5 shrink-0 text-muted-foreground" />
      {/* key: a new search from the outside (back button, a link) refills the field */}
      <input
        key={query}
        name="q"
        type="search"
        defaultValue={query}
        placeholder="Search"
        aria-label="Search people by name or headline"
        className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
      />
    </Form>
  );
}
