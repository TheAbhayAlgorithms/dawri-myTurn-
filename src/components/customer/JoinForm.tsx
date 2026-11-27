"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { useI18n } from "@/i18n/context";
import type { Service, Shop } from "@/types/database";

interface JoinFormProps {
  shop: Shop;
  services: Service[];
}

export function JoinForm({ shop, services }: JoinFormProps) {
  const router = useRouter();
  const { locale, t } = useI18n();
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shopName = locale === "ar" && shop.name_ar ? shop.name_ar : shop.name;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/queue/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: shop.slug,
          customerName,
          phone,
          serviceId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not join the queue.");
        setSubmitting(false);
        return;
      }

      if (typeof window !== "undefined") {
        window.localStorage.setItem(`ehleqli_entry_${shop.slug}`, data.entry.id);
      }

      router.push(`/shop/${shop.slug}/queue/${data.entry.id}`);
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-12">
      <header className="sticky top-0 z-20 border-b border-[#E7E5E0] bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href={`/shop/${shop.slug}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E5E0] bg-white text-[#0B3D2E] hover:bg-stone-50"
              aria-label="Back to shop"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <BrandLogo size="sm" href={`/shop/${shop.slug}`} />
          </div>
          <LanguageToggle />
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 pt-6">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
            {shopName}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0F1F1A]">
            {t("joinQueue")}
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="rounded-3xl bg-white p-5 border border-[#E7E5E0] shadow-sm space-y-4">
            <div>
              <label
                htmlFor="customerName"
                className="block text-sm font-semibold text-[#0F1F1A] mb-1.5"
              >
                {t("name")}
              </label>
              <input
                id="customerName"
                type="text"
                required
                minLength={2}
                placeholder="e.g. Khalid"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-4 py-3 text-base text-[#0F1F1A] placeholder:text-stone-400 focus:border-[#0B3D2E] focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/15"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-semibold text-[#0F1F1A] mb-1.5"
              >
                {t("phone")}
              </label>
              <input
                id="phone"
                type="tel"
                required
                minLength={6}
                placeholder="+966 5X XXX XXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-4 py-3 text-base text-[#0F1F1A] placeholder:text-stone-400 focus:border-[#0B3D2E] focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/15"
              />
            </div>
          </div>

          <div className="rounded-3xl bg-white p-5 border border-[#E7E5E0] shadow-sm">
            <p className="text-sm font-semibold text-[#0F1F1A] mb-3">
              {t("selectService")}
            </p>
            <div className="space-y-2.5">
              {services.map((svc) => {
                const selected = svc.id === serviceId;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => setServiceId(svc.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border p-4 text-start transition cursor-pointer ${
                      selected
                        ? "border-[#0B3D2E] bg-[#0B3D2E]/5 ring-1 ring-[#0B3D2E]"
                        : "border-[#E7E5E0] bg-[#FAF8F5] hover:bg-stone-100/70"
                    }`}
                  >
                    <div>
                      <p className="font-bold text-[#0F1F1A]">
                        {locale === "ar" && svc.name_ar ? svc.name_ar : svc.name}
                      </p>
                      <p className="text-xs text-[#6B7280]">
                        ≈ {svc.duration_minutes} min
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-[#0B3D2E] tabular-nums">
                        ${Number(svc.price).toFixed(0)}
                      </span>
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                          selected
                            ? "border-[#0B3D2E] bg-[#0B3D2E] text-white"
                            : "border-stone-300 bg-white"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center rounded-2xl bg-[#0B3D2E] px-6 py-4 text-base font-bold text-white shadow-md hover:bg-[#14533F] disabled:opacity-60 active:scale-[0.99] transition cursor-pointer"
          >
            {submitting ? "..." : t("confirmJoin")}
          </button>
        </form>
      </main>
    </div>
  );
}
