"use client";

import React from "react";
import Link from "next/link";
import { Clock, MapPin, Scissors, Users } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { useI18n } from "@/i18n/context";
import type { Service, Shop } from "@/types/database";

interface ShopViewProps {
  shop: Shop;
  services: Service[];
  waitingCount: number;
  nowServingNumber: number | null;
}

const DAY_LABELS: Record<keyof Shop["hours"], { en: string; ar: string }> = {
  mon: { en: "Mon", ar: "الإثنين" },
  tue: { en: "Tue", ar: "الثلاثاء" },
  wed: { en: "Wed", ar: "الأربعاء" },
  thu: { en: "Thu", ar: "الخميس" },
  fri: { en: "Fri", ar: "الجمعة" },
  sat: { en: "Sat", ar: "السبت" },
  sun: { en: "Sun", ar: "الأحد" },
};

export function ShopView({
  shop,
  services,
  waitingCount,
  nowServingNumber,
}: ShopViewProps) {
  const { locale, t } = useI18n();
  const shopName = locale === "ar" && shop.name_ar ? shop.name_ar : shop.name;

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-24">
      <header className="sticky top-0 z-20 border-b border-[#E7E5E0] bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3.5">
          <BrandLogo size="sm" />
          <div className="flex items-center gap-2">
            <StatusBadge isOpen={shop.is_open} />
            <LanguageToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 pt-6 space-y-5">
        {/* Shop Hero Card */}
        <section className="rounded-3xl bg-white p-6 border border-[#E7E5E0] shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0F1F1A]">
                {shopName}
              </h1>
              {shop.address && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-[#6B7280]">
                  <MapPin className="h-4 w-4 text-[#0B3D2E] shrink-0" />
                  <span>{shop.address}</span>
                </p>
              )}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl bg-[#FAF8F5] p-3 border border-[#E7E5E0]">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Now Serving
              </p>
              <p className="mt-1 text-xl font-extrabold text-[#0B3D2E] tabular-nums">
                {nowServingNumber ? `#${nowServingNumber}` : "—"}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF8F5] p-3 border border-[#E7E5E0]">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                {t("waiting")}
              </p>
              <p className="mt-1 text-xl font-extrabold text-[#0B3D2E] tabular-nums inline-flex items-center justify-center gap-1">
                <Users className="h-4 w-4 text-[#10B981]" />
                {waitingCount}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF8F5] p-3 border border-[#E7E5E0]">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Avg. Cut
              </p>
              <p className="mt-1 text-xl font-extrabold text-[#0B3D2E] tabular-nums">
                {shop.avg_cut_minutes}m
              </p>
            </div>
          </div>
        </section>

        {/* Price List */}
        <section className="rounded-3xl bg-white p-6 border border-[#E7E5E0] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Scissors className="h-4 w-4 text-[#0B3D2E]" />
            <h2 className="text-base font-bold text-[#0F1F1A]">{t("services")}</h2>
          </div>
          <div className="divide-y divide-[#E7E5E0]">
            {services.map((svc) => (
              <div
                key={svc.id}
                className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-semibold text-[#0F1F1A]">
                    {locale === "ar" && svc.name_ar ? svc.name_ar : svc.name}
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    ≈ {svc.duration_minutes} min
                  </p>
                </div>
                <span className="rounded-xl bg-[#FAF8F5] px-3 py-1.5 text-sm font-bold text-[#0B3D2E] border border-[#E7E5E0] tabular-nums">
                  ${Number(svc.price).toFixed(0)}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Working Hours */}
        <section className="rounded-3xl bg-white p-6 border border-[#E7E5E0] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-4 w-4 text-[#0B3D2E]" />
            <h2 className="text-base font-bold text-[#0F1F1A]">
              {t("workingHours")}
            </h2>
          </div>
          <div className="space-y-2 text-sm">
            {(Object.keys(DAY_LABELS) as Array<keyof Shop["hours"]>).map(
              (day) => {
                const h = shop.hours?.[day];
                if (!h) return null;
                return (
                  <div
                    key={day}
                    className="flex items-center justify-between text-[#0F1F1A]"
                  >
                    <span className="font-medium text-[#6B7280]">
                      {DAY_LABELS[day][locale]}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {h.closed ? t("closed") : `${h.open} – ${h.close}`}
                    </span>
                  </div>
                );
              }
            )}
          </div>
        </section>
      </main>

      {/* Sticky Join CTA */}
      <div className="fixed bottom-0 inset-x-0 z-20 border-t border-[#E7E5E0] bg-[#FAF8F5]/95 backdrop-blur-sm p-4">
        <div className="mx-auto max-w-md">
          {shop.is_open ? (
            <Link
              href={`/shop/${shop.slug}/join`}
              className="flex w-full items-center justify-center rounded-2xl bg-[#0B3D2E] px-6 py-4 text-base font-bold text-white shadow-md hover:bg-[#14533F] active:scale-[0.99] transition"
            >
              {t("joinQueue")}
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="flex w-full items-center justify-center rounded-2xl bg-stone-200 px-6 py-4 text-base font-bold text-stone-500 cursor-not-allowed"
            >
              {t("closed")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
