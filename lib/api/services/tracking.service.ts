import { env } from "@/config/env";
import { apiClient } from "@/lib/api/client";
import * as mocks from "@/lib/api/mocks";
import type { BusPosition } from "@/lib/api/types";

/** Positions of buses seen on a route in the last 10 minutes. */
export async function getRouteBusPositions(routeId: string): Promise<BusPosition[]> {
  if (env.useMocks) {
    await mocks.mockDelay(300);
    return mocks.mockBusPositions;
  }
  const { data } = await apiClient.get<BusPosition[]>(
    `/api/v1/tracking/buses/${routeId}/positions`,
  );
  return data;
}

/** Latest position of a single bus; null when not seen recently (204). */
export async function getBusPosition(busId: string): Promise<BusPosition | null> {
  if (env.useMocks) {
    await mocks.mockDelay(300);
    return { ...mocks.mockBusPositions[0], busId, observedAt: new Date().toISOString() };
  }
  const response = await apiClient.get<BusPosition>(`/api/v1/tracking/buses/${busId}/position`);
  return response.status === 204 ? null : response.data;
}

/**
 * Latest position of the tracker mounted on a vehicle. An operator knows which vehicle
 * they are driving, not which tracker is bolted to it, so the lookup is by vehicle id.
 */
export async function getVehiclePosition(vehicleId: string): Promise<BusPosition | null> {
  if (env.useMocks) {
    await mocks.mockDelay(300);
    return { ...mocks.mockBusPositions[0], observedAt: new Date().toISOString() };
  }
  const response = await apiClient.get<BusPosition>(
    `/api/v1/tracking/vehicles/${vehicleId}/position`,
  );
  return response.status === 204 ? null : response.data;
}
