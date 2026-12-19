"use client";

import { cn } from "@/shared/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { CaretDownIcon, CommentIcon, CommentOffIcon, EyeIcon, GlobeIcon, NetworkIcon } from "@/shared/ui/icons";

type Option<T extends string> = { value: T; label: string; Icon: React.ComponentType<{ className?: string }> };

export type Visibility = "anyone" | "connections";
export type CommentsSetting = "anyone" | "connections" | "off";

const VISIBILITY: Option<Visibility>[] = [
  { value: "anyone", label: "Anyone", Icon: GlobeIcon },
  { value: "connections", label: "Connections only", Icon: NetworkIcon },
];

const COMMENTS: Option<CommentsSetting>[] = [
  { value: "anyone", label: "Anyone", Icon: GlobeIcon },
  { value: "connections", label: "Connections only", Icon: NetworkIcon },
  { value: "off", label: "Off", Icon: CommentOffIcon },
];

// a grey pill that opens a small card with round choices (shadcn/ui Popover), like LinkedIn's post window
function Picker<T extends string>({ title, pill, PillIcon, options, value, onChange }: {
  title: string; pill: string; PillIcon: React.ComponentType<{ className?: string }>;
  options: Option<T>[]; value: T; onChange: (value: T) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger className="flex items-center gap-1.5 rounded-full bg-black/8 px-3 py-1 font-semibold hover:bg-black/12 data-[state=open]:bg-black/12">
        <PillIcon className="size-4" /> {pill} <CaretDownIcon className="size-3" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 rounded-lg border-none p-0 py-3 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]">
        <p className="px-5 pb-2 text-base font-semibold">{title}</p>
        <div role="radiogroup" aria-label={title}>
          {options.map(({ value: v, label, Icon }) => (
            <button key={v} type="button" role="radio" aria-checked={v === value} onClick={() => onChange(v)}
              className="flex w-full items-center gap-3 px-5 py-2.5 text-left hover:bg-black/5">
              <Icon className="size-6" />
              <span className="flex-1 font-semibold text-muted-foreground">{label}</span>
              {/* LinkedIn's radio: an empty ring, green with a white dot when chosen */}
              <span className={cn("flex size-6 items-center justify-center rounded-full ring-1 ring-black/60", v === value && "bg-[#01754f] ring-[#01754f]")}>
                {v === value && <span className="size-2 rounded-full bg-white" />}
              </span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function VisibilityPicker({ value, onChange }: { value: Visibility; onChange: (value: Visibility) => void }) {
  return (
    <Picker title="Who can see your post?" pill={value === "anyone" ? "Post to Anyone" : "Connections only"} PillIcon={EyeIcon}
      options={VISIBILITY} value={value} onChange={onChange} />
  );
}

export function CommentsPicker({ value, onChange }: { value: CommentsSetting; onChange: (value: CommentsSetting) => void }) {
  const label = COMMENTS.find((o) => o.value === value)?.label ?? "Anyone";
  return (
    <Picker title="Comment settings" pill={`Comments: ${label}`} PillIcon={CommentIcon}
      options={COMMENTS} value={value} onChange={onChange} />
  );
}
