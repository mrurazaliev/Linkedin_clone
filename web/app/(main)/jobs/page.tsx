import { requireUser } from "@/features/auth";
import { JobBoard, JobsHome, hasSearch, filterJobs, type JobSearch } from "@/features/jobs";
import { api } from "@/shared/api/server";
import type { Job, Profile } from "@/shared/api/types";

export const metadata = { title: "Jobs" };

// /jobs: the Jobs home page. /jobs?q=react&type=remote…: the results, with the first job open next to them
export default async function JobsPage({ searchParams }: { searchParams: Promise<JobSearch> }) {
  const search = await searchParams;
  const me = await requireUser();
  const [allJobs, profile] = await Promise.all([api<Job[]>("/api/jobs"), api<Profile>(`/api/users/${me.id}`)]);

  if (!hasSearch(search)) return <JobsHome me={profile} jobs={allJobs} />;

  const jobs = filterJobs(allJobs, search);
  const companies = [...new Set(allJobs.map((job) => job.company))].sort();
  return <JobBoard jobs={jobs} selected={jobs[0] ?? null} view="list" search={search} companies={companies} />;
}
