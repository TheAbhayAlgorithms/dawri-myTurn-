"use client";

import React from "react";
import { Globe } from "lucide-react";
import { useI18n } from "@/i18n/context";

export function LanguageToggle() {
  const { locale, toggleLocale } = useI18n();

  return (
    <button
      type="button"
      onClick={toggleLocale}
      className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] shadow-xs hover:bg-stone-50 active:scale-95 transition cursor-pointer"
      aria-label="Toggle language"
    >
      <Globe className="h-3.5 w-3.5" />
      <span>{locale === "en" ? "عربي" : "EN"}</span>
    </button>
  );
}
