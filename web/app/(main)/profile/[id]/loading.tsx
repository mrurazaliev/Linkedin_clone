import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

// the profile's shape while it loads: cover, round photo, name lines, then two section cards
export default function ProfileLoading() {
  return (
    <div className="space-y-2 lg:mr-[324px]">
      <Card className="overflow-hidden">
        <Skeleton className="h-24 rounded-none sm:h-50" />
        <div className="flow-root space-y-2 px-4 pb-5 sm:px-6">
          <Skeleton className="-mt-14 size-28 rounded-full border-4 border-white sm:-mt-28 sm:size-38" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-1/4" />
        </div>
      </Card>
      {[0, 1].map((i) => (
        <Card key={i} className="space-y-3 p-6">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </Card>
      ))}
    </div>
  );
}
