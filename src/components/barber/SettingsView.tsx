"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer, Save } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import type { Service, Shop } from "@/types/database";

interface SettingsViewProps {
  initialShop: Shop;
  initialServices: Service[];
}

export function SettingsView({
  initialShop,
  initialServices,
}: SettingsViewProps) {
  const [name, setName] = useState(initialShop.name);
  const [nameAr, setNameAr] = useState(initialShop.name_ar ?? "");
  const [address, setAddress] = useState(initialShop.address ?? "");
  const [avgCut, setAvgCut] = useState(initialShop.avg_cut_minutes);
  const [chairs, setChairs] = useState(initialShop.chairs);
  const [noShowWindow, setNoShowWindow] = useState(
    initialShop.no_show_window_minutes
  );
  const [services, setServices] = useState(initialServices);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://ehleqli.com";
  const shopUrl = `${origin}/shop/${initialShop.slug}/join`;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/dashboard/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: initialShop.slug,
          name,
          name_ar: nameAr,
          address,
          avg_cut_minutes: avgCut,
          chairs,
          no_show_window_minutes: noShowWindow,
          services,
        }),
      });
      if (res.ok) {
        setSavedMsg("Settings saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-16">
      <header className="sticky top-0 z-20 border-b border-[#E7E5E0] bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E5E0] bg-white text-[#0B3D2E] hover:bg-stone-50"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <BrandLogo size="sm" href="/dashboard" />
          </div>
          <LanguageToggle />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-6 space-y-6">
        <h1 className="text-2xl font-extrabold text-[#0F1F1A]">
          Shop Settings & QR Code
        </h1>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Form */}
          <form
            onSubmit={handleSave}
            className="md:col-span-2 space-y-5 rounded-3xl bg-white p-6 border border-[#E7E5E0] shadow-sm"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                  Shop Name (EN)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                  Shop Name (AR)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                  Avg. Cut (min)
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={avgCut}
                  onChange={(e) => setAvgCut(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                  Active Chairs
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={chairs}
                  onChange={(e) => setChairs(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                  No-show Window (min)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={noShowWindow}
                  onChange={(e) => setNoShowWindow(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#6B7280] mb-2">
                Services & Prices ($)
              </p>
              <div className="space-y-2">
                {services.map((svc, idx) => (
                  <div key={svc.id} className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={svc.name}
                      onChange={(e) => {
                        const next = [...services];
                        next[idx] = { ...svc, name: e.target.value };
                        setServices(next);
                      }}
                      className="rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      min={0}
                      value={svc.price}
                      onChange={(e) => {
                        const next = [...services];
                        next[idx] = { ...svc, price: Number(e.target.value) };
                        setServices(next);
                      }}
                      className="rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-3 py-2 text-sm tabular-nums"
                    />
                    <input
                      type="number"
                      min={1}
                      value={svc.duration_minutes}
                      onChange={(e) => {
                        const next = [...services];
                        next[idx] = {
                          ...svc,
                          duration_minutes: Number(e.target.value),
                        };
                        setServices(next);
                      }}
                      className="rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>

            {savedMsg && (
              <p className="text-sm font-semibold text-emerald-700">{savedMsg}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0B3D2E] px-5 py-3 text-sm font-bold text-white hover:bg-[#14533F] cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </form>

          {/* Shop Window QR Code */}
          <aside className="rounded-3xl bg-white p-6 border border-[#E7E5E0] shadow-sm flex flex-col items-center text-center justify-between gap-4">
            <div>
              <h2 className="text-base font-extrabold text-[#0F1F1A]">
                Shop Window QR
              </h2>
              <p className="text-xs text-[#6B7280] mt-1">
                Walk-by customers scan to join the live queue.
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAF8F5] p-4 border border-[#E7E5E0]">
              <QRCodeSVG
                value={shopUrl}
                size={168}
                bgColor="#FAF8F5"
                fgColor="#0B3D2E"
              />
            </div>

            <div className="w-full space-y-2">
              <p className="text-[11px] font-mono text-[#6B7280] break-all">
                {shopUrl}
              </p>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#E7E5E0] bg-[#FAF8F5] px-4 py-2.5 text-xs font-bold text-[#0B3D2E] hover:bg-stone-100 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Print QR Poster
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
