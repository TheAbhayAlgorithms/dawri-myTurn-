"use client";

import React, { useCallback, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Printer,
  QrCode,
  RotateCcw,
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
import type { DashboardState } from "@/lib/store/queue-store";

interface DashboardViewProps {
  initialState: DashboardState;
}

export function DashboardView({ initialState }: DashboardViewProps) {
  const { t } = useI18n();
  const [state, setState] = useState<DashboardState>(initialState);
  const [busy, setBusy] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as DashboardState;
      setState(data);
    } catch {
      // ignore transient errors
    }
  }, []);

  useQueueRealtime(state.shop.id, refresh);

  async function handleDone(entryId: string) {
    setBusy(true);
    try {
      await fetch("/api/queue/advance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "done", entryId }),
      });
      notifyShopQueueUpdated(state.shop.id);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleReset() {
    setBusy(true);
    try {
      await fetch("/api/queue/advance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "reset" }),
      });
      notifyShopQueueUpdated(state.shop.id);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://dawri.app";
  const permanentQrUrl = `${origin}/join`;

  async function copyQrLink() {
    try {
      await navigator.clipboard.writeText(permanentQrUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-14">
      <header className="sticky top-0 z-20 border-b border-[#E7E5E0] bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3.5">
          <BrandLogo size="sm" href="/" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3D2E] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#14533F] transition cursor-pointer"
            >
              <QrCode className="h-3.5 w-3.5" />
              Open QR
            </button>
            <LanguageToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-6 space-y-5">
        {/* Shop Name & Registered Count */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0B3D2E]">
              {t("barberDashboard")}
            </p>
            <h1 className="text-2xl font-extrabold text-[#0F1F1A]">
              {state.shop.name}
            </h1>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E5E0] bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
            title="Clear queue and start from #1"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Queue
          </button>
        </div>

        {/* Registered Users Count */}
        <section className="rounded-3xl bg-white p-5 border border-[#E7E5E0] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              {t("registered")}
            </p>
            <p className="mt-1 text-4xl font-extrabold text-[#0F1F1A] tabular-nums">
              {state.registeredCount}
            </p>
          </div>
          <div className="text-end">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              {t("waiting")}
            </p>
            <p className="mt-1 text-4xl font-extrabold text-[#0B3D2E] tabular-nums">
              {state.waitingCount}
            </p>
          </div>
        </section>

        {/* Current User */}
        <section className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
            Current User
          </p>
          {state.currentEntry ? (
            <div className="rounded-3xl bg-[#0B3D2E] p-6 text-white shadow-sm flex items-center justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                  Now Serving
                </span>
                <p className="mt-2 text-2xl font-extrabold">
                  #{state.currentEntry.number} • {state.currentEntry.customer_name}
                </p>
                <p className="text-xs text-emerald-100/80 mt-0.5">
                  {state.currentEntry.phone}
                </p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => handleDone(state.currentEntry!.id)}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#10B981] px-6 py-3.5 text-sm font-bold text-white hover:bg-emerald-500 active:scale-95 transition cursor-pointer shrink-0"
              >
                <CheckCircle2 className="h-4 w-4" />
                {t("done")}
              </button>
            </div>
          ) : (
            <div className="rounded-3xl bg-white p-6 border border-dashed border-[#E7E5E0] text-center text-sm text-[#6B7280]">
              No customer yet. Share your permanent QR code to start the queue.
            </div>
          )}
        </section>

        {/* Waiting List */}
        {state.waitingEntries.length > 0 && (
          <section className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
              Up Next ({state.waitingEntries.length})
            </p>
            <div className="rounded-3xl bg-white border border-[#E7E5E0] shadow-sm divide-y divide-[#E7E5E0] overflow-hidden">
              {state.waitingEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between px-5 py-3.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FAF8F5] border border-[#E7E5E0] text-sm font-extrabold text-[#0B3D2E] tabular-nums">
                      #{entry.number}
                    </span>
                    <div>
                      <p className="font-bold text-[#0F1F1A]">
                        {entry.customer_name}
                      </p>
                      <p className="text-xs text-[#6B7280]">{entry.phone}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Permanent QR Modal */}
      {qrOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl border border-[#E7E5E0] text-center space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#0F1F1A]">
                {state.shop.name} — QR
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
              Permanent QR code. Customers scan this to enter their name & phone and get their token.
            </p>

            <div className="inline-flex rounded-3xl bg-[#FAF8F5] p-5 border border-[#E7E5E0]">
              <QRCodeSVG
                value={permanentQrUrl}
                size={210}
                bgColor="#FAF8F5"
                fgColor="#0B3D2E"
              />
            </div>

            <p className="text-[11px] font-mono text-[#6B7280] break-all">
              {permanentQrUrl}
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={copyQrLink}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#E7E5E0] bg-[#FAF8F5] px-4 py-2.5 text-xs font-bold text-[#0F1F1A] hover:bg-stone-100 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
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
    </div>
  );
}
