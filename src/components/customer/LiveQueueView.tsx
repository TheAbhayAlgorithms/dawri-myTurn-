"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, LogOut, RotateCcw } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StatCard } from "@/components/ui/StatCard";
import { QueueAvatars } from "@/components/ui/QueueAvatars";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { useI18n } from "@/i18n/context";
import type { PublicQueueEntry, Service, Shop } from "@/types/database";

interface LiveQueueViewProps {
  initialEntry: PublicQueueEntry;
  initialShop: Shop;
  initialService: Service | null;
  initialAheadCount: number;
}

export function LiveQueueView({
  initialEntry,
  initialShop,
  initialService,
  initialAheadCount,
}: LiveQueueViewProps) {
  const { locale, t } = useI18n();
  const [entry, setEntry] = useState<PublicQueueEntry>(initialEntry);
  const [shop, setShop] = useState<Shop>(initialShop);
  const [service] = useState<Service | null>(initialService);
  const [aheadCount, setAheadCount] = useState<number>(initialAheadCount);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/queue/${entry.id}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setEntry(data.entry);
      setShop(data.shop);
      setAheadCount(data.aheadCount);
    } catch {
      // Silently ignore transient offline poll errors
    }
  }, [entry.id]);

  useEffect(() => {
    const timer = setInterval(refresh, 2500);
    return () => clearInterval(timer);
  }, [refresh]);

  async function handleAction(action: "leave" | "rejoin") {
    setBusy(true);
    try {
      const res = await fetch(`/api/queue/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        await refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  const shopName = locale === "ar" && shop.name_ar ? shop.name_ar : shop.name;
  const serviceName = service
    ? locale === "ar" && service.name_ar
      ? service.name_ar
      : service.name
    : null;

  const isCalledOrActive =
    entry.status === "called" || entry.status === "in_service";
  const isFinished =
    entry.status === "done" ||
    entry.status === "cancelled" ||
    entry.status === "no_show";

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-12">
      {/* Header with Ehleqli wordmark + green ● Live indicator */}
      <header className="border-b border-[#E7E5E0] bg-[#FAF8F5]">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-4">
          <BrandLogo href={`/shop/${shop.slug}`} />
          <div className="flex items-center gap-2">
            <StatusBadge isOpen={shop.is_open} />
            <LanguageToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 pt-5 space-y-4">
        {/* Shop name below header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F1F1A]">
              {shopName}
            </h1>
            {serviceName && (
              <p className="text-xs font-medium text-[#6B7280] mt-0.5">
                {entry.customer_name} • {serviceName}
              </p>
            )}
          </div>
          {isCalledOrActive && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-[#F97316]">
              <Bell className="h-3.5 w-3.5" />
              {entry.status === "in_service" ? "In Chair" : "Called"}
            </span>
          )}
        </div>

        {/* Two stat cards side by side: "Your no." (white) and "Ahead" (dark green) */}
        <div className="grid grid-cols-2 gap-3.5">
          <StatCard label={t("yourNo")} value={entry.number} variant="light" />
          <StatCard
            label={t("ahead")}
            value={isFinished ? 0 : aheadCount}
            variant="forest"
          />
        </div>

        {/* Row of person icons showing people ahead + orange "you" + dark green "more" chip */}
        {!isFinished && <QueueAvatars aheadCount={aheadCount} />}

        {/* Circular progress ring with minutes inside + "Your turn in N min" beside it */}
        <section className="flex items-center gap-4 rounded-3xl bg-white p-5 border border-[#E7E5E0] shadow-sm">
          <ProgressRing
            minutes={isCalledOrActive ? 0 : entry.eta_minutes}
            maxMinutes={Math.max(30, shop.avg_cut_minutes * 4)}
          />
          <div>
            {entry.status === "waiting" && (
              <p className="text-lg font-extrabold text-[#0F1F1A] leading-snug">
                {entry.eta_minutes <= 2
                  ? t("yourTurnNow")
                  : t("yourTurnIn", { min: entry.eta_minutes })}
              </p>
            )}
            {isCalledOrActive && (
              <p className="text-lg font-extrabold text-[#0B3D2E] leading-snug">
                {t("yourTurnNow")}
              </p>
            )}
            {entry.status === "done" && (
              <p className="text-lg font-extrabold text-[#0B3D2E]">
                Cut complete — see you next time!
              </p>
            )}
            {entry.status === "cancelled" && (
              <p className="text-lg font-extrabold text-stone-600">
                You left the queue.
              </p>
            )}
            {entry.status === "no_show" && (
              <p className="text-lg font-extrabold text-amber-700">
                Marked as no-show.
              </p>
            )}
            <p className="mt-1 text-xs text-[#6B7280]">
              Updates live automatically — no refresh needed.
            </p>
          </div>
        </section>

        {/* Bottom pill: "Avg. cut ≈ 12 min" */}
        <div className="flex justify-center pt-1">
          <span className="inline-flex items-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#0B3D2E] border border-[#E7E5E0] shadow-xs">
            {t("avgCutPill", { min: shop.avg_cut_minutes })}
          </span>
        </div>

        {/* Leave-queue / Re-join actions */}
        <div className="pt-3 flex items-center justify-center gap-3">
          {!isFinished ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleAction("leave")}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#E7E5E0] bg-white px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 active:scale-95 transition cursor-pointer disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" />
              {t("leaveQueue")}
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleAction("rejoin")}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0B3D2E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#14533F] active:scale-95 transition cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" />
              {t("rejoinQueue")}
            </button>
          )}
          <Link
            href={`/shop/${shop.slug}`}
            className="text-sm font-semibold text-[#0B3D2E] hover:underline px-3 py-2"
          >
            Shop info
          </Link>
        </div>
      </main>
    </div>
  );
}
