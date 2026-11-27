"use client";

import React from "react";
import { useI18n } from "@/i18n/context";

interface StatusBadgeProps {
  isOpen: boolean;
  label?: string;
}

export function StatusBadge({ isOpen, label }: StatusBadgeProps) {
  const { t } = useI18n();

  if (isOpen) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
        <span className="h-2 w-2 rounded-full bg-[#10B981] animate-live-dot" />
        <span>{label ?? t("live")}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600 ring-1 ring-stone-200">
      <span className="h-2 w-2 rounded-full bg-stone-400" />
      <span>{label ?? t("closed")}</span>
    </span>
  );
}
