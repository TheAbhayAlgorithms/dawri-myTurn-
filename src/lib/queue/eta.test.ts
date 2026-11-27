import { describe, expect, it } from "vitest";
import {
  calculateEtaMinutes,
  calculateRollingAverageCutMinutes,
  isNoShowExpired,
} from "./eta";
import { canTransitionStatus, isActiveQueueStatus } from "./state-machine";

describe("ETA Engine", () => {
  it("computes 24 min for 2 people ahead at 12 min/cut with 1 chair", () => {
    expect(calculateEtaMinutes(2, 12, 1)).toBe(24);
  });

  it("computes 12 min for 1 person ahead at 12 min/cut with 1 chair", () => {
    expect(calculateEtaMinutes(1, 12, 1)).toBe(12);
  });

  it("divides ETA across multiple active chairs and rounds up", () => {
    expect(calculateEtaMinutes(3, 12, 2)).toBe(18);
    expect(calculateEtaMinutes(1, 12, 2)).toBe(6);
    expect(calculateEtaMinutes(5, 10, 3)).toBe(17);
  });

  it("returns 0 when nobody is ahead", () => {
    expect(calculateEtaMinutes(0, 12, 1)).toBe(0);
    expect(calculateEtaMinutes(-1, 12, 1)).toBe(0);
  });

  it("computes rolling average cut time from recent valid durations", () => {
    expect(calculateRollingAverageCutMinutes([], 12)).toBe(12);
    expect(calculateRollingAverageCutMinutes([10, 14, 12], 12)).toBe(12);
    // Ignores outliers (<3 or >90) and uses last windowSize=3
    expect(
      calculateRollingAverageCutMinutes([1, 20, 10, 15, 11], 12, 3)
    ).toBe(12);
  });

  it("detects no-show expiration after configurable window", () => {
    const now = Date.UTC(2026, 0, 1, 12, 10, 0);
    const fourMinAgo = new Date(now - 4 * 60_000).toISOString();
    const sixMinAgo = new Date(now - 6 * 60_000).toISOString();

    expect(isNoShowExpired(fourMinAgo, 5, now)).toBe(false);
    expect(isNoShowExpired(sixMinAgo, 5, now)).toBe(true);
    expect(isNoShowExpired(null, 5, now)).toBe(false);
  });
});

describe("Queue State Machine", () => {
  it("enforces valid queue status transitions", () => {
    expect(canTransitionStatus("waiting", "called")).toBe(true);
    expect(canTransitionStatus("called", "in_service")).toBe(true);
    expect(canTransitionStatus("in_service", "done")).toBe(true);
    expect(canTransitionStatus("done", "waiting")).toBe(false);
    expect(canTransitionStatus("cancelled", "waiting")).toBe(true);
  });

  it("identifies active queue statuses", () => {
    expect(isActiveQueueStatus("waiting")).toBe(true);
    expect(isActiveQueueStatus("called")).toBe(true);
    expect(isActiveQueueStatus("in_service")).toBe(true);
    expect(isActiveQueueStatus("done")).toBe(false);
    expect(isActiveQueueStatus("cancelled")).toBe(false);
  });
});
