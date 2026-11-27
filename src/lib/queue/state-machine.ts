import type { QueueStatus } from "@/types/database";

const ALLOWED_TRANSITIONS: Record<QueueStatus, QueueStatus[]> = {
  waiting: ["called", "in_service", "cancelled", "no_show"],
  called: ["in_service", "done", "no_show", "cancelled"],
  in_service: ["done", "no_show"],
  done: [],
  cancelled: ["waiting"], // allows re-join
  no_show: ["waiting"], // allows re-join
};

export function canTransitionStatus(
  from: QueueStatus,
  to: QueueStatus
): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function isActiveQueueStatus(status: QueueStatus): boolean {
  return status === "waiting" || status === "called" || status === "in_service";
}
