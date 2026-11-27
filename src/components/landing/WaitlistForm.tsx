"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useI18n } from "@/i18n/context";

export function WaitlistForm() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [shopName, setShopName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, shopName }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-3xl bg-[#0B3D2E] p-7 sm:p-10 text-white shadow-md">
      <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-200">
        {t("waitlistBadge")}
      </span>
      <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold">
        {t("waitlistTitle")}
      </h2>

      {done ? (
        <div className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-emerald-500/20 px-4 py-3 text-sm font-semibold text-emerald-100">
          <CheckCircle2 className="h-5 w-5 text-[#10B981]" />
          <span>{t("waitlistSuccess")}</span>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-5 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="email"
            required
            placeholder={t("waitlistPlaceholderEmail")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 rounded-2xl bg-white px-4 py-3.5 text-sm text-[#0F1F1A] placeholder:text-stone-400 focus:outline-none"
          />
          <input
            type="text"
            placeholder={t("waitlistPlaceholderShop")}
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            className="sm:w-52 rounded-2xl bg-white/10 border border-white/20 px-4 py-3.5 text-sm text-white placeholder:text-emerald-100/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-2xl bg-[#10B981] px-6 py-3.5 text-sm font-bold text-[#0B3D2E] hover:bg-emerald-400 transition cursor-pointer disabled:opacity-60"
          >
            {submitting ? "..." : t("waitlistCta")}
          </button>
        </form>
      )}
      {error && <p className="mt-2 text-xs text-red-200">{error}</p>}
    </section>
  );
}
