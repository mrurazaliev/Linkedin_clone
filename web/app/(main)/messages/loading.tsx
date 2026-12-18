import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

// the list and chat shapes in grey while they load
export default function MessagesLoading() {
  return (
    <Card className="mx-auto flex h-[calc(100dvh-10rem)] max-w-[1128px] overflow-hidden md:h-[calc(100dvh-6.5rem)]">
      <div className="w-full space-y-4 border-r p-4 md:w-1/3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-14 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </div>
        ))}
      </div>
      <div className="hidden flex-1 md:block" />
    </Card>
  );
}
