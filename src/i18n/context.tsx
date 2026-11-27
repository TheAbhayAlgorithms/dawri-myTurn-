"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import en from "./en.json";
import ar from "./ar.json";

export type Locale = "en" | "ar";
type Dictionary = typeof en;

interface I18nContextValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (key: keyof Dictionary, vars?: Record<string, string | number>) => string;
}

const dictionaries: Record<Locale, Dictionary> = { en, ar };

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("ehleqli_locale") as Locale | null;
    if (saved === "en" || saved === "ar") {
      setLocaleState(saved);
    }
  }, []);

  useEffect(() => {
    const dir = locale === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    window.localStorage.setItem("ehleqli_locale", locale);
  }, [locale]);

  const setLocale = (next: Locale) => setLocaleState(next);
  const toggleLocale = () => setLocaleState((prev) => (prev === "en" ? "ar" : "en"));

  const t = (key: keyof Dictionary, vars?: Record<string, string | number>) => {
    let text = dictionaries[locale][key] ?? dictionaries.en[key] ?? String(key);
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        text = text.replaceAll(`{{${k}}}`, String(v));
      }
    }
    return text;
  };

  return (
    <I18nContext.Provider
      value={{
        locale,
        dir: locale === "ar" ? "rtl" : "ltr",
        setLocale,
        toggleLocale,
        t,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return ctx;
}
