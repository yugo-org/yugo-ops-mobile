import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import type { VehicleTripResponse } from "@/lib/api/types";

/**
 * The operator's duty state: the vehicle trip (run) currently in progress and
 * a local log of completed runs.
 *
 * Kept on-device because the gateway only exposes GET /api/v1/vehicle-trips to
 * ADMIN/ORG roles — an operator cannot re-query their own runs, so the app
 * remembers what it started. Deliberately not cleared on logout: a run
 * survives app restarts and re-logins on the same device.
 */

const ACTIVE_KEY = "yugo.operator.active_run";
const HISTORY_KEY = "yugo.operator.run_history";
const HISTORY_LIMIT = 50;

interface DutyState {
  activeRun: VehicleTripResponse | null;
  runHistory: VehicleTripResponse[];
  loaded: boolean;
  load: () => Promise<void>;
  startRun: (run: VehicleTripResponse) => Promise<void>;
  endRun: (run: VehicleTripResponse) => Promise<void>;
}

export const useDutyStore = create<DutyState>((set, get) => ({
  activeRun: null,
  runHistory: [],
  loaded: false,

  load: async () => {
    try {
      const [activeRaw, historyRaw] = await Promise.all([
        AsyncStorage.getItem(ACTIVE_KEY),
        AsyncStorage.getItem(HISTORY_KEY),
      ]);
      set({
        activeRun: activeRaw ? (JSON.parse(activeRaw) as VehicleTripResponse) : null,
        runHistory: historyRaw ? (JSON.parse(historyRaw) as VehicleTripResponse[]) : [],
        loaded: true,
      });
    } catch {
      set({ loaded: true });
    }
  },

  startRun: async (run) => {
    set({ activeRun: run });
    await AsyncStorage.setItem(ACTIVE_KEY, JSON.stringify(run));
  },

  endRun: async (run) => {
    const runHistory = [run, ...get().runHistory].slice(0, HISTORY_LIMIT);
    set({ activeRun: null, runHistory });
    await Promise.all([
      AsyncStorage.removeItem(ACTIVE_KEY),
      AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(runHistory)),
    ]);
  },
}));
