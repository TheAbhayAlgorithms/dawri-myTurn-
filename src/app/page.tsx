"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, QrCode, Scissors } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useI18n } from "@/i18n/context";
import { useOrigin } from "@/lib/useOrigin";

export default function HomePage() {
  const { t } = useI18n();
  const origin = useOrigin();
  const joinUrl = `${origin}/join`;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0F1F1A] flex flex-col">
      <header className="border-b border-[#E7E5E0] bg-[#FAF8F5]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <BrandLogo />
          <div className="flex items-center gap-2.5">
            <StatusBadge isOpen={true} />
            <LanguageToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-12">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3D2E]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0B3D2E]">
              <Scissors className="h-3.5 w-3.5" />
              {t("shopName")}
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0B3D2E] leading-[1.12]">
              {t("tagline")}
            </h1>
            <p className="text-base text-[#6B7280] leading-relaxed">
              Scan the QR code or join the queue below. Get your token number and see how many people are ahead of you live.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/join"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#0B3D2E] px-6 py-4 text-sm font-bold text-white shadow-md hover:bg-[#14533F] transition"
              >
                <span>{t("joinQueue")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#E7E5E0] bg-white px-6 py-4 text-sm font-bold text-[#0F1F1A] hover:bg-stone-50 transition"
              >
                {t("barberDashboard")}
              </Link>
            </div>
          </div>

          {/* Permanent QR Card */}
          <div className="rounded-3xl bg-white p-7 border border-[#E7E5E0] shadow-sm flex flex-col items-center text-center space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B3D2E]">
              <QrCode className="h-4 w-4" />
              Scan to Join Queue
            </span>
            <div className="rounded-3xl bg-[#FAF8F5] p-5 border border-[#E7E5E0]">
              <QRCodeSVG
                value={joinUrl}
                size={200}
                bgColor="#FAF8F5"
                fgColor="#0B3D2E"
              />
            </div>
            <p className="text-xs font-bold text-[#0F1F1A]">{t("shopName")}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
