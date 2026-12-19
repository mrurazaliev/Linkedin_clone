import type { Job } from "@/shared/api/types";
import { cn } from "@/shared/lib/utils";
import { JOB_TYPE_LABELS } from "../filters";
import { OrgLogo } from "@/shared/ui/org-logo";

export function CompanyLogo({ company, className }: { company: string; className?: string }) {
  return (
    <OrgLogo name={company} className={cn("size-14 text-lg", className)} />
  );
}

export function placeText(job: Job, t: (text: string) => string = (text) => text) {
  const type = JOB_TYPE_LABELS[job.type];
  return job.location === type ? t(job.location) : `${job.location} (${t(type)})`;
}
