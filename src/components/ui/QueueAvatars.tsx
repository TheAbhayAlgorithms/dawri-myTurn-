"use client";

import React from "react";
import { User } from "lucide-react";
import { useI18n } from "@/i18n/context";

interface QueueAvatarsProps {
  aheadCount: number;
  maxIcons?: number;
}

/**
 * Displays a row of person icons for people ahead (grey),
 * the customer's own position highlighted in orange,
 * and a dark green "more" chip at the end.
 */
export function QueueAvatars({ aheadCount, maxIcons = 5 }: QueueAvatarsProps) {
  const { t } = useI18n();
  const visibleAhead = Math.min(aheadCount, maxIcons);
  const overflow = Math.max(0, aheadCount - maxIcons);

  return (
    <div className="flex items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3.5 border border-[#E7E5E0] shadow-sm">
      <div className="flex items-center gap-1.5 flex-wrap">
        {Array.from({ length: visibleAhead }).map((_, idx) => (
          <span
            key={idx}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-400 transition-all duration-300"
            title="Customer ahead"
          >
            <User className="h-4 w-4" strokeWidth={2.2} />
          </span>
        ))}

        {/* Customer's own position highlighted orange */}
        <span
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F97316] text-white shadow-sm ring-2 ring-orange-200 transition-all duration-300"
          title="You"
        >
          <User className="h-4 w-4" strokeWidth={2.5} />
        </span>
      </div>

      <span className="inline-flex items-center rounded-full bg-[#0B3D2E] px-3 py-1 text-xs font-semibold text-white shrink-0">
        {overflow > 0 ? `+${overflow} ${t("more")}` : t("more")}
      </span>
    </div>
  );
}
