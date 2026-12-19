import type { Job } from "@/shared/api/types";
import { cn } from "@/shared/lib/utils";
import { JOB_TYPE_LABELS } from "../filters";
import { OrgLogo } from "@/shared/ui/org-logo";

// a square with the company's first letter instead of a logo picture
export function CompanyLogo({ company, className }: { company: string; className?: string }) {
  return (
    <OrgLogo name={company} className={cn("size-14 text-lg", className)} />
  );
}

// "Dushanbe (On-site)"; "Remote (Remote)" would say the same thing twice
// t: the page's translator, so "(On-site)" reads "(В офисе)" in Russian
export function placeText(job: Job, t: (text: string) => string = (text) => text) {
  const type = JOB_TYPE_LABELS[job.type];
  return job.location === type ? t(job.location) : `${job.location} (${t(type)})`;
}
