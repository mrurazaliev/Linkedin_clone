import type { Job } from "@/shared/api/types";
import { Tag } from "@/shared/ui/badge";
import { ApplyButton } from "./apply-modal";
import { CompanyLogo, JOB_TYPE_LABELS, postedAgo } from "./job-card";

// the right side of /jobs (or the whole page on a phone): title, company, Apply, description, requirements
export function JobDetails({ job }: { job: Job }) {
  return (
    <article className="p-4 sm:p-6">
      <div className="flex items-center gap-2">
        <CompanyLogo company={job.company} className="size-8 text-base" />
        <span className="font-semibold">{job.company}</span>
      </div>
      <h1 className="mt-3 text-2xl font-semibold">{job.title}</h1>
      <p className="mt-1 text-muted-foreground">{job.location} · {postedAgo(job.createdAt)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Tag>{JOB_TYPE_LABELS[job.type]}</Tag>
      </div>
      <div className="mt-4">
        <ApplyButton jobId={job.id} jobTitle={job.title} applied={job.applied} />
      </div>

      <h2 className="mt-6 text-xl font-semibold">About the job</h2>
      <p className="mt-2 whitespace-pre-line">{job.description}</p>

      {job.requirements.length > 0 && (
        <>
          <h2 className="mt-6 text-xl font-semibold">Requirements</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {job.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}
          </ul>
        </>
      )}
    </article>
  );
}
