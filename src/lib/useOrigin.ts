"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function useOrigin(fallback = "https://dawri.app"): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => fallback
  );
}
