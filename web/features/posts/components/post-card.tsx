import Link from "next/link";
import type { Post } from "@/shared/api/types";
import { fullName, timeAgo } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Card } from "@/shared/ui/card";
import { PostImage } from "./post-image";
import { PostFooter } from "./post-footer";
import { PostMenu } from "./edit-post-modal";
import { FollowButton } from "./follow-button";
import { GlobeIcon } from "@/shared/ui/icons";

// one post in the feed: author • 1st, headline, "2h • globe", text, picture, then the reactions row
export function PostCard({ post }: { post: Post }) {
  const edited = post.updatedAt !== post.createdAt;

  return (
    <Card className="pt-3">
      <header className="flex gap-2 px-4">
        <Link href={`/profile/${post.author.id}`} className="shrink-0"><Avatar user={post.author} /></Link>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate">
            <Link href={`/profile/${post.author.id}`} className="font-semibold hover:text-primary hover:underline">{fullName(post.author)}</Link>
            <span className="text-muted-foreground"> • {post.degree === "you" ? "You" : post.degree}</span>
          </p>
          <p className="truncate text-xs text-muted-foreground">{post.author.headline}</p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            {/* "2h", with the full date on hover */}
            <time dateTime={post.createdAt} title={new Date(post.createdAt).toLocaleString("en-GB")}>{timeAgo(post.createdAt)}</time>
            {edited && " • Edited"} • <GlobeIcon className="size-3.5" /><span className="sr-only">Visible to anyone</span>
          </p>
        </div>
        {post.mine && <PostMenu post={post} />}
        {post.degree === "2nd" && <FollowButton userId={post.author.id} />}
      </header>

      {post.text && <p className="px-4 pt-3 pb-2 break-words whitespace-pre-line">{post.text}</p>}
      {post.imageUrl && <PostImage src={post.imageUrl} />}

      <PostFooter post={post} />
    </Card>
  );
}
