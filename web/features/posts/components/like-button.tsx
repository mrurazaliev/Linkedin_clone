import { cn } from "@/shared/lib/utils";
import { LikeIcon } from "@/shared/ui/icons";

// grey "Like", blue when I liked the post
export function LikeButton({ liked, onClick }: { liked: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={liked}
      className={cn(
        "flex h-12 flex-1 items-center justify-center gap-1.5 rounded font-semibold text-muted-foreground hover:bg-black/5",
        liked && "text-like",
      )}
    >
      <LikeIcon className={cn("size-5", liked && "fill-like/20")} /> Like
    </button>
  );
}
