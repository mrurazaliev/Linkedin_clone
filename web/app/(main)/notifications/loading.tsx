import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

// grey blocks in the page's shape while notifications load: filters, then rows
export default function NotificationsLoading() {
  return (
    <div className="mx-auto max-w-[555px] space-y-2">
      <Card className="flex gap-2 p-3">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-8 w-20 rounded-full" />)}
      </Card>
      <Card className="divide-y">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3 p-4">
            <Skeleton className="size-14 rounded-full" />
            <Skeleton className="h-3 flex-1" />
          </div>
        ))}
      </Card>
    </div>
  );
}
