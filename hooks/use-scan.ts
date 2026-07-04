import { useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import * as Network from "expo-network";
import { useCallback, useState } from "react";
import * as tokenService from "@/lib/api/services/token.service";
import * as tripService from "@/lib/api/services/trip.service";
import { ApiError } from "@/lib/api/client";
import { nearestStop } from "@/lib/geo";
import { getCurrentCoords } from "@/lib/location";
import { decodeHoldToken, isHoldTokenExpired } from "@/lib/offline/hold-token";
import { useTapQueueStore } from "@/lib/offline/tap-queue";
import { queryKeys } from "@/lib/query-client";
import type { RouteStop } from "@/lib/api/types";

export type ScanMode = "tap-in" | "tap-out";

export interface ScanContext {
  routeId: string;
  vehicleId: string;
  /** Registered tap device id of the vehicle. */
  deviceId: string;
  /** Fare charged for an offline tap (route flat/base fare, NPR). */
  fareNpr: number;
  stops: RouteStop[];
}

export interface ScanResult {
  ok: boolean;
  /** "started" | "ended" | "queued" | "alight-recorded" — for messaging. */
  kind?: "started" | "ended" | "queued" | "alight-recorded";
  message: string;
  fare?: number | null;
}

async function isOnline(): Promise<boolean> {
  try {
    const state = await Network.getNetworkStateAsync();
    return state.isConnected === true && state.isInternetReachable !== false;
  } catch {
    return true; // Assume online; the request itself will fail if not.
  }
}

/**
 * The scan workflow: camera hands a QR payload here, and depending on mode
 * and connectivity the tap is executed online (validate → start/end trip) or
 * queued offline (decode hold token → local queue, synced later in batch).
 */
export function useScan(context: ScanContext | null) {
  const queryClient = useQueryClient();
  const enqueue = useTapQueueStore((state) => state.enqueue);
  const recordAlight = useTapQueueStore((state) => state.recordAlight);
  const [processing, setProcessing] = useState(false);

  const scan = useCallback(
    async (token: string, mode: ScanMode): Promise<ScanResult> => {
      if (!context) {
        return { ok: false, message: "No active run — start your route first." };
      }
      setProcessing(true);
      try {
        const coords = await getCurrentCoords();
        const stop = nearestStop(context.stops, coords);

        if (!(await isOnline())) {
          return await handleOffline(token, mode, stop?.stopId);
        }

        const validation = await tokenService.validateQrToken(token);
        const passengerId = validation.userId;

        if (mode === "tap-in") {
          const trip = await tripService.startPassengerTrip(passengerId, {
            routeId: context.routeId,
            method: "QR",
            lat: coords?.lat,
            lon: coords?.lon,
            deviceId: context.deviceId,
            token,
            startStopId: stop?.stopId,
          });
          void queryClient.invalidateQueries({
            queryKey: queryKeys.passengerTrips(context.vehicleId),
          });
          return {
            ok: true,
            kind: "started",
            message: `Trip started${stop ? ` at ${stop.stopName}` : ""}.`,
            fare: trip.baseFare,
          };
        }

        // Tap-out: resolve the passenger's active trip on this vehicle.
        const onBoard = await tripService.getActiveVehiclePassengers(context.vehicleId);
        const active = onBoard.find((entry) => entry.user?.id === passengerId);
        if (!active) {
          return { ok: false, message: "No active trip for this passenger on this bus." };
        }
        const trip = await tripService.endPassengerTrip(active.tripId, passengerId, {
          method: "QR",
          lat: coords?.lat,
          lon: coords?.lon,
          deviceId: context.deviceId,
          endStopId: stop?.stopId,
        });
        void queryClient.invalidateQueries({
          queryKey: queryKeys.passengerTrips(context.vehicleId),
        });
        const fare = trip.discountedFare ?? trip.baseFare;
        return {
          ok: true,
          kind: "ended",
          message: `Trip ended${fare != null ? ` — NPR ${fare}` : ""}.`,
          fare,
        };
      } catch (error) {
        const message =
          error instanceof ApiError
            ? error.message
            : "Scan failed. Check the code and try again.";
        return { ok: false, message };
      } finally {
        setProcessing(false);
      }

      async function handleOffline(
        qrToken: string,
        scanMode: ScanMode,
        stopId: string | undefined,
      ): Promise<ScanResult> {
        const hold = decodeHoldToken(qrToken);
        if (!hold) {
          return {
            ok: false,
            message:
              "No connection, and this is not an offline travel pass. Ask the passenger for their offline QR.",
          };
        }
        if (isHoldTokenExpired(hold)) {
          return { ok: false, message: "Offline travel pass has expired." };
        }
        if (!stopId) {
          return { ok: false, message: "Location unavailable — cannot record an offline tap." };
        }

        if (scanMode === "tap-out") {
          const updated = await recordAlight(hold.uid, stopId);
          return updated
            ? { ok: true, kind: "alight-recorded", message: "Drop-off recorded. Will sync later." }
            : { ok: false, message: "No queued boarding found for this passenger." };
        }

        await enqueue({
          clientTripUuid: Crypto.randomUUID(),
          holdId: hold.hid,
          userId: hold.uid,
          routeId: context!.routeId,
          boardStopId: stopId,
          fareNpr: context!.fareNpr,
          boardedAt: new Date().toISOString(),
          conductorDeviceId: context!.deviceId,
        });
        return {
          ok: true,
          kind: "queued",
          message: `Boarding queued offline — NPR ${context!.fareNpr} reserved from pass.`,
        };
      }
    },
    [context, enqueue, recordAlight, queryClient],
  );

  return { scan, processing };
}
