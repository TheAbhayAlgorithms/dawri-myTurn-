"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  History,
  Play,
  Plus,
  Printer,
  QrCode,
  Settings,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { useI18n } from "@/i18n/context";
import {
  notifyShopQueueUpdated,
  useQueueRealtime,
} from "@/lib/realtime/useQueueRealtime";
import type { DashboardStats } from "@/lib/store/queue-store";
import type { PublicQueueEntry, Service, Shop } from "@/types/database";

interface DashboardViewProps {
  initialShop: Shop;
  initialServices: Service[];
  initialEntries: PublicQueueEntry[];
  initialStats: DashboardStats;
}

export function DashboardView({
  initialShop,
  initialServices,
  initialEntries,
  initialStats,
}: DashboardViewProps) {
  const { locale, t } = useI18n();
  const [shop, setShop] = useState<Shop>(initialShop);
  const [services, setServices] = useState<Service[]>(initialServices);
  const [entries, setEntries] = useState<PublicQueueEntry[]>(initialEntries);
  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [busy, setBusy] = useState(false);

  const [qrOpen, setQrOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkInName, setWalkInName] = useState("");
  const [walkInServiceId, setWalkInServiceId] = useState(
    initialServices[0]?.id ?? ""
  );

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/dashboard?slug=${shop.slug}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setShop(data.shop);
      setServices(data.services);
      setEntries(data.entries);
      setStats(data.stats);
    } catch {
      // ignore transient errors
    }
  }, [shop.slug]);

  useQueueRealtime(shop.id, refresh);

  async function dispatchAction(payload: Record<string, unknown>) {
    setBusy(true);
    try {
      await fetch("/api/queue/advance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: shop.slug, ...payload }),
      });
      notifyShopQueueUpdated(shop.id);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleWalkIn(e: React.FormEvent) {
    e.preventDefault();
    await dispatchAction({
      type: "walk_in",
      customerName: walkInName || "Walk-in",
      serviceId: walkInServiceId || services[0]?.id,
    });
    setWalkInName("");
    setWalkInOpen(false);
  }

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://ehleqli.com";
  const permanentQrUrl = `${origin}/shop/${shop.slug}/join`;

  async function copyQrLink() {
    try {
      await navigator.clipboard.writeText(permanentQrUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  const serviceMap = new Map(services.map((s) => [s.id, s]));
  const activeEntries = entries.filter(
    (e) => e.status === "in_service" || e.status === "called"
  );
  const waitingEntries = entries.filter((e) => e.status === "waiting");
  const shopName = locale === "ar" && shop.name_ar ? shop.name_ar : shop.name;

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-14">
      {/* Simple Header */}
      <header className="sticky top-0 z-20 border-b border-[#E7E5E0] bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5">
          <BrandLogo size="sm" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3D2E] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#14533F] transition cursor-pointer"
            >
              <QrCode className="h-3.5 w-3.5" />
              Open QR
            </button>
            <Link
              href="/dashboard/history"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-stone-50"
            >
              <History className="h-3.5 w-3.5" />
              History
            </Link>
            <Link
              href="/dashboard/settings"
              className="inline-flex items-center justify-center rounded-full border border-[#E7E5E0] bg-white p-1.5 text-[#0B3D2E] hover:bg-stone-50"
              aria-label={t("settings")}
            >
              <Settings className="h-4 w-4" />
            </Link>
            <LanguageToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-6 space-y-5">
        {/* Shop Name + Primary Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-[#0F1F1A]">{shopName}</h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => setWalkInOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[#E7E5E0] bg-white px-4 py-2.5 text-sm font-bold text-[#0F1F1A] hover:bg-stone-50 transition cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              {t("addWalkIn")}
            </button>
            <button
              type="button"
              disabled={busy || waitingEntries.length === 0}
              onClick={() => dispatchAction({ type: "call_next" })}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#0B3D2E] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#14533F] disabled:opacity-45 transition cursor-pointer"
            >
              <UserCheck className="h-4 w-4" />
              {t("callNext")}
            </button>
          </div>
        </div>

        {/* Clean Today Summary: Users Today + Today's Money + Category Chips */}
        <section className="rounded-3xl bg-white p-5 border border-[#E7E5E0] shadow-sm space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-[#6B7280]">Users Today</p>
              <p className="mt-1 text-4xl font-extrabold text-[#0F1F1A] tabular-nums">
                {stats.usersToday}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#6B7280]">
                Today&apos;s Money
              </p>
              <p className="mt-1 text-4xl font-extrabold text-[#0B3D2E] tabular-nums">
                ${stats.todayEarned}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-3 border-t border-[#E7E5E0]">
            {stats.categoryBreakdown.map((cat) => (
              <span
                key={cat.serviceId}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] border border-[#E7E5E0] px-3.5 py-1.5 text-xs font-semibold text-[#0F1F1A]"
              >
                <span>{locale === "ar" && cat.nameAr ? cat.nameAr : cat.name}:</span>
                <strong className="text-[#0B3D2E] tabular-nums">{cat.count}</strong>
                <span className="text-[#6B7280] tabular-nums">(${cat.earned})</span>
              </span>
            ))}
          </div>
        </section>

        {/* Now Serving / Called */}
        {activeEntries.length > 0 && (
          <section className="space-y-2.5">
            {activeEntries.map((entry) => {
              const svc = serviceMap.get(entry.service_id);
              return (
                <div
                  key={entry.id}
                  className="rounded-3xl bg-[#0B3D2E] p-5 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                      {entry.status === "in_service" ? "In Chair" : "Called"}
                    </span>
                    <p className="text-xl font-extrabold mt-0.5">
                      #{entry.number} • {entry.customer_name}
                    </p>
                    <p className="text-xs text-emerald-100/80">
                      {svc ? `${svc.name} ($${Number(svc.price).toFixed(0)})` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {entry.status === "called" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          dispatchAction({ type: "start_cut", entryId: entry.id })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#0B3D2E] hover:bg-emerald-50 cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5" />
                        {t("startCut")}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        dispatchAction({ type: "done", entryId: entry.id })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t("done")}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        dispatchAction({ type: "no_show", entryId: entry.id })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white hover:bg-white/25 cursor-pointer"
                    >
                      <UserX className="h-3.5 w-3.5" />
                      {t("noShow")}
                    </button>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* Waiting List */}
        <section className="rounded-3xl bg-white border border-[#E7E5E0] shadow-sm divide-y divide-[#E7E5E0] overflow-hidden">
          {waitingEntries.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#6B7280]">
              No one waiting in the queue.
            </p>
          ) : (
            waitingEntries.map((entry) => {
              const svc = serviceMap.get(entry.service_id);
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 p-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FAF8F5] border border-[#E7E5E0] text-sm font-extrabold text-[#0B3D2E] tabular-nums">
                      #{entry.number}
                    </span>
                    <div>
                      <p className="font-bold text-[#0F1F1A]">
                        {entry.customer_name}
                      </p>
                      <p className="text-xs text-[#6B7280]">
                        {svc ? `${svc.name} ($${Number(svc.price).toFixed(0)})` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        dispatchAction({ type: "start_cut", entryId: entry.id })
                      }
                      className="rounded-xl border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-stone-50 cursor-pointer"
                    >
                      {t("startCut")}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        dispatchAction({ type: "no_show", entryId: entry.id })
                      }
                      className="rounded-xl border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                    >
                      {t("noShow")}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </section>
      </main>

      {/* One-Click Permanent QR Modal */}
      {qrOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl border border-[#E7E5E0] text-center space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#0F1F1A]">
                Permanent Shop QR
              </h3>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                className="rounded-full p-1 text-stone-400 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="inline-flex rounded-3xl bg-[#FAF8F5] p-5 border border-[#E7E5E0]">
              <QRCodeSVG
                value={permanentQrUrl}
                size={200}
                bgColor="#FAF8F5"
                fgColor="#0B3D2E"
              />
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {services.map((s) => (
                <span
                  key={s.id}
                  className="rounded-full bg-[#FAF8F5] border border-[#E7E5E0] px-3 py-1 text-xs font-bold text-[#0B3D2E]"
                >
                  {s.name} ${Number(s.price).toFixed(0)}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={copyQrLink}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#E7E5E0] bg-[#FAF8F5] px-4 py-2.5 text-xs font-bold text-[#0F1F1A] hover:bg-stone-100 cursor-pointer"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy Link"}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#0B3D2E] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#14533F] cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Print QR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Walk-in Modal */}
      {walkInOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl border border-[#E7E5E0]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#0F1F1A]">
                {t("addWalkIn")}
              </h3>
              <button
                type="button"
                onClick={() => setWalkInOpen(false)}
                className="rounded-full p-1 text-stone-400 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleWalkIn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sami"
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#0B3D2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                  Service
                </label>
                <select
                  value={walkInServiceId}
                  onChange={(e) => setWalkInServiceId(e.target.value)}
                  className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#0B3D2E] focus:outline-none"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (${Number(s.price).toFixed(0)})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-2xl bg-[#0B3D2E] py-3 text-sm font-bold text-white hover:bg-[#14533F] cursor-pointer"
              >
                Add to Queue
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
