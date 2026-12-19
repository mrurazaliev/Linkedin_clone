// shadcn/ui Switch (new-york-v4) on radix-ui, LinkedIn green when on; sends "on" under `name` when on
"use client";

import { Switch as SwitchPrimitive } from "radix-ui";
import { cn } from "@/shared/lib/utils";

export function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent bg-black/30 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-primary/20 data-[state=checked]:bg-success",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="pointer-events-none block size-5 rounded-full bg-white shadow-sm transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0" />
    </SwitchPrimitive.Root>
  );
}
