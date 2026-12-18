"use client";

import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";

// any error thrown while a (main) page loads ends here: the message and a way to try again
export default function PageError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <Card className="mx-auto max-w-[555px] p-6 text-center">
      <h2 className="text-lg font-semibold">Something went wrong</h2>
      <p className="mt-1 text-muted-foreground">{error.message}</p>
      <Button className="mt-4" variant="outline" onClick={reset}>Try again</Button>
    </Card>
  );
}
