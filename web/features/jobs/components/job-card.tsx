import Link from "next/link";
import type { Job } from "@/shared/api/types";
import { timeAgo } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";

// "office" reads better as LinkedIn's "On-site"
export const JOB_TYPE_LABELS: Record<Job["type"], string> = { remote: "Remote", office: "On-site", hybrid: "Hybrid" };

// a square with the company's first letter instead of a logo picture
export function CompanyLogo({ company, className }: { company: string; className?: string }) {
  return (
    <span className={cn("flex size-14 shrink-0 items-center justify-center rounded bg-primary-soft text-xl font-bold text-primary", className)} aria-hidden>
      {company[0]?.toUpperCase()}
    </span>
  );
}

// "2d ago", or "Just posted" for a few minutes old job
export function postedAgo(createdAt: string) {
  const ago = timeAgo(createdAt);
  return ago === "now" ? "Just posted" : `${ago} ago`;
}

// one row of the jobs list; `active` = the job open on the right (wide screens)
export function JobCard({ job, active = false }: { job: Job; active?: boolean }) {
  return (
    <li>
      <Link
        href={`/jobs/${job.id}`}
        className={cn("flex gap-3 border-l-2 border-transparent px-4 py-3 hover:bg-black/5", active && "border-foreground bg-primary-soft hover:bg-primary-soft")}
        aria-current={active ? "page" : undefined}
      >
        <CompanyLogo company={job.company} />
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold text-primary hover:underline">{job.title}</span>
          <span className="block">{job.company}</span>
          <span className="block text-muted-foreground">
            {/* "Remote (Remote)" says the same thing twice */}
            {job.location === JOB_TYPE_LABELS[job.type] ? job.location : `${job.location} (${JOB_TYPE_LABELS[job.type]})`}
          </span>
          <span className="mt-1 block text-xs text-muted-foreground">
            {job.applied ? <span className="font-semibold text-success">Applied · </span> : null}
            {postedAgo(job.createdAt)}
          </span>
        </span>
      </Link>
    </li>
  );
}
