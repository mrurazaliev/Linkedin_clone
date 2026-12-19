"use client";

import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "./dialog";
import { CloseIcon } from "./icons";

// LinkedIn's modal on top of shadcn/ui's Dialog: title bar with ×, body p-6.
// Dialog gives Esc, click outside, focus trap and the fade for free
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className="max-h-[84vh] gap-0 overflow-y-auto border-none bg-card p-0 sm:max-w-xl">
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
