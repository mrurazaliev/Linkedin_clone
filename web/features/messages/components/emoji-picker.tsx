"use client";

import { useT } from "@/shared/lib/i18n-client";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { SmileIcon } from "@/shared/ui/icons";

// The smiley button under the chat box: a grid of emoji to put in the message.
// The button is our SVG icon; the emoji themselves are text the person sends, like on LinkedIn
const EMOJI = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🙂", "😉", "😊", "😍", "🥰", "😘", "😎", "🤩", "🤔",
  "😐", "😴", "😢", "😭", "😡", "😮", "😱", "🥳", "🙏", "👍", "👎", "👏", "🙌", "💪", "👋", "🤝",
  "❤️", "💙", "💚", "🔥", "✨", "🎉", "🎂", "💯", "✅", "❌", "⭐", "💡", "📌", "📎", "💼", "🚀",
];

export function EmojiPicker({ onPick }: { onPick: (emoji: string) => void }) {
  const t = useT();
  return (
    <Popover>
      <PopoverTrigger aria-label={t("Add an emoji")} className="rounded-full p-2 text-muted-foreground outline-none hover:bg-black/8">
        <SmileIcon className="size-5" />
      </PopoverTrigger>
      <PopoverContent align="start" side="top" className="w-72 p-2">
        <div className="grid grid-cols-8 gap-1">
          {EMOJI.map((emoji) => (
            <button key={emoji} type="button" onClick={() => onPick(emoji)} aria-label={emoji}
              className="rounded p-1 text-xl leading-none hover:bg-black/8">
              {emoji}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
