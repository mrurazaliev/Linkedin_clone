import { cookies } from "next/headers";
import { LANG_COOKIE, translate, type Lang } from "./i18n";

// for Server Components: the language from the cookie, and t() for it
export async function getLang(): Promise<Lang> {
  return (await cookies()).get(LANG_COOKIE)?.value === "ru" ? "ru" : "en";
}

export async function getT() {
  const lang = await getLang();
  return (text: string) => translate(lang, text);
}
