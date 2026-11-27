"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  DollarSign,
  History,
  Play,
  Plus,
  Printer,
  QrCode,
  Settings,
  UserCheck,
  UserX,
  Users,
  X,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { StatusBadge } from "@/components/ui/StatusBadge";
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

  // One-click Permanent QR modal
  const [qrOpen, setQrOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Walk-in modal state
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
    <div className="min-h-screen bg-[#FAF8F5] pb-16">
      <header className="sticky top-0 z-20 border-b border-[#E7E5E0] bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              {t("barberDashboard")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge isOpen={true} />
            <LanguageToggle />
            <Link
              href="/dashboard/history"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-stone-50"
            >
              <History className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">History</span>
            </Link>
            <Link
              href="/dashboard/settings"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-stone-50"
            >
              <Settings className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("settings")}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-6 space-y-6">
        {/* Top Control Bar */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-white p-5 border border-[#E7E5E0] shadow-sm">
          <div>
            <h1 className="text-2xl font-extrabold text-[#0F1F1A]">
              {shopName}
            </h1>
            <p className="text-xs text-[#6B7280] mt-0.5">
              {shop.chairs} {shop.chairs === 1 ? "chair" : "chairs"} • Avg.{" "}
              {shop.avg_cut_minutes} min/cut
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#0B3D2E]/20 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-[#0B3D2E] hover:bg-emerald-100 transition cursor-pointer"
            >
              <QrCode className="h-4 w-4" />
              Open QR
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => setWalkInOpen(true)}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#E7E5E0] bg-[#FAF8F5] px-4 py-2.5 text-sm font-bold text-[#0F1F1A] hover:bg-stone-100 transition cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              {t("addWalkIn")}
            </button>

            <button
              type="button"
              disabled={busy || waitingEntries.length === 0}
              onClick={() => dispatchAction({ type: "call_next" })}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0B3D2E] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#14533F] disabled:opacity-45 transition cursor-pointer"
            >
              <UserCheck className="h-4 w-4" />
              {t("callNext")}
            </button>
          </div>
        </section>

        {/* Daily Stats & Money Total */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-white p-4 border border-[#E7E5E0] shadow-xs">
            <p className="text-xs font-semibold text-[#6B7280]">Users Today</p>
            <p className="mt-1.5 text-3xl font-extrabold text-[#0F1F1A] tabular-nums">
              {stats.usersToday}
            </p>
            <p className="text-[11px] text-[#6B7280] mt-0.5">
              {stats.servedToday} done • {stats.waitingCount} waiting
            </p>
          </div>

          <div className="rounded-2xl bg-[#0B3D2E] p-4 text-white shadow-xs">
            <p className="text-xs font-semibold text-emerald-200 inline-flex items-center gap-1">
              <DollarSign className="h-3.5 w-3.5" />
              Today&apos;s Money
            </p>
            <p className="mt-1.5 text-3xl font-extrabold tabular-nums">
              ${stats.todayEarned}
            </p>
            <p className="text-[11px] text-emerald-200/80 mt-0.5">
              ${stats.todayExpected} total incl. queue
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 border border-[#E7E5E0] shadow-xs">
            <p className="text-xs font-semibold text-[#6B7280]">
              {t("waiting")}
            </p>
            <p className="mt-1.5 text-3xl font-extrabold text-[#0F1F1A] tabular-nums">
              {stats.waitingCount}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 border border-[#E7E5E0] shadow-xs">
            <p className="text-xs font-semibold text-[#6B7280]">
              {t("avgWait")}
            </p>
            <p className="mt-1.5 text-3xl font-extrabold text-[#0F1F1A] tabular-nums">
              {stats.avgWaitMinutes}m
            </p>
          </div>
        </section>

        {/* Today by Category */}
        <section className="rounded-3xl bg-white p-5 border border-[#E7E5E0] shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#6B7280] mb-3">
            Today by Category
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {stats.categoryBreakdown.map((cat) => (
              <div
                key={cat.serviceId}
                className="flex items-center justify-between rounded-2xl bg-[#FAF8F5] px-4 py-3 border border-[#E7E5E0]"
              >
                <div>
                  <p className="font-bold text-sm text-[#0F1F1A]">
                    {locale === "ar" && cat.nameAr ? cat.nameAr : cat.name}
                  </p>
                  <p className="text-xs text-[#6B7280]">${cat.price} each</p>
                </div>
                <div className="text-end">
                  <p className="text-lg font-extrabold text-[#0B3D2E] tabular-nums">
                    {cat.count} <span className="text-xs font-semibold text-[#6B7280]">users</span>
                  </p>
                  <p className="text-xs font-bold text-emerald-700 tabular-nums">
                    ${cat.earned} earned
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Active / In Chair */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#6B7280]">
            Now Serving / Called
          </h2>
          {activeEntries.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 border border-dashed border-[#E7E5E0] text-center text-sm text-[#6B7280]">
              No customer in chair. Tap <strong>{t("callNext")}</strong> when ready.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {activeEntries.map((entry) => {
                const svc = serviceMap.get(entry.service_id);
                return (
                  <div
                    key={entry.id}
                    className="rounded-3xl bg-[#0B3D2E] p-5 text-white shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                          {entry.status === "in_service"
                            ? "In Service"
                            : "Called"}
                        </span>
                        <h3 className="mt-2 text-xl font-extrabold">
                          #{entry.number} • {entry.customer_name}
                        </h3>
                        <p className="text-xs text-emerald-100/80 mt-0.5">
                          {svc ? `${svc.name} ($${Number(svc.price).toFixed(0)})` : "Cut"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {entry.status === "called" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            dispatchAction({
                              type: "start_cut",
                              entryId: entry.id,
                            })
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
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
                      >
                        <UserX className="h-3.5 w-3.5" />
                        {t("noShow")}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Waiting List */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#6B7280] inline-flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              Waiting Queue ({waitingEntries.length})
            </h2>
          </div>

          {waitingEntries.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 border border-[#E7E5E0] text-center text-sm text-[#6B7280]">
              The waiting queue is empty.
            </div>
          ) : (
            <div className="rounded-3xl bg-white border border-[#E7E5E0] shadow-sm divide-y divide-[#E7E5E0] overflow-hidden">
              {waitingEntries.map((entry) => {
                const svc = serviceMap.get(entry.service_id);
                const joinedTime = new Date(entry.joined_at).toLocaleTimeString(
                  [],
                  { hour: "2-digit", minute: "2-digit" }
                );
                return (
                  <div
                    key={entry.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-[#FAF8F5]/60 transition"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FAF8F5] border border-[#E7E5E0] text-base font-extrabold text-[#0B3D2E] tabular-nums">
                        #{entry.number}
                      </span>
                      <div>
                        <p className="font-bold text-[#0F1F1A]">
                          {entry.customer_name}
                        </p>
                        <p className="text-xs text-[#6B7280] inline-flex items-center gap-2">
                          <span>
                            {svc
                              ? `${svc.name} ($${Number(svc.price).toFixed(0)})`
                              : "Cut"}
                          </span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {joinedTime}
                          </span>
                          <span>•</span>
                          <span className="font-semibold text-[#0B3D2E]">
                            ETA {entry.eta_minutes}m
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          dispatchAction({
                            type: "start_cut",
                            entryId: entry.id,
                          })
                        }
                        className="rounded-xl border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-stone-50 cursor-pointer"
                      >
                        {t("startCut")}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          dispatchAction({
                            type: "no_show",
                            entryId: entry.id,
                          })
                        }
                        className="rounded-xl border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                      >
                        {t("noShow")}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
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

            <p className="text-xs text-[#6B7280]">
              Customers scan this to pick a service, see prices, and join the queue.
            </p>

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
