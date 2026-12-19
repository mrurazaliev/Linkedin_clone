import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

// the network page's shape while it loads: the small left card, then lists of people
export default function NetworkLoading() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[300px_1fr]">
      <Card className="space-y-2 p-4">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
      </Card>
      <div className="space-y-2">
        {[0, 1].map((i) => (
          <Card key={i} className="space-y-4 p-4">
            <Skeleton className="h-4 w-40" />
            {[0, 1].map((j) => (
              <div key={j} className="flex items-center gap-3">
                <Skeleton className="size-14 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </Card>
        ))}
      </div>
    </div>
  );
}
