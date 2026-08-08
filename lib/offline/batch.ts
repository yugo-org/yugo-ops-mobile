import type { OfflineTripRecord } from "@/lib/api/types";

/**
 * A tap recorded while offline, waiting in the on-device queue.
 * Pure types/helpers live here (no React Native imports) so they are
 * unit-testable in Node.
 */
export interface QueuedTap extends OfflineTripRecord {
  /** Wallet hold backing this offline tap (from the passenger's hold token). */
  holdId: string;
  /** The signed ticket itself — the server verifies it before settling. */
  holdToken: string;
  /** Registered tap device that recorded the tap. */
  conductorDeviceId: string;
  /** Who gets paid for this ride; without these the operator earns nothing. */
  orgId?: string | null;
  ownerUserId?: string | null;
  /** When the tap was queued, for display. */
  queuedAt: string;
}

/** The batch endpoint takes one request per wallet hold: group by (holdId, userId). */
export function groupByHold(taps: QueuedTap[]): Map<string, QueuedTap[]> {
  const groups = new Map<string, QueuedTap[]>();
  for (const tap of taps) {
    const key = `${tap.holdId}|${tap.userId}`;
    const group = groups.get(key);
    if (group) {
      group.push(tap);
    } else {
      groups.set(key, [tap]);
    }
  }
  return groups;
}
