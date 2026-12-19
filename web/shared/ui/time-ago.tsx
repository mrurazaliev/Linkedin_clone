"use client";

import { timeAgo, timeAgoLong } from "@/shared/lib/format";
import { useLang } from "@/shared/lib/i18n-client";

export function TimeAgo({ iso, long = false, className }: { iso: string; long?: boolean; className?: string }) {
  const lang = useLang();
  return (
    <time dateTime={iso} title={new Date(iso).toLocaleString(lang === "ru" ? "ru-RU" : "en-GB")} className={className} suppressHydrationWarning>
      {long ? timeAgoLong(iso, lang) : timeAgo(iso, lang)}
    </time>
  );
}
