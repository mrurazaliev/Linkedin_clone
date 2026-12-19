"use client";

import { cn } from "@/shared/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

type Props = React.ComponentProps<"button"> & { label: string };

// an icon button with a shadcn/ui Tooltip; label is both the tooltip and the screen-reader name.
// Without onClick it is a "coming soon" button: it shows, says so on hover, and does nothing.
// aria-disabled, not disabled: a disabled button gets no hover, so its tooltip would never show
export function TooltipButton({ label, onClick, className, children, ...props }: Props) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          aria-disabled={!onClick}
          aria-label={label}
          className={cn("rounded-full", onClick ? "hover:bg-black/8" : "cursor-not-allowed", className)}
          {...props}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
