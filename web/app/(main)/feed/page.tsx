import { requireUser } from "@/features/auth";
import { CreatePost, PeopleAside, PostCard } from "@/features/posts";
import { ProfileMini } from "@/features/profile";
import { api } from "@/shared/api/server";
import type { Post, Profile, UserCard } from "@/shared/api/types";
import { Card } from "@/shared/ui/card";
import { SiteFooter } from "@/shared/layout/site-footer";

// LinkedIn home: mini profile · posts · people you may know. Three columns on lg:, one on phones
export default async function FeedPage() {
  const me = await requireUser();
  // three requests at once instead of one after another
  const [posts, profile, people] = await Promise.all([
    api<Post[]>("/api/posts"),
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
        {posts.length === 0 && (
          <Card className="p-6 text-center text-muted-foreground">No posts yet. Write the first one.</Card>
        )}
        {posts.map((post) => <PostCard key={post.id} post={post} me={me} />)}
      </main>

      <aside className="hidden lg:sticky lg:top-[68px] lg:block">
        <PeopleAside people={people} />
        <SiteFooter />
      </aside>
    </div>
  );
}
