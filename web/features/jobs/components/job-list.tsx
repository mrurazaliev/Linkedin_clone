"use client";

import { useEffect, useState } from "react";
import type { Job } from "@/shared/api/types";
import { CloseIcon } from "@/shared/ui/icons";
import { TooltipButton } from "@/shared/ui/tooltip-button";
import { cn } from "@/shared/lib/utils";
import { JobCard } from "./job-card";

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
