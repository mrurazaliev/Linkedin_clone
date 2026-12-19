import { notFound } from "next/navigation";
import { JobBoard, filterJobs, type JobSearch } from "@/features/jobs";
import { api, apiOrNull } from "@/shared/api/server";
import type { Job } from "@/shared/api/types";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<JobSearch> };

// /jobs/3?q=react…: this job on the right; wide screens keep the same search results on the left
export default async function JobPage({ params, searchParams }: Props) {
  const [{ id }, search] = await Promise.all([params, searchParams]);
  const [job, allJobs] = await Promise.all([apiOrNull<Job>(`/api/jobs/${id}`), api<Job[]>("/api/jobs")]);
  if (!job) notFound();

  const companies = [...new Set(allJobs.map((item) => item.company))].sort();
  return <JobBoard jobs={filterJobs(allJobs, search)} selected={job} view="details" search={search} companies={companies} />;
}
