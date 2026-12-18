import Link from "next/link";
import type { Job } from "@/shared/api/types";
import { cn } from "@/shared/lib/utils";
import { Card } from "@/shared/ui/card";
import { JobCard, JOB_TYPE_LABELS } from "./job-card";
import { JobDetails } from "./job-details";

type Props = {
  jobs: Job[];
  selected: Job | null; // the job on the right
  // which half a phone shows: the list on /jobs, the job on /jobs/[id]. Wide screens show both
  view: "list" | "details";
  type?: Job["type"]; // the filter that is on, if any (only /jobs has it)
};

const FILTERS: (Job["type"] | undefined)[] = [undefined, "remote", "office", "hybrid"];

// LinkedIn's jobs screen: the list on the left, the chosen job on the right
export function JobBoard({ jobs, selected, view, type }: Props) {
  return (
    <Card className="overflow-hidden lg:grid lg:grid-cols-[400px_1fr] lg:divide-x">
      <div className={cn(view === "details" && "hidden lg:block")}>
        <div className="border-b px-4 py-3">
          <h2 className="text-base font-semibold">Jobs for you</h2>
          <p className="text-muted-foreground">{jobs.length} result{jobs.length === 1 ? "" : "s"}</p>
          {view === "list" && (
            <nav className="mt-2 flex flex-wrap gap-2" aria-label="Filter by type">
              {FILTERS.map((filter) => (
                <Link
                  key={filter ?? "all"}
                  href={filter ? `/jobs?type=${filter}` : "/jobs"}
                  className={cn(
                    "rounded-full px-3 py-1 font-semibold ring-1 ring-black/60 hover:bg-black/5",
                    filter === type && "bg-success text-white ring-success hover:bg-success",
                  )}
                >
                  {filter ? JOB_TYPE_LABELS[filter] : "All"}
                </Link>
              ))}
            </nav>
          )}
        </div>
        {jobs.length ? (
          <ul className="divide-y">
            {jobs.map((job) => <JobCard key={job.id} job={job} active={job.id === selected?.id} />)}
          </ul>
        ) : (
          <p className="p-4 text-muted-foreground">No jobs of this type right now. <Link href="/jobs" className="text-primary hover:underline">Show all jobs</Link></p>
        )}
      </div>

      <div className={cn(view === "list" && "hidden lg:block")}>
        {view === "details" && (
          <Link href="/jobs" className="block border-b px-4 py-3 font-semibold text-primary hover:underline lg:hidden">← Back to jobs</Link>
        )}
        {selected ? <JobDetails job={selected} /> : <p className="p-6 text-muted-foreground">Choose a job on the left to see it here.</p>}
      </div>
    </Card>
  );
}
