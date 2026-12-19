import Link from "next/link";
import { requireUser } from "@/features/auth";
import { MarkAllRead, NotificationItem } from "@/features/notifications";
import { ProfileMini } from "@/features/profile";
import { api } from "@/shared/api/server";
import type { Notification, Profile } from "@/shared/api/types";
import { SiteFooter } from "@/shared/layout/site-footer";
import { cn } from "@/shared/lib/utils";
import { Card } from "@/shared/ui/card";
import { ChevronRightIcon } from "@/shared/ui/icons";
import { APP_NAME } from "@/shared/lib/brand";
import { getT } from "@/shared/lib/i18n-server";
import { ArrowRightIcon } from "@/shared/ui/icons";

// LinkedIn's filter pills. We have no job alerts or @mentions yet, so those two are always empty
const FILTERS = [
  { key: "all", label: "All" },
  { key: "jobs", label: "Jobs" },
  { key: "posts", label: "My posts" },
  { key: "mentions", label: "Mentions" },
] as const;

function filterItems(items: Notification[], filter: string) {
  if (filter === "posts") return items.filter((item) => item.type === "like" || item.type === "comment");
  if (filter === "jobs" || filter === "mentions") return [];
  return items;
}

// LinkedIn notifications: my card · filters and the list · an ad and the footer. One column on phones
export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const t = await getT();
  const { filter = "all" } = await searchParams;
  const me = await requireUser();
  const [{ items, unread }, profile] = await Promise.all([
    api<{ items: Notification[]; unread: number }>("/api/notifications"),
    api<Profile>(`/api/users/${me.id}`),
  ]);
  const shown = filterItems(items, filter);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[225px_minmax(0,555px)_300px] lg:justify-center">
      <aside className="hidden space-y-2 lg:sticky lg:top-[68px] lg:block">
        <ProfileMini me={profile} />
        {/* a real link: the notification settings live on the Settings page */}
        <Link href="/settings" className="flex items-center justify-between rounded-lg bg-card px-4 py-4 text-base font-semibold ring-1 ring-border hover:bg-black/5">
          {t("Manage notifications")} <ChevronRightIcon className="size-5" />
        </Link>
      </aside>

      <main className="space-y-2">
        <Card className="flex flex-wrap items-center gap-2 px-4 py-3">
          {FILTERS.map(({ key, label }) => (
            <Link
              key={key}
              href={key === "all" ? "/notifications" : `/notifications?filter=${key}`}
              className={cn(
                "rounded-full px-3 py-1 text-base font-semibold ring-1 ring-black/60 ring-inset hover:bg-black/5",
                filter === key && "bg-[#01754f] text-white ring-[#01754f] hover:bg-[#004d33]",
              )}
            >
              {t(label)}
            </Link>
          ))}
          {unread > 0 && <span className="ml-auto"><MarkAllRead /></span>}
        </Card>

        <Card className="overflow-hidden">
          {shown.length === 0 ? (
            <p className="p-6 text-center text-muted-foreground">
              {t(filter === "all" ? "No notifications yet. Reactions, comments and invitations show up here." : "Nothing new here yet.")}
            </p>
          ) : (
            <ul className="divide-y">
              {shown.map((item) => <NotificationItem key={item.id} item={item} />)}
            </ul>
          )}
        </Card>
      </main>

      <aside className="hidden lg:sticky lg:top-[68px] lg:block">
        <Link href="/jobs" className="block overflow-hidden rounded-lg bg-primary p-5 text-white hover:bg-primary-hover">
          <p className="text-sm font-semibold">{APP_NAME}</p>
          <p className="mt-3 text-[28px] leading-tight font-semibold">{t("See who’s hiring on Linkup")}</p>
          <p className="mt-3 flex items-center gap-1 text-sm">{t("Open Jobs")} <ArrowRightIcon className="size-4" /></p>
        </Link>
        <SiteFooter />
      </aside>
    </div>
  );
}
