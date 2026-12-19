"use client";

import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "./dialog";
import { CloseIcon } from "./icons";
import { cn } from "@/shared/lib/utils";

// LinkedIn's modal on top of shadcn/ui's Dialog: title bar with ×, body p-6.
// Dialog gives Esc, click outside, focus trap and the fade for free. className: a wider modal (sm:max-w-3xl)
type Props = { title: string; onClose: () => void; children: React.ReactNode; className?: string };

export function Modal({ title, onClose, children, className }: Props) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className={cn("max-h-[84vh] gap-0 overflow-y-auto border-none bg-card p-0 sm:max-w-xl", className)}>
        <div className="flex items-center justify-between border-b px-6 py-4">
          <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
          <DialogClose aria-label="Close" className="rounded-full p-2 text-muted-foreground hover:bg-black/8">
            <CloseIcon className="size-6" />
          </DialogClose>
        </div>
        <DialogDescription className="sr-only">{title}</DialogDescription>
        <div className="p-6">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
