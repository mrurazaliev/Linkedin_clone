"use client";

import { useEffect, useRef, useState } from "react";
import type { Post, UserCard } from "@/shared/api/types";
import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import { useT } from "@/shared/lib/i18n-client";
import { loadPosts } from "../actions";
import { PostCard } from "./post-card";

type Props = { first: Post[]; hasMore: boolean; me: UserCard };

// The feed with infinite scroll ("lazy" loading). The page (server) gives the first 10 posts;
// when the empty line under the last post comes into view, we ask for the next 10, like LinkedIn.
export function FeedList({ first, hasMore: firstHasMore, me }: Props) {
  const t = useT();
  const [more, setMore] = useState<Post[]>([]); // the posts loaded while scrolling
  const [hasMore, setHasMore] = useState(firstHasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  // A like, comment or new post reloads the page's first 10 (revalidatePath).
  // Then the posts we loaded ourselves are loaded again too, so their counts are fresh as well.
  const loadedCount = useRef(0);
  useEffect(() => {
    loadedCount.current = more.length;
  });
  useEffect(() => {
    if (loadedCount.current === 0) return;
    loadPosts(first.length, loadedCount.current).then((page) => setMore(page.posts)).catch(() => {});
  }, [first]);

  // the next page, once at a time
  async function loadMore() {
    if (loading) return;
    setLoading(true);
    setError(false);
    try {
      const page = await loadPosts(first.length + more.length);
      // a new post by someone moves everything down by one, so the same post can come twice: keep one
      setMore((list) => {
        const seen = new Set([...first, ...list].map((post) => post.id));
        return [...list, ...page.posts.filter((post) => !seen.has(post.id))];
      });
      setHasMore(page.hasMore);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  // IntersectionObserver tells us when the line under the last post is 600 px from the screen
  useEffect(() => {
    const end = endRef.current;
    if (!end || !hasMore || error) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) loadMore();
    }, { rootMargin: "600px" });
    observer.observe(end);
    return () => observer.disconnect();
  });

  if (first.length === 0) {
    return <Card className="p-6 text-center text-muted-foreground">{t("No posts yet. Write the first one.")}</Card>;
  }

  return (
    <>
      {[...first, ...more].map((post) => <PostCard key={post.id} post={post} me={me} />)}
      <div ref={endRef} aria-hidden />
      {loading && (
        <Card className="space-y-3 p-4" aria-label={t("Loading more posts")}>
          <div className="flex gap-2"><Skeleton className="size-12 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-3 w-1/2" /><Skeleton className="h-3 w-1/3" /></div></div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </Card>
      )}
      {error && (
        <Card className="p-4 text-center text-muted-foreground">
          {t("Couldn't load more posts.")}{" "}
          <button type="button" onClick={loadMore} className="font-semibold text-primary hover:underline">{t("Try again")}</button>
        </Card>
      )}
      {!hasMore && <p className="py-4 text-center text-xs text-muted-foreground">{t("You're all caught up")}</p>}
    </>
  );
}
