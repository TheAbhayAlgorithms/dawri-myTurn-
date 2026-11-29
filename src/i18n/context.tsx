"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import en from "./en.json";
import hi from "./hi.json";

export type Locale = "en" | "hi";
type Dictionary = typeof en;

interface I18nContextValue {
  locale: Locale;
  dir: "ltr";
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (key: keyof Dictionary, vars?: Record<string, string | number>) => string;
}

const dictionaries: Record<Locale, Dictionary> = { en, hi };

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = "ltr";
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("dawri_locale", next);
    }
  };

  const toggleLocale = () => {
    setLocale(locale === "en" ? "hi" : "en");
  };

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
        dir: "ltr",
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
