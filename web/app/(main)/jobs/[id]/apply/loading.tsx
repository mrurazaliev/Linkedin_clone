import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

// the job page while it loads: the top card, then the description and the facts card
export default function JobApplyLoading() {
  return (
    <div className="space-y-4 px-3 sm:px-0">
      <Skeleton className="h-10 w-48 rounded-full" />
      <Card className="space-y-4 p-8">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-10 w-56 rounded-full" />
      </Card>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[1fr_320px]">
        <Card className="space-y-3 p-8">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
          <Skeleton className="h-3 w-4/6" />
        </Card>
        <Card className="hidden space-y-3 p-6 lg:block">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-2/3" />
        </Card>
      </div>
    </div>
  );
}
