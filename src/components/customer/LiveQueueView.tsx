"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, BellRing, LogOut, RotateCcw } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StatCard } from "@/components/ui/StatCard";
import { QueueAvatars } from "@/components/ui/QueueAvatars";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { useI18n } from "@/i18n/context";
import {
  notifyShopQueueUpdated,
  useQueueRealtime,
} from "@/lib/realtime/useQueueRealtime";
import {
  formatNotificationText,
  type QueueNotificationType,
} from "@/lib/notifications/provider";
import type { PublicQueueEntry, Service, Shop } from "@/types/database";

interface LiveQueueViewProps {
  entryId?: string;
  initialEntry: PublicQueueEntry | null;
  initialShop: Shop | null;
  initialService?: Service | null;
  initialAheadCount: number;
}

interface TicketState {
  entry: PublicQueueEntry;
  shop: Shop;
  aheadCount: number;
}

export function LiveQueueView({
  entryId,
  initialEntry,
  initialShop,
  initialAheadCount,
}: LiveQueueViewProps) {
  const { t } = useI18n();

  const [ticket, setTicket] = useState<TicketState | null>(() => {
    if (initialEntry && initialShop) {
      return {
        entry: initialEntry,
        shop: initialShop,
        aheadCount: initialAheadCount,
      };
    }
    if (typeof window !== "undefined" && entryId) {
      try {
        const cached = window.sessionStorage.getItem(`dawri_ticket_${entryId}`);
        if (cached) return JSON.parse(cached) as TicketState;
      } catch {
        // ignore storage errors
      }
    }
    return null;
  });

  const [busy, setBusy] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const lastStageRef = useRef<QueueNotificationType | null>(null);

  const activeEntryId = ticket?.entry.id ?? entryId ?? "";
  const activeShopId = ticket?.shop.id ?? "11111111-1111-4111-8111-111111111111";

  const refresh = useCallback(async () => {
    if (!activeEntryId) return;
    try {
      const res = await fetch(`/api/queue/${activeEntryId}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setTicket({
        entry: data.entry,
        shop: data.shop,
        aheadCount: data.aheadCount,
      });
    } catch {
      // ignore transient errors
    }
  }, [activeEntryId]);

  useQueueRealtime(activeShopId, refresh);

  useEffect(() => {
    if (!ticket) return;
    const { entry, shop, aheadCount } = ticket;
    if (
      entry.status === "done" ||
      entry.status === "cancelled" ||
      entry.status === "no_show"
    ) {
      return;
    }

    let nextStage: QueueNotificationType | null = null;
    if (entry.status === "called" || entry.status === "in_service" || aheadCount === 0) {
      nextStage = "you_are_next";
    } else if (aheadCount === 1) {
      nextStage = "head_out";
    } else if (aheadCount === 2) {
      nextStage = "two_away";
    }

    if (nextStage && nextStage !== lastStageRef.current) {
      lastStageRef.current = nextStage;
      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        const { title, body } = formatNotificationText({
          type: nextStage,
          shopName: shop.name,
          queueNumber: entry.number,
          etaMinutes: entry.eta_minutes,
        });
        navigator.serviceWorker
          ?.getRegistration()
          .then((reg) => {
            if (reg) {
              reg.showNotification(title, { body });
            } else {
              new Notification(title, { body });
            }
          })
          .catch(() => {
            new Notification(title, { body });
          });
      }
    }
  }, [ticket]);

  async function enableNotifications() {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    setNotifEnabled(perm === "granted");
    if ("serviceWorker" in navigator) {
      try {
        await navigator.serviceWorker.register("/sw.js");
      } catch {
        // ignore
      }
    }
  }

  async function handleAction(action: "leave" | "rejoin") {
    if (!ticket) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/queue/${ticket.entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        notifyShopQueueUpdated(ticket.shop.id);
        await refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  if (!ticket) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center px-4 text-center space-y-4">
        <BrandLogo href="/" />
        <p className="text-base font-bold text-[#0F1F1A]">
          Queue ticket not found.
        </p>
        <Link
          href="/join"
          className="rounded-2xl bg-[#0B3D2E] px-5 py-3 text-sm font-bold text-white hover:bg-[#14533F]"
        >
          {t("joinQueue")}
        </Link>
      </div>
    );
  }

  const { entry, shop, aheadCount } = ticket;
  const isCalledOrActive =
    entry.status === "called" || entry.status === "in_service";
  const isFinished =
    entry.status === "done" ||
    entry.status === "cancelled" ||
    entry.status === "no_show";

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-12">
      <header className="border-b border-[#E7E5E0] bg-[#FAF8F5]">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-4">
          <BrandLogo href="/" />
          <div className="flex items-center gap-2">
            <StatusBadge isOpen={true} />
            <LanguageToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 pt-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F1F1A]">
              {shop.name}
            </h1>
            <p className="text-xs font-medium text-[#6B7280] mt-0.5">
              {entry.customer_name}
            </p>
          </div>
          {isCalledOrActive && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-[#0B3D2E]">
              <Bell className="h-3.5 w-3.5" />
              Your Turn
            </span>
          )}
        </div>

        {/* Token No. & Ahead */}
        <div className="grid grid-cols-2 gap-3.5">
          <StatCard label={t("yourNo")} value={`#${entry.number}`} variant="light" />
          <StatCard
            label={t("ahead")}
            value={isFinished || isCalledOrActive ? 0 : aheadCount}
            variant="forest"
          />
        </div>

        {/* Visual Queue Row */}
        {!isFinished && !isCalledOrActive && (
          <QueueAvatars aheadCount={aheadCount} />
        )}

        {/* Live Status Message */}
        <section className="rounded-3xl bg-white p-6 border border-[#E7E5E0] shadow-sm text-center space-y-1.5">
          {entry.status === "waiting" && (
            <p className="text-xl font-extrabold text-[#0F1F1A]">
              {aheadCount === 0
                ? t("yourTurnNow")
                : t("peopleAheadText", { count: aheadCount })}
            </p>
          )}
          {isCalledOrActive && (
            <p className="text-xl font-extrabold text-[#0B3D2E]">
              {t("yourTurnNow")}
            </p>
          )}
          {entry.status === "done" && (
            <p className="text-xl font-extrabold text-[#0B3D2E]">
              Cut complete — thank you for visiting {shop.name}!
            </p>
          )}
          {entry.status === "cancelled" && (
            <p className="text-xl font-extrabold text-stone-600">
              You left the queue.
            </p>
          )}
          <p className="text-xs text-[#6B7280]">
            Updates live automatically — no refresh needed.
          </p>
        </section>

        {/* Actions */}
        <div className="pt-2 flex flex-col items-center gap-3">
          {!isFinished && (
            <button
              type="button"
              onClick={enableNotifications}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                notifEnabled
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-[#0B3D2E]/10 text-[#0B3D2E] hover:bg-[#0B3D2E]/15"
              }`}
            >
              <BellRing className="h-3.5 w-3.5" />
              {notifEnabled
                ? t("notificationsEnabled")
                : t("enableNotifications")}
            </button>
          )}

          {!isFinished ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleAction("leave")}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#E7E5E0] bg-white px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 active:scale-95 transition cursor-pointer disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" />
              {t("leaveQueue")}
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleAction("rejoin")}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0B3D2E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#14533F] active:scale-95 transition cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" />
              {t("rejoinQueue")}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
