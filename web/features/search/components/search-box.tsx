"use client";

import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";
import { useT } from "@/shared/lib/i18n-client";
import { SearchIcon } from "@/shared/ui/icons";

export function SearchBox() {
  const pathname = usePathname();
  const t = useT();
  const params = useSearchParams();
  const onJobs = pathname.startsWith("/jobs");
  const query = pathname === "/search" || onJobs ? params.get("q") ?? "" : "";

  return (
    <Form action={onJobs ? "/jobs" : "/search"} role="search" className="flex h-[34px] items-center gap-2 rounded-full border border-muted-foreground/60 bg-card px-3 focus-within:border-foreground focus-within:ring-1 focus-within:ring-foreground">
      <SearchIcon className="size-5 shrink-0 text-muted-foreground" />
      <input
        key={`${onJobs}-${query}`}
        name="q"
        type="search"
        defaultValue={query}
        placeholder={t(onJobs ? "Describe the job you want" : "Search")}
        aria-label={onJobs ? "Search jobs by title, company or city" : "Search people by name or headline"}
        className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
      />
    </Form>
  );
}
