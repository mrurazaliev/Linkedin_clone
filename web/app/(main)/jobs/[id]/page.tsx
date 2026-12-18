import { notFound } from "next/navigation";
import { JobBoard } from "@/features/jobs";
import { api, apiOrNull } from "@/shared/api/server";
import type { Job } from "@/shared/api/types";

// /jobs/3: this job with its description and requirements; wide screens keep the list on the left
export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [job, jobs] = await Promise.all([apiOrNull<Job>(`/api/jobs/${id}`), api<Job[]>("/api/jobs")]);
  if (!job) notFound();

  return <JobBoard jobs={jobs} selected={job} view="details" />;
}
