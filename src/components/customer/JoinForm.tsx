"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useI18n } from "@/i18n/context";
import { notifyShopQueueUpdated } from "@/lib/realtime/useQueueRealtime";
import type { Service, Shop } from "@/types/database";

interface JoinFormProps {
  shop: Shop;
  services?: Service[];
}

export function JoinForm({ shop }: JoinFormProps) {
  const router = useRouter();
  const { t } = useI18n();
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not join the queue.");
        setSubmitting(false);
        return;
      }

      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(
          `dawri_ticket_${data.entry.id}`,
          JSON.stringify({
            entry: data.entry,
            shop: data.shop,
            aheadCount: data.aheadCount ?? 0,
          })
        );
      }

      notifyShopQueueUpdated(shop.id);
      router.push(`/queue/${data.entry.id}`);
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-12">
      <header className="sticky top-0 z-20 border-b border-[#E7E5E0] bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3.5">
          <BrandLogo size="sm" href="/" />
          <div className="flex items-center gap-2">
            <StatusBadge isOpen={true} />
            <LanguageToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 pt-8">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0B3D2E]">
            {shop.name}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#0F1F1A]">
            {t("joinQueue")}
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Enter your name and phone number to get your token.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="rounded-3xl bg-white p-6 border border-[#E7E5E0] shadow-sm space-y-4">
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
                placeholder="e.g. Rahul"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-4 py-3.5 text-base text-[#0F1F1A] placeholder:text-stone-400 focus:border-[#0B3D2E] focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/15"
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
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-4 py-3.5 text-base text-[#0F1F1A] placeholder:text-stone-400 focus:border-[#0B3D2E] focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/15"
              />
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
