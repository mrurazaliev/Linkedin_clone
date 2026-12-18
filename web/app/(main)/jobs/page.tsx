import { JobBoard } from "@/features/jobs";
import { api } from "@/shared/api/server";
import type { Job } from "@/shared/api/types";

export const metadata = { title: "Jobs" };

const TYPES: Job["type"][] = ["remote", "office", "hybrid"];

// /jobs (or /jobs?type=remote): the list, and on wide screens the first job opened next to it
export default async function JobsPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const typeParam = (await searchParams).type;
  const type = TYPES.find((t) => t === typeParam);
  const allJobs = await api<Job[]>("/api/jobs");
  const jobs = type ? allJobs.filter((job) => job.type === type) : allJobs;

  return <JobBoard jobs={jobs} selected={jobs[0] ?? null} view="list" type={type} />;
}
