import * as Network from "expo-network";
import { useEffect } from "react";
import { useTapQueueStore } from "@/lib/offline/tap-queue";

/**
 * Loads the offline tap queue on mount and auto-syncs whenever connectivity
 * returns. Also exposes the queue and a manual sync trigger for pull-style UI.
 */
export function useOfflineSync() {
  const taps = useTapQueueStore((state) => state.taps);
  const loaded = useTapQueueStore((state) => state.loaded);
  const syncing = useTapQueueStore((state) => state.syncing);
  const lastSyncAt = useTapQueueStore((state) => state.lastSyncAt);
  const load = useTapQueueStore((state) => state.load);
  const syncAll = useTapQueueStore((state) => state.syncAll);

  const networkState = Network.useNetworkState();
  const online =
    networkState.isConnected === true && networkState.isInternetReachable !== false;

  useEffect(() => {
    if (!loaded) void load();
  }, [loaded, load]);

  useEffect(() => {
    if (loaded && online && taps.length > 0 && !syncing) {
      void syncAll();
    }
    // Re-run when connectivity flips or new taps arrive.
  }, [loaded, online, taps.length, syncing, syncAll]);

  return { taps, syncing, lastSyncAt, online, syncNow: syncAll };
}
