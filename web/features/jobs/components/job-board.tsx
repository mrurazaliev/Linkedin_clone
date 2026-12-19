import Link from "next/link";
import type { Job } from "@/shared/api/types";
import { cn } from "@/shared/lib/utils";
import { Card } from "@/shared/ui/card";
import { searchHref, type JobSearch } from "../filters";
import { JobDetails } from "./job-details";
import { JobFilters } from "./job-filters";
import { JobList } from "./job-list";
import { JobSearchForm } from "./job-search-form";
import { RememberSearch } from "./recent-searches";
import { getLang, getT } from "@/shared/lib/i18n-server";
import { countText } from "@/shared/lib/i18n";
import { ChevronLeftIcon } from "@/shared/ui/icons";

type Props = {
  jobs: Job[]; // already filtered
  selected: Job | null; // the job on the right
  // which half a phone shows: the list on /jobs, the job on /jobs/[id]. Wide screens show both
  view: "list" | "details";
  search: JobSearch;
  companies: string[]; // for the Company filter
};

// LinkedIn's job search: the search bar and filter pills on top, "N results", then the list on the left and the chosen job on the right
export async function JobBoard({ jobs, selected, view, search, companies }: Props) {
  const t = await getT();
  const hrefs = Object.fromEntries(jobs.map((job) => [job.id, searchHref(search, {}, `/jobs/${job.id}`)]));
  const title = search.tracker ? t("Job tracker: saved and applied") : search.q || search.where ? `“${[search.q, search.where].filter(Boolean).join(", ")}”` : t("All jobs");

  return (
    <div className="space-y-3">
      <RememberSearch q={search.q ?? ""} />
      <div className={cn("px-3 sm:px-0", view === "details" && "hidden lg:block")}>
        <JobSearchForm q={search.q} where={search.where} className="mb-3" />
        <JobFilters search={search} companies={companies} />
        <p className="mt-3 text-muted-foreground">
          <span className="font-semibold text-foreground">{title}</span> · {countText(await getLang(), jobs.length, "result", "results")}
        </p>
      </div>

      <Card className="overflow-hidden lg:grid lg:grid-cols-[400px_1fr] lg:divide-x">
        <div className={cn(view === "details" && "hidden lg:block")}>
          {jobs.length ? (
            <JobList jobs={jobs} hrefs={hrefs} selectedId={selected?.id} alertKey={searchHref(search)} />
          ) : (
            <p className="p-4 text-muted-foreground">
              No jobs match these filters. <Link href="/jobs" className="font-semibold text-primary hover:underline">Back to Jobs home</Link>
            </p>
          )}
        </div>

        <div className={cn(view === "list" && "hidden lg:block")}>
          {view === "details" && (
            <Link href={searchHref(search)} className="flex items-center gap-1 border-b px-4 py-3 font-semibold text-primary hover:underline lg:hidden"><ChevronLeftIcon className="size-4" /> {t("Back to jobs")}</Link>
          )}
          {selected ? <JobDetails job={selected} pageHref={searchHref(search, {}, `/jobs/${selected.id}/apply`)} /> : <p className="p-6 text-muted-foreground">{t("Choose a job on the left to see it here.")}</p>}
        </div>
      </Card>
    </div>
  );
}
