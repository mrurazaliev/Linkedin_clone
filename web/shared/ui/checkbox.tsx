// shadcn/ui Checkbox (new-york-v4) on radix-ui, with a label next to it; sends "on" under `name` when ticked
"use client";

import { useId } from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { cn } from "@/shared/lib/utils";
import { CheckIcon } from "./icons";

export function Checkbox({ label, className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root> & { label: string }) {
  const id = useId();
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <CheckboxPrimitive.Root
        id={id}
        className="peer size-5 shrink-0 rounded-[5px] border border-black/40 bg-white shadow-xs transition-colors outline-none hover:border-black/70 focus-visible:ring-[3px] focus-visible:ring-primary/20 data-[state=checked]:border-success data-[state=checked]:bg-success data-[state=checked]:text-white"
        {...props}
      >
        <CheckboxPrimitive.Indicator className="flex items-center justify-center">
          <CheckIcon className="size-4" strokeWidth={3} />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      <label htmlFor={id} className="cursor-pointer select-none">{label}</label>
    </div>
  );
}
