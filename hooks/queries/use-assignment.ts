import { useQuery } from "@tanstack/react-query";
import * as assignmentService from "@/lib/api/services/assignment.service";
import * as routeService from "@/lib/api/services/route.service";
import * as tokenService from "@/lib/api/services/token.service";
import { queryKeys } from "@/lib/query-client";
import { useAuthStore } from "@/lib/stores/auth-store";

/** Current assignment (vehicle + route + window) for the signed-in operator. */
export function useCurrentAssignment() {
  const operatorId = useAuthStore((state) => state.user?.id);
  const query = useQuery({
    queryKey: queryKeys.assignment(operatorId ?? "none"),
    queryFn: () => assignmentService.getCurrentAssignment(operatorId!),
    enabled: Boolean(operatorId),
    staleTime: 5 * 60_000,
  });
  return { ...query, assignment: query.data ?? null };
}

/**
 * The registered tap device of the assigned vehicle. Its deviceId is required
 * on every tap-in/tap-out — the backend rejects taps from unknown devices.
 */
export function useVehicleDevice(vehicleId: string | undefined) {
  const query = useQuery({
    queryKey: queryKeys.vehicleDevice(vehicleId ?? "none"),
    queryFn: () => tokenService.getVehicleDevice(vehicleId!),
    enabled: Boolean(vehicleId),
    staleTime: 10 * 60_000,
  });
  return { ...query, device: query.data ?? null };
}

/** Ordered stops of the assigned route (board/alight stop resolution). */
export function useRouteStops(routeId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.routeStops(routeId ?? "none"),
    queryFn: () => routeService.getRouteStops(routeId!),
    enabled: Boolean(routeId),
    staleTime: 10 * 60_000,
  });
}
