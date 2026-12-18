import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

// shown while a page loads its data: grey cards in the page's shape
export default function Loading() {
  return (
    <div className="mx-auto max-w-[555px] space-y-2">
      {[0, 1, 2].map((i) => (
        <Card key={i} className="space-y-3 p-4">
          <div className="flex gap-3">
            <Skeleton className="size-12 rounded-full" />
            <div className="flex-1 space-y-2 pt-1">
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </Card>
      ))}
    </div>
  );
}
