import Link from "next/link";
import type { Post } from "@/shared/api/types";
import { fullName, timeAgo } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Card } from "@/shared/ui/card";
import { PostImage } from "./post-image";
import { PostFooter } from "./post-footer";
import { PostMenu } from "./edit-post-modal";

// one post in the feed: author, time, text, picture, then counts and Like / Comment
export function PostCard({ post }: { post: Post }) {
  const edited = post.updatedAt !== post.createdAt;

  return (
    <Card className="pt-3">
      <header className="flex gap-2 px-4">
        <Link href={`/profile/${post.author.id}`} className="shrink-0"><Avatar user={post.author} /></Link>
        <div className="min-w-0 flex-1 leading-tight">
          <Link href={`/profile/${post.author.id}`} className="font-semibold hover:text-primary hover:underline">{fullName(post.author)}</Link>
          <p className="truncate text-xs text-muted-foreground">{post.author.headline}</p>
          <p className="text-xs text-muted-foreground">
            {/* "2h", with the full date on hover */}
            <time dateTime={post.createdAt} title={new Date(post.createdAt).toLocaleString("en-GB")}>{timeAgo(post.createdAt)}</time>
            {edited && " • Edited"}
          </p>
        </div>
        {post.mine && <PostMenu post={post} />}
      </header>

      {post.text && <p className="px-4 pt-3 pb-2 break-words whitespace-pre-line">{post.text}</p>}
      {post.imageUrl && <PostImage src={post.imageUrl} />}

      <PostFooter post={post} />
    </Card>
  );
}
