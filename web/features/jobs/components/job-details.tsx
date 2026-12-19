import Link from "next/link";
import type { Job } from "@/shared/api/types";
import { buttonVariants } from "@/shared/ui/button";
import { CheckIcon } from "@/shared/ui/icons";
import { Tag } from "@/shared/ui/badge";
import { EMPLOYMENT_LABELS, JOB_TYPE_LABELS, LEVEL_LABELS } from "../filters";
import { CompanyLogo } from "./job-card";
import { JobMenu } from "./job-menu";
import { SaveButton } from "./save-button";
import { getLang, getT } from "@/shared/lib/i18n-server";
import { countText } from "@/shared/lib/i18n";
import { TimeAgo } from "@/shared/ui/time-ago";

// the right side of /jobs (or the whole page on a phone), like LinkedIn: company with "…", title,
// "Dushanbe · 4d ago · 16 people clicked apply", the pills, Apply and Save, then the description.
// Apply (and the title) open the job's own page, pageHref, with everything about it and the apply form
export async function JobDetails({ job, pageHref }: { job: Job; pageHref: string }) {
  const t = await getT();
  return (
    <article className="p-4 sm:p-6">
      <div className="flex items-center gap-2">
        <CompanyLogo company={job.company} className="size-10 text-base" />
        <span className="flex-1 font-semibold">{job.company}</span>
        <JobMenu jobId={job.id} />
      </div>
      <h1 className="mt-3 text-2xl font-semibold"><Link href={pageHref} className="hover:underline">{job.title}</Link></h1>
      <p className="mt-1 text-muted-foreground">
        {job.location} · <TimeAgo iso={job.createdAt} long />
        {job.applicantsCount > 0 && (
          <> · <span className="font-semibold text-success">{countText(await getLang(), job.applicantsCount, "person clicked apply", "people clicked apply")}</span></>
        )}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Tag className="bg-transparent text-foreground ring-1 ring-black/60">{t(JOB_TYPE_LABELS[job.type])}</Tag>
        <Tag className="bg-transparent text-foreground ring-1 ring-black/60">{t(EMPLOYMENT_LABELS[job.employmentType])}</Tag>
        <Tag className="bg-transparent text-foreground ring-1 ring-black/60">{t(LEVEL_LABELS[job.level])}</Tag>
      </div>
      <div className="mt-4 flex gap-2">
        {job.applied ? (
          <Link href={pageHref} className={buttonVariants({ size: "md", variant: "outline" })}>{t("Applied")} <CheckIcon className="size-4" /></Link>
        ) : (
          <Link href={pageHref} className={buttonVariants({ size: "md" })}>{t("Apply")}</Link>
        )}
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
