"use client";

import { Button } from "@/shared/ui/button";
import { DialogClose, DialogTitle } from "@/shared/ui/dialog";
import { ArrowRightIcon, CloseIcon } from "@/shared/ui/icons";
import { useT } from "@/shared/lib/i18n-client";

// the five occasions of LinkedIn's "Celebrate an occasion"; start = the first line it puts into the post
const OCCASIONS = [
  { title: "Launching a project", hint: "Share a new achievement related to a project.", start: "I'm happy to share that we launched a new project: " },
  { title: "Work anniversary", hint: "Celebrate a work milestone.", start: "Today I celebrate another year at " },
  { title: "Starting a new position", hint: "Tell people about your new job.", start: "I'm happy to share that I'm starting a new position as " },
  { title: "Educational milestone", hint: "Share an educational achievement.", start: "I'm proud to share that I " },
  { title: "Earning a certification", hint: "Celebrate getting a new certificate.", start: "I'm happy to share that I've earned a new certification: " },
];

type Props = { onPick: (start: string) => void; onBack: () => void };

// "Choose an occasion": a list with arrows; a pick goes back to the post with its first words typed in
export function OccasionPicker({ onPick, onBack }: Props) {
  const t = useT();
  return (
    <>
      <div className="flex shrink-0 items-center justify-between border-b px-6 py-4">
        <DialogTitle className="text-xl font-semibold">Choose an occasion</DialogTitle>
        <DialogClose aria-label="Close" className="rounded-full p-2 text-muted-foreground hover:bg-black/8">
          <CloseIcon className="size-6" />
        </DialogClose>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto py-2">
        {OCCASIONS.map((occasion) => (
          <li key={occasion.title}>
            <button type="button" onClick={() => onPick(occasion.start)} className="flex w-full items-center gap-4 px-6 py-4 text-left hover:bg-black/5">
              <span className="flex-1">
                <span className="block text-base font-semibold">{occasion.title}</span>
                <span className="block text-muted-foreground">{occasion.hint}</span>
              </span>
              <ArrowRightIcon className="size-6 shrink-0" />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex shrink-0 justify-end border-t px-6 py-3">
        <Button variant="outline" size="md" onClick={onBack}>{t("Back")}</Button>
      </div>
    </>
  );
}
