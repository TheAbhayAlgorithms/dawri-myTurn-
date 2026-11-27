"use client";

import React from "react";

interface ProgressRingProps {
  minutes: number;
  maxMinutes?: number;
  size?: number;
  strokeWidth?: number;
}

export function ProgressRing({
  minutes,
  maxMinutes = 60,
  size = 84,
  strokeWidth = 7,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(minutes, maxMinutes));
  const progress = maxMinutes > 0 ? 1 - clamped / maxMinutes : 1;
  const offset = circumference * (1 - Math.max(0.08, progress));

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#E7E5E0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#0B3D2E"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-extrabold text-[#0B3D2E] tabular-nums leading-none">
          {minutes}
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] mt-0.5">
          min
        </span>
      </div>
    </div>
  );
}
