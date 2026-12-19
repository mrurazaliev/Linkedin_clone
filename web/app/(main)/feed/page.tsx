import { requireUser } from "@/features/auth";
import { CreatePost, FeedList, PeopleAside, PopularAside } from "@/features/posts";
import { ProfileMini } from "@/features/profile";
import { api } from "@/shared/api/server";
import type { FeedPage as Feed, Profile, UserCard } from "@/shared/api/types";
import { SiteFooter } from "@/shared/layout/site-footer";
import { getT } from "@/shared/lib/i18n-server";

// LinkedIn home: mini profile · posts · people you may know. Three columns on lg:, one on phones
export default async function FeedPage() {
  const me = await requireUser();
  const t = await getT();
  // three requests at once instead of one after another
  // only the first 10 posts: FeedList loads the next ones while you scroll
  const [feed, profile, people] = await Promise.all([
    api<Feed>("/api/posts"),
    api<Profile>(`/api/users/${me.id}`),
    api<UserCard[]>("/api/users/suggestions"),
  ]);

  // minmax(0,1fr) on phones: without it the one column grows to its widest line
  // (a long RU "+ Отслеживать") and the page scrolls sideways
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[225px_minmax(0,555px)_300px] lg:justify-center">
      <aside className="hidden lg:sticky lg:top-[68px] lg:block">
        <ProfileMini me={profile} />
      </aside>

      <main className="mx-auto w-full max-w-[555px] space-y-2">
        <CreatePost me={me} />
        {/* LinkedIn's thin line between the post box and the posts; ours are always newest first */}
        <div className="flex items-center gap-2 px-3 text-xs text-muted-foreground sm:px-0">
          <span className="h-px flex-1 bg-black/15" />
          <span>{t("Sort by:")} <span className="font-semibold text-foreground">{t("Newest")}</span></span>
        </div>
        <FeedList first={feed.posts} hasMore={feed.hasMore} me={me} />
      </main>

      <aside className="hidden lg:sticky lg:top-[68px] lg:block">
        <div className="space-y-2">
          <PopularAside posts={feed.posts} />
          <PeopleAside people={people} />
        </div>
        <SiteFooter />
      </aside>
    </div>
  );
}
