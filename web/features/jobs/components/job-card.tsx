import Link from "next/link";
import type { Job } from "@/shared/api/types";
import { timeAgo } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { JOB_TYPE_LABELS } from "../filters";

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

// "Dushanbe (On-site)"; "Remote (Remote)" would say the same thing twice
export function placeText(job: Job) {
  return job.location === JOB_TYPE_LABELS[job.type] ? job.location : `${job.location} (${JOB_TYPE_LABELS[job.type]})`;
}

// one row of the jobs list. href keeps the search; `active` = the job open on the right (wide screens)
export function JobCard({ job, href, active = false }: { job: Job; href: string; active?: boolean }) {
  return (
    <Link
      href={href}
      className={cn("flex gap-3 border-l-2 border-transparent py-3 pr-12 pl-4 hover:bg-black/5", active && "border-foreground bg-primary-soft hover:bg-primary-soft")}
      aria-current={active ? "page" : undefined}
    >
      <CompanyLogo company={job.company} />
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold text-primary hover:underline">{job.title}</span>
        <span className="block">{job.company}</span>
        <span className="block text-muted-foreground">{placeText(job)}</span>
        <span className="mt-1 block text-xs text-muted-foreground">
          {job.applied ? <span className="font-semibold text-success">Applied</span>
            : job.saved ? <span className="font-semibold text-success">Saved</span>
            : job.viewed ? <span className="font-semibold">Viewed</span>
            : postedAgo(job.createdAt)}
        </span>
      </span>
    </Link>
  );
}
