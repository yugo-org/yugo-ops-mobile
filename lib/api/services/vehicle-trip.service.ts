import { env } from "@/config/env";
import { apiClient } from "@/lib/api/client";
import * as mocks from "@/lib/api/mocks";
import type {
  EndVehicleTripRequest,
  Page,
  PageParams,
  StartVehicleTripRequest,
  VehicleTripResponse,
  VehicleTripStatus,
} from "@/lib/api/types";

const BASE = "/api/v1/vehicle-trips";

/** Start a run: this bus is now driving this route. */
export async function startVehicleTrip(
  request: StartVehicleTripRequest,
): Promise<VehicleTripResponse> {
  if (env.useMocks) {
    await mocks.mockDelay();
    return mocks.mockActiveVehicleTrip;
  }
  const { data } = await apiClient.post<VehicleTripResponse>(`${BASE}/start`, request);
  return data;
}

export async function endVehicleTrip(
  request: EndVehicleTripRequest,
): Promise<VehicleTripResponse> {
  if (env.useMocks) {
    await mocks.mockDelay();
    return mocks.mockCompletedVehicleTrip(request.tripId);
  }
  const { data } = await apiClient.post<VehicleTripResponse>(`${BASE}/end`, request);
  return data;
}

/**
 * This operator's active run from the server (IN_PROGRESS trip where they are the
 * driver or conductor). Source of truth so on-duty state is the same on any device.
 */
export async function getActiveRun(): Promise<VehicleTripResponse | null> {
  if (env.useMocks) {
    await mocks.mockDelay();
    return mocks.mockActiveVehicleTrip;
  }
  // Caller resolved from the gateway X-User-Id header; matches driver OR conductor.
  const res = await apiClient.get<VehicleTripResponse>(`${BASE}/active`, {
    validateStatus: (s) => s === 200 || s === 204,
  });
  return res.status === 204 ? null : res.data;
}

export async function getVehicleTrips(
  params?: PageParams & { vehicleId?: string; operatorId?: string; status?: VehicleTripStatus },
): Promise<Page<VehicleTripResponse>> {
  if (env.useMocks) {
    await mocks.mockDelay();
    const trips =
      params?.status === "IN_PROGRESS"
        ? [mocks.mockActiveVehicleTrip]
        : mocks.mockVehicleTripHistory;
    return mocks.mockPage(trips);
  }
  const { data } = await apiClient.get<Page<VehicleTripResponse>>(BASE, {
    params: { sort: "createdAt,desc", ...params },
  });
  return data;
}
