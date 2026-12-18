import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

// list rows on the left, the open job on the right (wide screens), while /jobs or /jobs/[id] loads
export default function JobsLoading() {
  return (
    <Card className="overflow-hidden lg:grid lg:grid-cols-[400px_1fr] lg:divide-x">
      <div className="divide-y">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3 px-4 py-3">
            <Skeleton className="size-14" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
      <div className="hidden space-y-3 p-6 lg:block">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-7 w-2/3" />
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-10 w-24 rounded-full" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
      </div>
    </Card>
  );
}
