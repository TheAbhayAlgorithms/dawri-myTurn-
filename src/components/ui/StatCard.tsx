"use client";

import React from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  variant?: "light" | "forest";
}

export function StatCard({ label, value, variant = "light" }: StatCardProps) {
  const isForest = variant === "forest";

  return (
    <div
      className={`rounded-2xl p-5 shadow-sm transition-all duration-300 ${
        isForest
          ? "bg-[#0B3D2E] text-white"
          : "bg-white text-[#0F1F1A] border border-[#E7E5E0]"
      }`}
    >
      <p
        className={`text-xs font-semibold uppercase tracking-wider ${
          isForest ? "text-emerald-200/90" : "text-[#6B7280]"
        }`}
      >
        {label}
      </p>
      <p className="mt-2 text-5xl font-extrabold tracking-tight tabular-nums leading-none">
        {value}
      </p>
    </div>
  );
}
