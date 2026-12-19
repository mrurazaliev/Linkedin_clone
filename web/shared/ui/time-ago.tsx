"use client";

import { timeAgo, timeAgoLong } from "@/shared/lib/format";
import { useLang } from "@/shared/lib/i18n-client";

// "3h" (or "3h ago" with long), in the site's language, with the full date on hover.
// A client component, so server and client components can both show it
export function TimeAgo({ iso, long = false, className }: { iso: string; long?: boolean; className?: string }) {
  const lang = useLang();
  return (
    <time dateTime={iso} title={new Date(iso).toLocaleString(lang === "ru" ? "ru-RU" : "en-GB")} className={className} suppressHydrationWarning>
      {long ? timeAgoLong(iso, lang) : timeAgo(iso, lang)}
    </time>
  );
}
