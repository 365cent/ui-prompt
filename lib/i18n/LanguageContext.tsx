"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import type { I18nText, Language, UrlLang } from "@/lib/data/types";
import {
  languageToUrlLang,
  persistLanguage,
  resolveI18nValue,
  translate,
  urlLangToLanguage,
} from "./config";

interface LanguageContextValue {
  language: Language;
  urlLang: UrlLang;
  t: (key: string, params?: Record<string, string | number>) => string;
  resolveI18n: (raw: I18nText | undefined | null) => string;
  getAlternateLangHref: (pathname: string, search?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  urlLang,
  children,
}: {
  urlLang: UrlLang;
  children: ReactNode;
}) {
  const language = urlLangToLanguage(urlLang);

  useEffect(() => {
    document.documentElement.lang = language;
    persistLanguage(language);
  }, [language]);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) =>
      translate(language, key, params),
    [language]
  );

  const resolveI18n = useCallback(
    (raw: I18nText | undefined | null) => resolveI18nValue(raw, language, t),
    [language, t]
  );

  const getAlternateLangHref = useCallback(
    (pathname: string, search = "") => {
      const nextUrlLang: UrlLang = urlLang === "zh" ? "en" : "zh";
      const match = pathname.match(/^\/(zh|en)(\/.*)?$/);
      const rest = match ? match[2] || "" : pathname;
      const query = search ? (search.startsWith("?") ? search : `?${search}`) : "";
      return `/${nextUrlLang}${rest}${query}`;
    },
    [urlLang]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      urlLang: languageToUrlLang(language),
      t,
      resolveI18n,
      getAlternateLangHref,
    }),
    [language, t, resolveI18n, getAlternateLangHref]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
