import Link from "next/link";
import type { Job, Profile } from "@/shared/api/types";
import { ProfileMini } from "@/features/profile";
import { Card } from "@/shared/ui/card";
import { BookmarkIcon, BriefcaseArt, ListIcon } from "@/shared/ui/icons";
import { SiteFooter } from "@/shared/layout/site-footer";
import { CompanyLogo, placeText } from "./job-card";
import { RecentSearches } from "./recent-searches";
import { getT } from "@/shared/lib/i18n-server";
import { ArrowRightIcon } from "@/shared/ui/icons";
import { TimeAgo } from "@/shared/ui/time-ago";

type Props = { me: Profile; jobs: Job[] };

// /jobs with no search, like LinkedIn's Jobs home: my card and the job menu on the left;
// recent searches, "Search for jobs" ("Search now" opens the search page with every job and the search bar) and the newest jobs on the right
export async function JobsHome({ me, jobs }: Props) {
  const t = await getT();
  const trackerCount = jobs.filter((job) => job.saved || job.applied).length;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[300px_1fr]">
      <aside className="space-y-2 lg:sticky lg:top-[68px]">
        <div className="hidden lg:block"><ProfileMini me={me} /></div>
        <Card className="py-2">
          <MenuRow href="/jobs?all=1" Icon={ListIcon} label={t("All jobs")} count={jobs.length} />
          <MenuRow href="/jobs?tracker=1" Icon={BookmarkIcon} label={t("Job tracker")} count={trackerCount} />
        </Card>
        <div className="hidden lg:block"><SiteFooter /></div>
      </aside>

      <div className="min-w-0 space-y-2">
        <RecentSearches />

        <Card className="flex flex-col items-center px-6 py-10 text-center">
          <BriefcaseArt className="h-16 w-20" />
          <h2 className="mt-4 text-2xl font-semibold">{t("Search for jobs")}</h2>
          <p className="mt-1 text-base">{t("Start a search and we’ll share opportunities that meet your search criteria.")}</p>
          <Link href="/jobs?all=1"
            className="mt-4 rounded-full px-4 py-1.5 text-base font-semibold text-primary ring-1 ring-primary hover:bg-primary-soft hover:ring-2">
            {t("Search now")}
          </Link>
        </Card>

        <Card>
          <h2 className="px-6 pt-5 text-xl font-semibold">{t("Top job picks for you")}</h2>
          <p className="px-6 text-muted-foreground">{t("Based on the newest jobs on the site")}</p>
          <ul className="mt-2 divide-y">
            {jobs.slice(0, 4).map((job) => (
              <li key={job.id}>
                <Link href={`/jobs/${job.id}?all=1`} className="flex gap-3 px-6 py-3 hover:bg-black/5">
                  <CompanyLogo company={job.company} />
                  <span className="min-w-0">
                    <span className="block text-base font-semibold text-primary hover:underline">{job.title}</span>
                    <span className="block">{job.company}</span>
                    <span className="block text-muted-foreground">{placeText(job, t)}</span>
                    <span className="block text-xs text-muted-foreground"><TimeAgo iso={job.createdAt} long /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/jobs?all=1" className="block border-t py-3 text-center font-semibold text-muted-foreground hover:bg-black/5">
            <span className="inline-flex items-center gap-1">{t("Show all")} <ArrowRightIcon className="size-4" /></span>
          </Link>
        </Card>
      </div>
    </div>
  );
}

type RowProps = { href: string; Icon: React.ComponentType<{ className?: string }>; label: string; count: number };

function MenuRow({ href, Icon, label, count }: RowProps) {
  return (
    <Link href={href} className="flex items-center gap-3 px-4 py-3 text-base font-semibold hover:bg-black/5">
      <Icon className="size-6" />
      <span className="flex-1">{label}</span>
      <span className="text-sm text-muted-foreground">{count}</span>
    </Link>
  );
}
