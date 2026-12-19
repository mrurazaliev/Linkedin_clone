"use client";

import Link from "next/link";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { CaretDownIcon, CheckIcon } from "@/shared/ui/icons";
import { cn } from "@/shared/lib/utils";
import { EMPLOYMENT_LABELS, JOB_TYPE_LABELS, LEVEL_LABELS, POSTED_LABELS, searchHref, type JobSearch } from "../filters";
import { useT } from "@/shared/lib/i18n-client";

type Props = { search: JobSearch; companies: string[] };

// LinkedIn's row of round filter pills over the results. Each choice is a link to the same search with that filter
// changed, so the page (a Server Component) filters again; a green pill = that filter is on
export function JobFilters({ search, companies }: Props) {
  const t = useT();
  const companyOptions = Object.fromEntries(companies.map((name) => [name, name]));

  return (
    <nav aria-label="Job filters" className="-mx-3 flex items-center gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      <Pill label={t("Date posted")} name="posted" options={POSTED_LABELS} search={search} />
      <Pill label={t("Company")} name="company" options={companyOptions} search={search} />
      <Pill label={t("Workplace type")} name="type" options={JOB_TYPE_LABELS} search={search} />
      <Pill label={t("Experience level")} name="level" options={LEVEL_LABELS} search={search} />
      <Pill label={t("Employment type")} name="employment" options={EMPLOYMENT_LABELS} search={search} />
      <Link href={searchHref(search, { few: search.few ? undefined : "1" })} aria-pressed={Boolean(search.few)}
        className={pillClass(Boolean(search.few))}>
        {t("Under 10 applicants")}
      </Link>
      {(search.posted || search.company || search.type || search.level || search.employment || search.few) && (
        <Link href={searchHref({ q: search.q, where: search.where, tracker: search.tracker })} className="px-2 font-semibold text-muted-foreground hover:underline">
          {t("Clear all")}
        </Link>
      )}
    </nav>
  );
}

function pillClass(on: boolean) {
  return cn(
    "flex h-8 shrink-0 items-center gap-1 rounded-full px-3 font-semibold whitespace-nowrap ring-1 ring-inset ring-black/60 hover:bg-black/5",
    on && "bg-success text-white ring-success hover:bg-success/90",
  );
}

type PillProps = { label: string; name: keyof JobSearch; options: Record<string, string>; search: JobSearch };

// one pill with a menu: "Any" turns the filter off, the rest turn it on
function Pill({ label, name, options, search }: PillProps) {
  const current = search[name];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={pillClass(Boolean(current))}>
        {current ? options[current] ?? label : label} <CaretDownIcon className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-52 rounded-lg py-2 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]">
        {[["", "Any"], ...Object.entries(options)].map(([value, text]) => (
          <DropdownMenuItem key={value} asChild className="justify-between rounded-none px-4 py-2 font-semibold">
            <Link href={searchHref(search, { [name]: value || undefined })}>
              {text}
              {(current ?? "") === value && <CheckIcon className="size-4 text-success" />}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
