"use client";

import { createContext, useContext } from "react";
import { translate, type Lang } from "./i18n";

// the root layout reads the cookie on the server and puts the language here for client components
const LangContext = createContext<Lang>("en");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

// the language itself, for words with numbers (countText)
export function useLang() {
  return useContext(LangContext);
}

export function useT() {
  const lang = useContext(LangContext);
  return (text: string) => translate(lang, text);
}
