import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import * as tripService from "@/lib/api/services/trip.service";
import { groupByHold } from "@/lib/offline/batch";
import type { QueuedTap } from "@/lib/offline/batch";
import type { BatchSyncResponse } from "@/lib/api/types";

/**
 * Offline tap queue.
 *
 * Taps scanned without connectivity are stored on-device and uploaded via
 * POST /api/v1/trips/batch once the network is back. The batch endpoint takes
 * one request per wallet hold, so queued taps are grouped by (holdId, userId).
 *
 * AsyncStorage (not SecureStore) on purpose: the queue can grow beyond
 * SecureStore's size limits and contains no credentials.
 */

const QUEUE_KEY = "yugo.operator.tap_queue";

export type { QueuedTap } from "@/lib/offline/batch";

export interface SyncOutcome {
  synced: number;
  failedGroups: number;
  responses: BatchSyncResponse[];
}

async function readQueue(): Promise<QueuedTap[]> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as QueuedTap[]) : [];
  } catch {
    return [];
  }
}

async function writeQueue(taps: QueuedTap[]): Promise<void> {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(taps));
}

interface TapQueueState {
  taps: QueuedTap[];
  loaded: boolean;
  syncing: boolean;
  lastSyncAt: string | null;
  /** Load the persisted queue on app start. */
  load: () => Promise<void>;
  enqueue: (tap: Omit<QueuedTap, "queuedAt">) => Promise<void>;
  remove: (clientTripUuid: string) => Promise<void>;
  /**
   * Record an offline tap-out: fills alightStopId on the passenger's queued
   * boarding. Returns false when no open boarding exists for that user.
   */
  recordAlight: (userId: string, alightStopId: string) => Promise<boolean>;
  /** Upload all queued taps, one batch per hold. Synced taps leave the queue. */
  syncAll: () => Promise<SyncOutcome>;
}

export const useTapQueueStore = create<TapQueueState>((set, get) => ({
  taps: [],
  loaded: false,
  syncing: false,
  lastSyncAt: null,

  load: async () => {
    const taps = await readQueue();
    set({ taps, loaded: true });
  },

  enqueue: async (tap) => {
    const taps = [...get().taps, { ...tap, queuedAt: new Date().toISOString() }];
    set({ taps });
    await writeQueue(taps);
  },

  remove: async (clientTripUuid) => {
    const taps = get().taps.filter((tap) => tap.clientTripUuid !== clientTripUuid);
    set({ taps });
    await writeQueue(taps);
  },

  recordAlight: async (userId, alightStopId) => {
    const taps = [...get().taps];
    const index = taps.findIndex((tap) => tap.userId === userId && !tap.alightStopId);
    if (index === -1) return false;
    taps[index] = { ...taps[index], alightStopId };
    set({ taps });
    await writeQueue(taps);
    return true;
  },

  syncAll: async () => {
    if (get().syncing) return { synced: 0, failedGroups: 0, responses: [] };
    set({ syncing: true });
    try {
      const groups = groupByHold(get().taps);
      const responses: BatchSyncResponse[] = [];
      const syncedIds = new Set<string>();
      let failedGroups = 0;

      for (const group of groups.values()) {
        const { holdId, userId, conductorDeviceId, holdToken, orgId, ownerUserId } = group[0];
        try {
          const response = await tripService.syncBatch({
            holdId,
            userId,
            conductorDeviceId,
            // The server verifies this ticket and pays the operator from it.
            holdToken,
            orgId,
            ownerUserId,
            trips: group.map(
              ({
                holdId: _h,
                holdToken: _t,
                conductorDeviceId: _d,
                orgId: _o,
                ownerUserId: _w,
                queuedAt: _q,
                ...record
              }) => record,
            ),
          });
          responses.push(response);
          // Anything the server acknowledged (settled, owed, or duplicate-skipped)
          // is done from the device's perspective.
          for (const tap of group) syncedIds.add(tap.clientTripUuid);
        } catch {
          failedGroups += 1; // Keep this group queued and move on.
        }
      }

      if (syncedIds.size > 0) {
        const taps = get().taps.filter((tap) => !syncedIds.has(tap.clientTripUuid));
        set({ taps, lastSyncAt: new Date().toISOString() });
        await writeQueue(taps);
      }
      return { synced: syncedIds.size, failedGroups, responses };
    } finally {
      set({ syncing: false });
    }
  },
}));
