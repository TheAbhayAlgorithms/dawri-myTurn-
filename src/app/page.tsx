"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Bell, Clock, Scissors, Smartphone } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { BarbershopIllustration } from "@/components/landing/BarbershopIllustration";
import { WaitlistForm } from "@/components/landing/WaitlistForm";
import { useI18n } from "@/i18n/context";

export default function LandingPage() {
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0F1F1A]">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-[#E7E5E0] bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <BrandLogo />
          <div className="flex items-center gap-2.5">
            <Link
              href="/shop/abu-khaled-barbers"
              className="hidden sm:inline-flex text-sm font-semibold text-[#0B3D2E] hover:underline px-2"
            >
              {t("tryDemoShop")}
            </Link>
            <Link
              href="/dashboard"
              className="rounded-full bg-[#0B3D2E] px-4 py-2 text-xs font-bold text-white hover:bg-[#14533F] transition"
            >
              {t("barberDashboard")}
            </Link>
            <LanguageToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:py-16 space-y-16">
        {/* Hero */}
        <section className="grid items-center gap-8 md:grid-cols-2">
          <div className="space-y-5">
            <StatusBadge isOpen={true} label="ehleqli.com" />
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0B3D2E] leading-[1.12]">
              {t("tagline")}
            </h1>
            <p className="text-base sm:text-lg text-[#6B7280] leading-relaxed">
              {t("heroSubtitle")}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/shop/abu-khaled-barbers"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#0B3D2E] px-6 py-4 text-sm font-bold text-white shadow-md hover:bg-[#14533F] active:scale-[0.99] transition"
              >
                <span>{t("tryDemoShop")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#E7E5E0] bg-white px-6 py-4 text-sm font-bold text-[#0F1F1A] hover:bg-stone-50 transition"
              >
                {t("openDashboard")}
              </Link>
            </div>
          </div>

          <BarbershopIllustration />
        </section>

        {/* Three-step How It Works */}
        <section className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F1F1A]">
            {t("howItWorksTitle")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl bg-white p-6 border border-[#E7E5E0] shadow-xs space-y-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0B3D2E]/10 text-[#0B3D2E]">
                <Smartphone className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-extrabold text-[#0F1F1A]">
                {t("step1Title")}
              </h3>
              <p className="text-sm text-[#6B7280] leading-relaxed">
                {t("step1Desc")}
              </p>
            </div>

            <div className="rounded-3xl bg-white p-6 border border-[#E7E5E0] shadow-xs space-y-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-[#10B981]">
                <Clock className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-extrabold text-[#0F1F1A]">
                {t("step2Title")}
              </h3>
              <p className="text-sm text-[#6B7280] leading-relaxed">
                {t("step2Desc")}
              </p>
            </div>

            <div className="rounded-3xl bg-white p-6 border border-[#E7E5E0] shadow-xs space-y-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-[#F97316]">
                <Bell className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-extrabold text-[#0F1F1A]">
                {t("step3Title")}
              </h3>
              <p className="text-sm text-[#6B7280] leading-relaxed">
                {t("step3Desc")}
              </p>
            </div>
          </div>
        </section>

        {/* Barber CTA */}
        <section className="rounded-3xl bg-white p-7 sm:p-9 border border-[#E7E5E0] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B3D2E]">
              <Scissors className="h-4 w-4" />
              {t("barberDashboard")}
            </span>
            <h2 className="text-2xl font-extrabold text-[#0F1F1A]">
              {t("forBarbersTitle")}
            </h2>
            <p className="text-sm text-[#6B7280]">{t("forBarbersDesc")}</p>
          </div>
          <Link
            href="/dashboard/login"
            className="inline-flex shrink-0 items-center justify-center rounded-2xl bg-[#0B3D2E] px-6 py-4 text-sm font-bold text-white hover:bg-[#14533F] transition"
          >
            {t("openDashboard")}
          </Link>
        </section>

        {/* Waitlist */}
        <WaitlistForm />
      </main>

      <footer className="border-t border-[#E7E5E0] py-8 text-center text-xs text-[#6B7280]">
        © 2026 Ehleqli (احلقلي) — ehleqli.com
      </footer>
    </div>
  );
}
