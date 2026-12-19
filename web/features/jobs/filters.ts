import type { Job } from "@/shared/api/types";

export type JobSearch = {
  q?: string;
  where?: string;
  type?: string;
  employment?: string;
  level?: string;
  posted?: string;
  company?: string;
  few?: string;
  tracker?: string;
  all?: string;
};

export const JOB_TYPE_LABELS: Record<Job["type"], string> = { remote: "Remote", office: "On-site", hybrid: "Hybrid" };
export const EMPLOYMENT_LABELS: Record<Job["employmentType"], string> = {
  "full-time": "Full-time", "part-time": "Part-time", contract: "Contract", internship: "Internship",
};
export const LEVEL_LABELS: Record<Job["level"], string> = {
  internship: "Internship", entry: "Entry level", associate: "Associate", "mid-senior": "Mid-Senior level",
};
export const POSTED_LABELS: Record<string, string> = { day: "Past 24 hours", week: "Past week", month: "Past month" };
const POSTED_HOURS: Record<string, number> = { day: 24, week: 24 * 7, month: 24 * 30 };

export function hasSearch(search: JobSearch) {
  return Object.values(search).some(Boolean);
}

export function filterJobs(jobs: Job[], search: JobSearch) {
  const words = (search.q ?? "").trim().toLowerCase();
  const now = Date.now();
  return jobs.filter((job) => {
    if (search.tracker && !job.saved && !job.applied) return false;
    if (words && !`${job.title} ${job.company} ${job.location}`.toLowerCase().includes(words)) return false;
    if (search.where && !job.location.toLowerCase().includes(search.where.trim().toLowerCase())) return false;
    if (search.type && job.type !== search.type) return false;
    if (search.employment && job.employmentType !== search.employment) return false;
    if (search.level && job.level !== search.level) return false;
    if (search.company && job.company !== search.company) return false;
    if (search.few && job.applicantsCount >= 10) return false;
    if (search.posted && now - new Date(job.createdAt).getTime() > POSTED_HOURS[search.posted] * 3600_000) return false;
    return true;
  });
}

export function searchHref(search: JobSearch, change: Partial<JobSearch> = {}, path = "/jobs") {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...search, ...change })) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}
