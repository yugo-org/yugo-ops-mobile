import { env } from "@/config/env";
import { apiClient } from "@/lib/api/client";
import * as mocks from "@/lib/api/mocks";
import type {
  BatchSyncRequest,
  BatchSyncResponse,
  EndTripRequest,
  Page,
  PageParams,
  StartTripRequest,
  TripDetailResponse,
  TripResponse,
  TripStatus,
  TripUserResponse,
} from "@/lib/api/types";

const BASE = "/api/v1/trips";

/**
 * Tap-in: start a passenger's trip after their QR token has been validated.
 * The passenger id goes in the BODY (passengerUserId) — the gateway overwrites the
 * X-User-Id header with the conductor's own id, so a header can't carry it.
 */
export async function startPassengerTrip(
  passengerUserId: string,
  request: StartTripRequest,
): Promise<TripResponse> {
  if (env.useMocks) {
    await mocks.mockDelay();
    return mocks.mockStartedPassengerTrip;
  }
  const { data } = await apiClient.post<TripResponse>(`${BASE}/start`, {
    ...request,
    passengerUserId,
  });
  return data;
}

export interface TapResult {
  /** IN = trip started, OUT = trip ended (fare settled). Decided by the backend. */
  action: "IN" | "OUT";
  trip: TripResponse;
}

/**
 * One tap: the backend decides entry vs exit from the passenger's active-trip state,
 * and snaps board/alight to the nearest stop on the route from the GPS in the request.
 */
export async function tapPassenger(
  passengerUserId: string,
  request: StartTripRequest,
): Promise<TapResult> {
  if (env.useMocks) {
    await mocks.mockDelay();
    return { action: "IN", trip: mocks.mockStartedPassengerTrip };
  }
  const { data } = await apiClient.post<TapResult>(`${BASE}/tap`, {
    ...request,
    // Empty for a ticket scan — the signed ticket identifies its own owner.
    ...(passengerUserId ? { passengerUserId } : {}),
  });
  return data;
}

/** Tap-out: end the passenger's active trip and settle the fare. */
export async function endPassengerTrip(
  tripId: string,
  passengerUserId: string,
  request: EndTripRequest,
): Promise<TripResponse> {
  if (env.useMocks) {
    await mocks.mockDelay();
    return mocks.mockEndedPassengerTrip(tripId);
  }
  const { data } = await apiClient.post<TripResponse>(`${BASE}/${tripId}/end`, {
    ...request,
    passengerUserId,
  });
  return data;
}

/** Passenger trips on a vehicle (for the operator's taps-this-run view). */
export async function getTrips(
  params?: PageParams & { userId?: string; vehicleId?: string; status?: TripStatus },
): Promise<Page<TripResponse>> {
  if (env.useMocks) {
    await mocks.mockDelay();
    return mocks.mockPage([mocks.mockStartedPassengerTrip]);
  }
  const { data } = await apiClient.get<Page<TripResponse>>(BASE, {
    params: { sort: "startedAt,desc", ...params },
  });
  return data;
}

/**
 * Passengers with an active (STARTED) trip on a vehicle. Used to show who is
 * on board and to resolve the tripId for a tap-out scan.
 */
export async function getActiveVehiclePassengers(vehicleId: string): Promise<TripUserResponse[]> {
  if (env.useMocks) {
    await mocks.mockDelay(300);
    return mocks.mockActivePassengers;
  }
  const { data } = await apiClient.get<TripUserResponse[]>(`${BASE}/users/${vehicleId}/active`);
  return data;
}

export async function getTrip(tripId: string): Promise<TripDetailResponse> {
  const { data } = await apiClient.get<TripDetailResponse>(`${BASE}/${tripId}`);
  return data;
}

/** Upload offline-queued taps once connectivity is back. One batch per hold. */
export async function syncBatch(request: BatchSyncRequest): Promise<BatchSyncResponse> {
  if (env.useMocks) {
    await mocks.mockDelay(1000);
    return mocks.mockBatchSyncResponse(request);
  }
  const { data } = await apiClient.post<BatchSyncResponse>(`${BASE}/batch`, request);
  return data;
}
