"use client";

import React from "react";
import Link from "next/link";
import { Scissors } from "lucide-react";
import { useI18n } from "@/i18n/context";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
}

export function BrandLogo({ href = "/", size = "md" }: BrandLogoProps) {
  const { t } = useI18n();

  const boxSize =
    size === "sm"
      ? "h-8 w-8 rounded-lg"
      : size === "lg"
        ? "h-11 w-11 rounded-xl"
        : "h-9 w-9 rounded-xl";
  const iconSize = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-5 w-5" : "h-4 w-4";
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${boxSize} bg-[#0B3D2E] flex items-center justify-center shadow-sm shrink-0`}
        aria-hidden="true"
      >
        <Scissors className={`${iconSize} text-white`} strokeWidth={2.2} />
      </span>
      <span className={`${textSize} font-bold tracking-tight text-[#0B3D2E]`}>
        {t("brand")}
      </span>
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center focus:outline-none">
        {content}
      </Link>
    );
  }

  return content;
}
