/**
 * Pure ETA & rolling average cut-time calculations.
 */

export function calculateEtaMinutes(
  peopleAhead: number,
  avgCutMinutes: number,
  chairs = 1
): number {
  if (peopleAhead <= 0) return 0;
  const safeAvg = Math.max(1, avgCutMinutes);
  const safeChairs = Math.max(1, chairs);
  return Math.ceil((peopleAhead * safeAvg) / safeChairs);
}

export function calculateRollingAverageCutMinutes(
  completedDurationsMinutes: number[],
  fallbackMinutes = 12,
  windowSize = 5
): number {
  const valid = completedDurationsMinutes
    .filter((d) => Number.isFinite(d) && d >= 3 && d <= 90)
    .slice(-windowSize);

  if (valid.length === 0) return fallbackMinutes;

  const sum = valid.reduce((acc, val) => acc + val, 0);
  return Math.round(sum / valid.length);
}

export function isNoShowExpired(
  calledAtIso: string | null,
  noShowWindowMinutes = 5,
  nowMs = Date.now()
): boolean {
  if (!calledAtIso) return false;
  const calledMs = new Date(calledAtIso).getTime();
  if (Number.isNaN(calledMs)) return false;
  return nowMs - calledMs >= noShowWindowMinutes * 60_000;
}
