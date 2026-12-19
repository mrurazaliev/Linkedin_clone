"use client";

import { useEffect, useState } from "react";
import type { Job } from "@/shared/api/types";
import { CloseIcon } from "@/shared/ui/icons";
import { TooltipButton } from "@/shared/ui/tooltip-button";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";
import { useT } from "@/shared/lib/i18n-client";
import { CompanyLogo, placeText } from "./job-card";
import { TimeAgo } from "@/shared/ui/time-ago";

type Props = {
  jobs: Job[];
  hrefs: Record<number, string>; // each job's link, with the search kept
  selectedId?: number;
  alertKey: string; // the search the "Get job alerts" switch belongs to
};

// the left column: jobs with × to hide one (until the page reloads, "Undo" brings it back),
// and LinkedIn's blue "Get job alerts for this search" bar stuck to the bottom
export function JobList({ jobs, hrefs, selectedId, alertKey }: Props) {
  const [hidden, setHidden] = useState<number[]>([]);

  return (
    <div className="relative">
      <ul className="divide-y">
        {jobs.map((job) => (
          <li key={job.id} className="relative">
            {hidden.includes(job.id) ? (
              <p className="flex items-center justify-between px-4 py-6 text-muted-foreground">
                We won’t show you this job again.
                <button type="button" onClick={() => setHidden(hidden.filter((id) => id !== job.id))} className="font-semibold text-primary hover:underline">Undo</button>
              </p>
            ) : (
              <>
                <JobCard job={job} href={hrefs[job.id]} active={job.id === selectedId} />
                <TooltipButton label="Dismiss job" onClick={() => setHidden([...hidden, job.id])} className="absolute top-3 right-3 p-1.5">
                  <CloseIcon className="size-5" />
                </TooltipButton>
              </>
            )}
          </li>
        ))}
      </ul>
      <AlertBar alertKey={alertKey} />
    </div>
  );
}

const KEY = "linkup.jobAlerts";

// the switch only remembers itself in this browser: we send no e-mails
function AlertBar({ alertKey }: { alertKey: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const saved: string[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    setOn(saved.includes(alertKey));
  }, [alertKey]);

  function toggle() {
    const saved: string[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    const next = on ? saved.filter((key) => key !== alertKey) : [...saved, alertKey];
    localStorage.setItem(KEY, JSON.stringify(next));
    setOn(!on);
  }

  return (
    <div className="sticky bottom-0 flex items-center justify-between bg-primary px-4 py-3 text-base font-semibold text-white">
      {on ? "Job alert is on" : "Get job alerts for this search"}
      <button type="button" role="switch" aria-checked={on} aria-label="Job alerts" onClick={toggle}
        className={cn("relative h-7 w-12 rounded-full transition-colors", on ? "bg-success" : "bg-black/60")}>
        <span className={cn("absolute top-0.5 left-0.5 size-6 rounded-full bg-white transition-transform", on && "translate-x-5")} />
      </button>
    </div>
  );
}

// one row of the jobs list. href keeps the search; `active` = the job open on the right (wide screens)
function JobCard({ job, href, active = false }: { job: Job; href: string; active?: boolean }) {
  const t = useT();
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
        <span className="block text-muted-foreground">{placeText(job, t)}</span>
        <span className="mt-1 block text-xs text-muted-foreground">
          {job.applied ? <span className="font-semibold text-success">{t("Applied")}</span>
            : job.saved ? <span className="font-semibold text-success">{t("Saved")}</span>
            : job.viewed ? <span className="font-semibold">{t("Viewed")}</span>
            : <TimeAgo iso={job.createdAt} long />}
        </span>
      </span>
    </Link>
  );
}
