"use client";

import { useId, useState } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { cn } from "@/shared/lib/utils";
import { Input } from "./input";

type Props = Omit<React.ComponentProps<"input">, "value" | "onChange" | "onSelect"> & {
  value: string;
  onValueChange: (value: string) => void;
  items: string[];
  // what happens when a suggestion is picked; by default it goes into the box
  onPick?: (item: string) => void;
  // Enter with no suggestion highlighted (the chip input adds what was typed)
  onEnter?: () => void;
};

// a text box with suggestions under it while you type, like LinkedIn's "Ex: Frontend developer" boxes.
// Any text is allowed; the list only helps. Arrows move, Enter picks, Esc closes
export function Combobox({ value, onValueChange, items, onPick, onEnter, className, ...inputProps }: Props) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const query = value.trim().toLowerCase();
  // words that start with what was typed come first, then the ones that only contain it
  const matches = query
    ? [...items.filter((item) => item.toLowerCase().startsWith(query)), ...items.filter((item) => !item.toLowerCase().startsWith(query) && item.toLowerCase().includes(query))]
        .filter((item) => item.toLowerCase() !== query)
        .slice(0, 6)
    : [];
  const shown = open && matches.length > 0;

  function pick(item: string) {
    if (onPick) onPick(item);
    else onValueChange(item);
    setOpen(false);
    setActive(-1);
  }

  return (
    <PopoverPrimitive.Root open={shown}>
      <PopoverPrimitive.Anchor asChild>
        <div className={cn("w-full", className)}>
          <Input
            {...inputProps}
            value={value}
            role="combobox"
            aria-expanded={shown}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={shown && active >= 0 ? `${listId}-${active}` : undefined}
            autoComplete="off"
            onChange={(event) => {
              onValueChange(event.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onBlur={() => setOpen(false)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && matches.length) {
                event.preventDefault();
                setOpen(true);
                setActive((active + 1) % matches.length);
              } else if (event.key === "ArrowUp" && matches.length) {
                event.preventDefault();
                setActive(active <= 0 ? matches.length - 1 : active - 1);
              } else if (event.key === "Escape") {
                setOpen(false);
              } else if (event.key === "Enter") {
                if (shown && active >= 0) {
                  event.preventDefault();
                  pick(matches[active]);
                } else if (onEnter) {
                  event.preventDefault();
                  onEnter();
                  setOpen(false);
                }
              }
            }}
          />
        </div>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={4}
          // the focus stays in the text box
          onOpenAutoFocus={(event) => event.preventDefault()}
          className="z-50 w-(--radix-popover-trigger-width) rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=open]:fade-in-0"
        >
          <ul id={listId} role="listbox">
            {matches.map((item, i) => (
              <li
                key={item}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                // mousedown, not click: picks before the box loses focus and closes the list
                onMouseDown={(event) => {
                  event.preventDefault();
                  pick(item);
                }}
                onMouseEnter={() => setActive(i)}
                className={cn("cursor-pointer rounded-md px-3 py-2", i === active && "bg-accent")}
              >
                <Highlight text={item} query={query} />
              </li>
            ))}
          </ul>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

// the typed part in bold, like LinkedIn's suggestions
function Highlight({ text, query }: { text: string; query: string }) {
  const at = text.toLowerCase().indexOf(query);
  if (at < 0 || !query) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <b className="font-semibold">{text.slice(at, at + query.length)}</b>
      {text.slice(at + query.length)}
    </>
  );
}
