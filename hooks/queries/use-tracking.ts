import { useQuery } from "@tanstack/react-query";
import * as trackingService from "@/lib/api/services/tracking.service";
import { POSITIONS_POLL_MS } from "@/constants/const";
import { queryKeys } from "@/lib/query-client";

/** Live positions of buses on a route, polled while the screen is mounted. */
export function useRouteBusPositions(routeId: string | undefined, options?: { poll?: boolean }) {
  return useQuery({
    queryKey: queryKeys.busPositions(routeId ?? "none"),
    queryFn: () => trackingService.getRouteBusPositions(routeId!),
    enabled: Boolean(routeId),
    refetchInterval: options?.poll === false ? false : POSITIONS_POLL_MS,
  });
}
