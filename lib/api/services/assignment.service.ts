import { env } from "@/config/env";
import { apiClient, ApiError } from "@/lib/api/client";
import * as mocks from "@/lib/api/mocks";
import type { AssignmentDetailDTO } from "@/lib/api/types";

const BASE = "/api/v1/operator-assignments";

/**
 * The operator's current (active or upcoming) assignment: vehicle + route +
 * time window. Returns null when nothing is assigned (backend 404s).
 */
export async function getCurrentAssignment(
  operatorId: string,
): Promise<AssignmentDetailDTO | null> {
  if (env.useMocks) {
    await mocks.mockDelay();
    return mocks.mockAssignment;
  }
  try {
    const { data } = await apiClient.get<AssignmentDetailDTO>(`${BASE}/${operatorId}/current`);
    // Off-duty: backend now returns 200 with an empty body (older builds 404'd).
    return data || null;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
