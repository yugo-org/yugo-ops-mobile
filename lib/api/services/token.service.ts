import { env } from "@/config/env";
import { apiClient, ApiError } from "@/lib/api/client";
import * as mocks from "@/lib/api/mocks";
import type { DeviceRegisterResponse, QrValidateResponse } from "@/lib/api/types";

/**
 * Validate a scanned passenger QR token. Returns the passenger's userId.
 * Note: despite the swagger annotation, the live endpoint returns
 * {status, userId} — see QrTokenController.validate.
 */
export async function validateQrToken(token: string): Promise<QrValidateResponse> {
  if (env.useMocks) {
    await mocks.mockDelay(400);
    return mocks.mockQrValidate;
  }
  const { data } = await apiClient.post<QrValidateResponse>("/api/token/qr/validate", { token });
  return data;
}

/**
 * The registered tap device mounted in a vehicle. Its deviceId must be sent
 * with every tap — yugo-trip rejects taps from unregistered devices.
 * Returns null when the vehicle has no registered device.
 */
export async function getVehicleDevice(
  vehicleId: string,
): Promise<DeviceRegisterResponse | null> {
  if (env.useMocks) {
    await mocks.mockDelay(200);
    return mocks.mockDevice;
  }
  try {
    const { data } = await apiClient.get<DeviceRegisterResponse>(`/api/devices/${vehicleId}`);
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
