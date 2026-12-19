import type { Job } from "@/shared/api/types";
import { Tag } from "@/shared/ui/badge";
import { EMPLOYMENT_LABELS, JOB_TYPE_LABELS, LEVEL_LABELS } from "../filters";
import { ApplyButton } from "./apply-modal";
import { CompanyLogo, postedAgo } from "./job-card";
import { JobMenu } from "./job-menu";
import { SaveButton } from "./save-button";
import { getT } from "@/shared/lib/i18n-server";

// the right side of /jobs (or the whole page on a phone), like LinkedIn: company with "…", title,
// "Dushanbe · 4d ago · 16 people clicked apply", the pills, Apply and Save, then the description
export async function JobDetails({ job }: { job: Job }) {
  const t = await getT();
  return (
    <article className="p-4 sm:p-6">
      <div className="flex items-center gap-2">
        <CompanyLogo company={job.company} className="size-10 text-base" />
        <span className="flex-1 font-semibold">{job.company}</span>
        <JobMenu jobId={job.id} />
      </div>
      <h1 className="mt-3 text-2xl font-semibold">{job.title}</h1>
      <p className="mt-1 text-muted-foreground">
        {job.location} · {postedAgo(job.createdAt)}
        {job.applicantsCount > 0 && (
          <> · <span className="font-semibold text-success">{job.applicantsCount} {job.applicantsCount === 1 ? "person" : "people"} clicked apply</span></>
        )}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Tag className="bg-transparent text-foreground ring-1 ring-black/60">{JOB_TYPE_LABELS[job.type]}</Tag>
        <Tag className="bg-transparent text-foreground ring-1 ring-black/60">{EMPLOYMENT_LABELS[job.employmentType]}</Tag>
        <Tag className="bg-transparent text-foreground ring-1 ring-black/60">{LEVEL_LABELS[job.level]}</Tag>
      </div>
      <div className="mt-4 flex gap-2">
        <ApplyButton jobId={job.id} jobTitle={job.title} applied={job.applied} />
        <SaveButton key={job.id} jobId={job.id} saved={job.saved} />
      </div>

      <h2 className="mt-6 text-xl font-semibold">{t("About the job")}</h2>
      <p className="mt-2 whitespace-pre-line">{job.description}</p>

      {job.requirements.length > 0 && (
        <>
          <h2 className="mt-6 text-xl font-semibold">{t("Requirements")}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {job.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}
          </ul>
        </>
      )}
    </article>
  );
}
