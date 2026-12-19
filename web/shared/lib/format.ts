// the short units after the number: English like LinkedIn ("5m", "3h"), Russian like LinkedIn in Russian ("5 мин", "3 ч")
const UNITS = {
  en: { now: "now", m: "m", h: "h", d: "d", w: "w", mo: "mo", y: "y" },
  ru: { now: "сейчас", m: " мин", h: " ч", d: " дн.", w: " нед.", mo: " мес.", y: " г." },
};

// "now", "5m", "3h", "2d", "3w", "4mo", "1y": like the time on LinkedIn posts
export function timeAgo(iso: string, lang: "en" | "ru" = "en") {
  const u = UNITS[lang];
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return u.now;
  if (minutes < 60) return `${minutes}${u.m}`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}${u.h}`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}${u.d}`;
  if (days < 30) return `${Math.floor(days / 7)}${u.w}`;
  if (days < 365) return `${Math.floor(days / 30)}${u.mo}`;
  return `${Math.floor(days / 365)}${u.y}`;
}

// "3h ago" / "3 ч назад", "just now" / "только что"
export function timeAgoLong(iso: string, lang: "en" | "ru" = "en") {
  const short = timeAgo(iso, lang);
  if (lang === "ru") return short === "сейчас" ? "только что" : `${short} назад`;
  return short === "now" ? "just now" : `${short} ago`;
}

export function fullName(user: { firstName: string; lastName: string }) {
  return `${user.firstName} ${user.lastName}`;
}

// "IR" for the avatar fallback
export function initials(user: { firstName: string; lastName: string }) {
  return `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();
}
