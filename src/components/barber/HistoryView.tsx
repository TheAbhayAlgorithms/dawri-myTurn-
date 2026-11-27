"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, DollarSign, Users } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import type { DailyHistorySummary } from "@/lib/store/queue-store";
import type { Shop } from "@/types/database";

interface HistoryViewProps {
  shop: Shop;
  days: DailyHistorySummary[];
}

export function HistoryView({ shop, days }: HistoryViewProps) {
  const grandTotal = days.reduce((sum, d) => sum + d.totalAmount, 0);
  const totalUsers = days.reduce((sum, d) => sum + d.totalCustomers, 0);

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-16">
      <header className="sticky top-0 z-20 border-b border-[#E7E5E0] bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E5E0] bg-white text-[#0B3D2E] hover:bg-stone-50"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <BrandLogo size="sm" href="/dashboard" />
          </div>
          <LanguageToggle />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-6 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
            {shop.name}
          </p>
          <h1 className="text-2xl font-extrabold text-[#0F1F1A] mt-0.5">
            Daily Earnings & History
          </h1>
        </div>

        {/* Summary Cards */}
        <section className="grid grid-cols-2 gap-3.5">
          <div className="rounded-2xl bg-[#0B3D2E] p-5 text-white shadow-sm">
            <p className="text-xs font-semibold text-emerald-200 inline-flex items-center gap-1">
              <DollarSign className="h-3.5 w-3.5" />
              Total Earned (All Days)
            </p>
            <p className="mt-2 text-4xl font-extrabold tabular-nums">
              ${grandTotal}
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 border border-[#E7E5E0] shadow-sm">
            <p className="text-xs font-semibold text-[#6B7280] inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              Total Customers
            </p>
            <p className="mt-2 text-4xl font-extrabold text-[#0F1F1A] tabular-nums">
              {totalUsers}
            </p>
          </div>
        </section>

        {/* Day-by-Day List */}
        <section className="space-y-3">
          {days.length === 0 ? (
            <div className="rounded-3xl bg-white p-8 border border-[#E7E5E0] text-center text-sm text-[#6B7280]">
              No history recorded yet.
            </div>
          ) : (
            days.map((day) => (
              <div
                key={day.date}
                className="rounded-3xl bg-white p-5 border border-[#E7E5E0] shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#0B3D2E]" />
                    <span className="font-extrabold text-[#0F1F1A] tabular-nums">
                      {day.date}
                    </span>
                    <span className="text-xs text-[#6B7280]">
                      ({day.totalCustomers} customers • {day.servedCount} done)
                    </span>
                  </div>
                  <span className="rounded-xl bg-emerald-50 px-3.5 py-1.5 text-base font-extrabold text-[#0B3D2E] border border-emerald-200 tabular-nums">
                    ${day.totalAmount}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {day.categories.map((cat) => (
                    <span
                      key={cat.name}
                      className="rounded-full bg-[#FAF8F5] border border-[#E7E5E0] px-3 py-1 text-xs font-semibold text-[#0F1F1A]"
                    >
                      {cat.name}: <strong>{cat.count}</strong> (${cat.amount})
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}
