import type { Post } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { countText } from "@/shared/lib/i18n";
import { getLang, getT } from "@/shared/lib/i18n-server";
import { Card } from "@/shared/ui/card";

// "Popular on Linkup" in the feed's right column, in the spot of LinkedIn News:
// the posts from the first page that got the most reactions and comments, each a link to it in the feed
export async function PopularAside({ posts }: { posts: Post[] }) {
  const t = await getT();
  const lang = await getLang();
  const popular = posts
    .filter((post) => post.text && post.likesCount + post.commentsCount > 0)
    .sort((a, b) => b.likesCount + b.commentsCount - (a.likesCount + a.commentsCount))
    .slice(0, 4);
  if (!popular.length) return null;

  return (
    <Card className="py-3">
      <h2 className="px-4 text-base font-semibold">{t("Popular on Linkup")}</h2>
      <p className="px-4 text-xs text-muted-foreground">{t("The most talked-about posts right now")}</p>
      <ol className="mt-2">
        {popular.map((post) => (
          <li key={post.id}>
            <a href={`#post-${post.id}`} className="block px-4 py-1.5 hover:bg-black/5">
              <span className="line-clamp-2 font-semibold">{post.text}</span>
              <span className="text-xs text-muted-foreground">
                {fullName(post.author)} · {countText(lang, post.likesCount, "reaction", "reactions")}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </Card>
  );
}
