import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth";
import { JobPage, type JobSearch } from "@/features/jobs";
import { api, apiOrNull } from "@/shared/api/server";
import type { Job, JobApplication, Profile } from "@/shared/api/types";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<JobSearch> };

export const metadata = { title: "Apply for a job" };

// /jobs/3/apply?q=react…: everything about one job and the apply form (contacts + resume file),
// like a company's careers page. "Back to results" keeps the search from the address
export default async function JobApplyPage({ params, searchParams }: Props) {
  const [{ id }, search] = await Promise.all([params, searchParams]);
  const me = await requireUser();
  const [job, profile] = await Promise.all([apiOrNull<Job>(`/api/jobs/${id}`), api<Profile>(`/api/users/${me.id}`)]);
  if (!job) notFound();
  const application = job.applied ? await apiOrNull<JobApplication>(`/api/jobs/${id}/application`) : null;

  return <JobPage job={job} me={{ ...profile, email: me.email }} application={application} search={search} />;
}
