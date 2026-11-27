"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Subscribes to live queue updates for a shop:
 * - Supabase Realtime channel (`queue:shop:<shopId>`) when Supabase is configured.
 * - Cross-tab BroadcastChannel + fast polling fallback so local two-window demos update instantaneously.
 */
export function useQueueRealtime(shopId: string, onUpdate: () => void) {
  useEffect(() => {
    // 1. Cross-tab BroadcastChannel for instant local two-window updates
    let bc: BroadcastChannel | null = null;
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      bc = new BroadcastChannel(`ehleqli-shop-${shopId}`);
      bc.onmessage = () => {
        onUpdate();
      };
    }

    // 2. Supabase Realtime channel when configured
    let cleanupSupabase: (() => void) | undefined;
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const channel = supabase
        .channel(`queue:shop:${shopId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "queue_entries",
            filter: `shop_id=eq.${shopId}`,
          },
          () => onUpdate()
        )
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "shops",
            filter: `id=eq.${shopId}`,
          },
          () => onUpdate()
        )
        .subscribe();

      cleanupSupabase = () => {
        supabase.removeChannel(channel);
      };
    }

    // 3. Lightweight polling safety net (every 2.5s)
    const timer = setInterval(onUpdate, 2500);

    return () => {
      clearInterval(timer);
      bc?.close();
      cleanupSupabase?.();
    };
  }, [shopId, onUpdate]);
}

export function notifyShopQueueUpdated(shopId: string) {
  if (typeof window !== "undefined" && "BroadcastChannel" in window) {
    const bc = new BroadcastChannel(`ehleqli-shop-${shopId}`);
    bc.postMessage({ type: "queue-updated", at: Date.now() });
    bc.close();
  }
}
