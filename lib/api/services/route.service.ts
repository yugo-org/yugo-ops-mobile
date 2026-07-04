import { env } from "@/config/env";
import { apiClient } from "@/lib/api/client";
import * as mocks from "@/lib/api/mocks";
import type { RouteStop } from "@/lib/api/types";

/** Ordered stops of a route — used to pick board/alight stops for taps. */
export async function getRouteStops(routeId: string): Promise<RouteStop[]> {
  if (env.useMocks) {
    await mocks.mockDelay(300);
    return mocks.mockRouteStops;
  }
  const { data } = await apiClient.get<RouteStop[]>(`/api/v1/routes/${routeId}/stops`);
  return data;
}
