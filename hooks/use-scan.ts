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
  /** Who gets paid for offline rides — without these the operator earns nothing. */
  orgId?: string | null;
  ownerUserId?: string | null;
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
    async (token: string): Promise<ScanResult> => {
      if (!context) {
        return { ok: false, message: "No active run — start your route first." };
      }
      setProcessing(true);
      try {
        const coords = await getCurrentCoords();
        const stop = nearestStop(context.stops, coords);

        if (!(await isOnline())) {
          return await handleOffline(token, stop?.stopId);
        }

        // A ticket carries its own owner (signed), so it needs no live QR validation —
        // that's what lets the passenger be offline. A normal one-off QR still does.
        const ticket = decodeHoldToken(token);
        const passengerId = ticket ? "" : (await tokenService.validateQrToken(token)).userId;

        // One tap: the backend decides entry vs exit and snaps the stop from GPS.
        const result = await tripService.tapPassenger(passengerId, {
          routeId: context.routeId,
          method: "QR",
          lat: coords?.lat,
          lon: coords?.lon,
          deviceId: context.deviceId,
          token,
        });
        void queryClient.invalidateQueries({
          queryKey: queryKeys.passengerTrips(context.vehicleId),
        });
        if (result.action === "OUT") {
          const fare = result.trip.discountedFare ?? result.trip.baseFare;
          return {
            ok: true,
            kind: "ended",
            message: `Tapped out${fare != null ? ` — NPR ${fare}` : ""}.`,
            fare,
          };
        }
        return {
          ok: true,
          kind: "started",
          message: `Tapped in${stop ? ` at ${stop.stopName}` : ""}.`,
          fare: result.trip.baseFare,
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

        // Auto-detect offline too: if a boarding is already queued for this passenger,
        // this tap is their drop-off; otherwise it's a boarding.
        const alighted = await recordAlight(hold.uid, stopId);
        if (alighted) {
          return { ok: true, kind: "alight-recorded", message: "Drop-off recorded. Will sync later." };
        }

        await enqueue({
          clientTripUuid: Crypto.randomUUID(),
          holdId: hold.hid,
          // The ticket itself travels with the tap so the server can verify it at sync.
          holdToken: qrToken,
          userId: hold.uid,
          routeId: context!.routeId,
          boardStopId: stopId,
          fareNpr: context!.fareNpr,
          boardedAt: new Date().toISOString(),
          conductorDeviceId: context!.deviceId,
          orgId: context!.orgId ?? null,
          ownerUserId: context!.ownerUserId ?? null,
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
