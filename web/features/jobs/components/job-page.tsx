import Link from "next/link";
import type { Job, JobApplication, Profile } from "@/shared/api/types";
import { Card } from "@/shared/ui/card";
import { buttonVariants } from "@/shared/ui/button";
import { CheckIcon, ChevronLeftIcon, DocumentIcon } from "@/shared/ui/icons";
import { fullName } from "@/shared/lib/format";
import { getT } from "@/shared/lib/i18n-server";
import { EMPLOYMENT_LABELS, JOB_TYPE_LABELS, LEVEL_LABELS, hasSearch, searchHref, type JobSearch } from "../filters";
import { ApplyForm } from "./apply-form";
import { CompanyLogo, postedAgo } from "./job-card";
import { SaveButton } from "./save-button";
import { ShareButton } from "./share-button";

type Props = {
  job: Job;
  me: Profile & { email: string }; // fills the form's name and e-mail
  application: JobApplication | null; // mine, when I already applied
  search: JobSearch; // the search I came from, for "Back to results"
};

// a job's own page, like a company's careers site: "‹ Back to results" and Share, the big title,
// the description with a card of facts next to it, and the apply form at the bottom (or what I sent)
export async function JobPage({ job, me, application, search }: Props) {
  const t = await getT();
  const backHref = hasSearch(search) ? searchHref(search) : "/jobs?all=1";

  return (
    <div className="space-y-4 px-3 sm:px-0">
      <div className="flex items-center justify-between gap-3">
        <Link href={backHref} className="group flex items-center gap-3 font-semibold">
          <span className="flex size-10 items-center justify-center rounded-full bg-black/5 group-hover:bg-black/10">
            <ChevronLeftIcon className="size-5" />
          </span>
          {t("Back to results")}
        </Link>
        <ShareButton jobId={job.id} />
      </div>

      <Card className="p-4 sm:p-8">
        <div className="flex items-center gap-3">
          <CompanyLogo company={job.company} className="size-12 text-lg" />
          <div>
            <p className="font-semibold">{job.company}</p>
            <p className="text-muted-foreground">
              {job.location} · {postedAgo(job.createdAt)}
              {job.applicantsCount > 0 && (
                <> · <span className="font-semibold text-success">{job.applicantsCount} {job.applicantsCount === 1 ? "person" : "people"} clicked apply</span></>
              )}
            </p>
          </div>
        </div>
        <h1 className="mt-5 text-3xl font-semibold sm:text-4xl">{job.title}</h1>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[JOB_TYPE_LABELS[job.type], EMPLOYMENT_LABELS[job.employmentType], LEVEL_LABELS[job.level]].map((label) => (
              <span key={label} className="rounded-full bg-black/5 px-4 py-1.5 font-semibold">{t(label)}</span>
            ))}
          </div>
          <div className="flex gap-2">
            {application ? (
              <a href="#apply" className={buttonVariants({ size: "md", variant: "outline" })}>{t("Applied")} <CheckIcon className="size-4" /></a>
            ) : (
              <a href="#apply" className={buttonVariants({ size: "md" })}>{t("Apply for this job")}</a>
            )}
            <SaveButton key={job.id} jobId={job.id} saved={job.saved} />
          </div>
        </div>
      </Card>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_320px]">
        <Card className="p-4 sm:p-8">
          <h2 className="text-2xl font-semibold">{t("About the job")}</h2>
          <p className="mt-3 text-base whitespace-pre-line">{job.description}</p>
          {job.requirements.length > 0 && (
            <>
              <h2 className="mt-8 text-2xl font-semibold">{t("Requirements")}</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-base">
                {job.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}
              </ul>
            </>
          )}
        </Card>

        <Card className="space-y-4 p-6 lg:sticky lg:top-[68px]">
          <Fact label={t("Company")} value={job.company} />
          <Fact label={t("Office address")} value={job.location} />
          <Fact label={t("Workplace type")} value={t(JOB_TYPE_LABELS[job.type])} />
          <Fact label={t("Employment type")} value={t(EMPLOYMENT_LABELS[job.employmentType])} />
          <Fact label={t("Experience level")} value={t(LEVEL_LABELS[job.level])} />
          <Fact label={t("Posted")} value={new Date(job.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} />
        </Card>
      </div>

      <section id="apply" className="scroll-mt-20 rounded-2xl bg-black/[0.04] px-4 py-8 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-xl">
          <h2 className="text-center text-2xl font-semibold sm:text-3xl">{t(application ? "Your application" : "Apply for this job")}</h2>
          {application ? (
            <Sent application={application} />
          ) : (
            <ApplyForm jobId={job.id} name={fullName(me)} email={me.email} />
          )}
        </div>
      </section>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      <p className="text-lg">{value}</p>
    </div>
  );
}

// after applying: what I sent (the resume by its name; the file stays with the company)
async function Sent({ application }: { application: JobApplication }) {
  const t = await getT();
  const sentOn = new Date(application.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="mt-6 space-y-4 rounded-xl bg-card p-6 ring-1 ring-border">
      <p className="flex items-center gap-2 font-semibold text-success">
        <CheckIcon className="size-5" /> {t("Application sent")} · {sentOn}
      </p>
      <dl className="grid gap-3 sm:grid-cols-2">
        <Row label={t("Full name")} value={application.fullName} />
        <Row label={t("Phone")} value={application.phone} />
        <Row label={t("Email")} value={application.email} />
        <Row label={t("Resume")} value={
          <span className="flex items-center gap-1.5"><DocumentIcon className="size-5 shrink-0 text-muted-foreground" /> <span className="truncate">{application.resumeName}</span></span>
        } />
        <div className="sm:col-span-2">
          <dt className="text-sm text-muted-foreground">{t("Cover letter")}</dt>
          <dd className="mt-1 whitespace-pre-line">{application.coverLetter}</dd>
        </div>
      </dl>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-semibold">{value}</dd>
    </div>
  );
}
