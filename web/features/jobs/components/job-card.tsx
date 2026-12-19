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
