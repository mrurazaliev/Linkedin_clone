"use client";

import { Button } from "@/shared/ui/button";
import { TrashIcon } from "@/shared/ui/icons";

export function DeleteButton({ label, action }: { label: string; action: () => Promise<void> }) {
  return (
    <form action={action} onSubmit={(event) => !confirm(`${label}?`) && event.preventDefault()}>
      <Button type="submit" variant="ghost" size="icon" aria-label={label}>
        <TrashIcon className="size-5" />
      </Button>
    </form>
  );
}
