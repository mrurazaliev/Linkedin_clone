import Link from "next/link";
import type { Post, UserCard } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Card } from "@/shared/ui/card";
import { GlobeIcon, NetworkIcon, RepostIcon } from "@/shared/ui/icons";
import { PostImage } from "./post-image";
import { PostExtras } from "./post-extras";
import { PostFooter } from "./post-footer";
import { PostMenu } from "./edit-post-modal";
import { FollowButton } from "@/features/network/components/follow-button";
import { Degree } from "./degree";
import { TimeAgo } from "@/shared/ui/time-ago";

export function PostCard({ post, me }: { post: Post; me: UserCard }) {
  const edited = post.updatedAt !== post.createdAt;
  const plainRepost = post.repostOf && !post.text;
  const shown = plainRepost && post.repostOf ? post.repostOf : post;

  return (
    <Card id={`post-${post.id}`} className="scroll-mt-20 pt-3">
      {plainRepost && (
        <div className="-mt-1 mb-2 flex items-center gap-2 border-b px-4 pb-2 text-xs text-muted-foreground">
          <RepostIcon className="size-4" />
          <span><Link href={`/profile/${post.author.id}`} className="font-semibold text-foreground hover:text-primary hover:underline">{fullName(post.author)}</Link> reposted this</span>
          {post.mine && <span className="ml-auto"><PostMenu post={post} /></span>}
        </div>
      )}

      <header className="flex gap-2 px-4">
        <Link href={`/profile/${shown.author.id}`} className="shrink-0"><Avatar user={shown.author} /></Link>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate">
            <Link href={`/profile/${shown.author.id}`} className="font-semibold hover:text-primary hover:underline">{fullName(shown.author)}</Link>
            {!plainRepost && <Degree degree={post.degree} />}
          </p>
          <p className="truncate text-xs text-muted-foreground">{shown.author.headline}</p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <TimeAgo iso={shown.createdAt} />
            {!plainRepost && edited && " • Edited"} •{" "}
            {post.visibility === "connections" ? <NetworkIcon className="size-3.5" /> : <GlobeIcon className="size-3.5" />}
            <span className="sr-only">{post.visibility === "connections" ? "Connections only" : "Visible to anyone"}</span>
          </p>
        </div>
        {post.mine && !plainRepost && <PostMenu post={post} />}
        {!post.mine && post.degree === "2nd" && !plainRepost && <FollowButton userId={post.author.id} following={post.followingAuthor} />}
      </header>

      {shown.text && <p className="px-4 pt-3 pb-2 break-words whitespace-pre-line">{shown.text}</p>}
      {shown.imageUrl && <PostImage src={shown.imageUrl} />}
      <PostExtras postId={shown.id} extras={shown} />

      {post.repostOf && !plainRepost && (
        <Link href={`/feed#post-${post.repostOf.id}`} className="mx-4 mt-1 mb-1 block overflow-hidden rounded-lg ring-1 ring-border hover:bg-black/[0.02]">
          <div className="flex items-center gap-2 px-3 pt-3">
            <Avatar user={post.repostOf.author} className="size-8 text-xs" />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{fullName(post.repostOf.author)}</span>
              <TimeAgo iso={post.repostOf.createdAt} className="block text-xs text-muted-foreground" />
            </span>
          </div>
          {post.repostOf.text && <p className="line-clamp-4 px-3 py-2 whitespace-pre-line">{post.repostOf.text}</p>}
          {post.repostOf.imageUrl && <PostImage src={post.repostOf.imageUrl} />}
          <PostExtras postId={post.repostOf.id} extras={post.repostOf} readOnly />
        </Link>
      )}

      <PostFooter post={post} me={me} />
    </Card>
  );
}
