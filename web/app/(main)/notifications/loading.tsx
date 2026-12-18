import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

// grey rows in the list's shape while notifications load
export default function NotificationsLoading() {
  return (
    <Card className="mx-auto max-w-[555px] divide-y">
      <div className="p-4"><Skeleton className="h-4 w-32" /></div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3 p-4">
          <Skeleton className="size-12 rounded-full" />
          <Skeleton className="h-3 flex-1" />
        </div>
      ))}
    </Card>
  );
}
