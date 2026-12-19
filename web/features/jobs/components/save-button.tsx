"use client";

import { useState, useTransition } from "react";
import { Button } from "@/shared/ui/button";
import { toggleSaveJob } from "../actions";

// "Save" next to Apply; "Saved" after a click (the Job tracker lists saved jobs). A second click takes it back
export function SaveButton({ jobId, saved }: { jobId: number; saved: boolean }) {
  const [now, setNow] = useState(saved);
  const [pending, startTransition] = useTransition();

  return (
    <Button size="md" variant="outline" disabled={pending} aria-pressed={now}
      onClick={() => startTransition(async () => setNow(await toggleSaveJob(jobId)))}>
      {now ? "Saved" : "Save"}
    </Button>
  );
}
