import { env } from "@/config/env";
import { apiClient } from "@/lib/api/client";
import * as mocks from "@/lib/api/mocks";
import type { AuthResponse, LoginRequest, UserResponse } from "@/lib/api/types";

const BASE = "/api/v1/auth";

export async function login(request: LoginRequest): Promise<AuthResponse> {
  if (env.useMocks) {
    await mocks.mockDelay();
    return mocks.mockAuthResponse;
  }
  const { data } = await apiClient.post<AuthResponse>(`${BASE}/login`, request);
  return data;
}

export async function me(): Promise<UserResponse> {
  if (env.useMocks) {
    await mocks.mockDelay(200);
    return mocks.mockUser;
  }
  const { data } = await apiClient.get<UserResponse>(`${BASE}/me`);
  return data;
}

export async function logout(): Promise<void> {
  if (env.useMocks) return;
  await apiClient.post(`${BASE}/logout`);
}

export async function requestPasswordReset(phone: string): Promise<void> {
  if (env.useMocks) return mocks.mockDelay();
  await apiClient.post(`${BASE}/password/reset-request`, undefined, { params: { phone } });
}

export async function resetPassword(
  phone: string,
  otp: string,
  newPassword: string,
): Promise<void> {
  if (env.useMocks) return mocks.mockDelay();
  await apiClient.post(`${BASE}/password/reset`, undefined, {
    params: { phone, otp, newPassword },
  });
}
