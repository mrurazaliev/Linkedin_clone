import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

// grey cards in the feed's shape while the posts load
export default function FeedLoading() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[225px_minmax(0,555px)_300px] lg:justify-center">
      <Card className="hidden h-52 lg:block" />
      <div className="mx-auto w-full max-w-[555px] space-y-2">
        <Card className="flex items-center gap-2 p-4">
          <Skeleton className="size-12 rounded-full" />
          <Skeleton className="h-12 flex-1 rounded-full" />
        </Card>
        {[0, 1, 2].map((i) => (
          <Card key={i} className="space-y-3 p-4">
            <div className="flex gap-2">
              <Skeleton className="size-12 rounded-full" />
              <div className="flex-1 space-y-2 pt-1">
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
            <Skeleton className="h-48 w-full" />
          </Card>
        ))}
      </div>
      <Card className="hidden h-72 lg:block" />
    </div>
  );
}
