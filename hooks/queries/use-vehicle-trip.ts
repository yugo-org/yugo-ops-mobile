import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import * as vehicleTripService from "@/lib/api/services/vehicle-trip.service";
import { useDutyStore } from "@/lib/stores/duty-store";
import type { AssignmentDetailDTO } from "@/lib/api/types";
import { useAuthStore } from "@/lib/stores/auth-store";

/**
 * The run currently in progress. The SERVER is the source of truth (so on-duty
 * shows on any device, not just the one that started it); the local duty-store is
 * a fallback for offline and instant post-start feedback.
 */
export function useActiveRun() {
  const operatorId = useAuthStore((state) => state.user?.id);
  const localActiveRun = useDutyStore((state) => state.activeRun);
  const runHistory = useDutyStore((state) => state.runHistory);
  const loaded = useDutyStore((state) => state.loaded);
  const load = useDutyStore((state) => state.load);

  useEffect(() => {
    if (!loaded) void load();
  }, [loaded, load]);

  const serverQuery = useQuery({
    queryKey: ["activeRun", operatorId ?? "none"],
    queryFn: () => vehicleTripService.getActiveRun(),
    enabled: Boolean(operatorId),
    refetchInterval: 30_000,
  });

  const activeRun = serverQuery.data ?? localActiveRun;
  return { activeRun, runHistory, loaded, refetch: serverQuery.refetch };
}

/**
 * This operator's own runs from the server — survives reinstall / new device.
 * The gateway + VehicleTripController allow an OPERATOR to list their own trips.
 */
export function useRunHistory() {
  const operatorId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: ["vehicleTrips", "mine", operatorId ?? "none"],
    queryFn: () => vehicleTripService.getVehicleTrips({ operatorId: operatorId!, size: 20 }),
    enabled: Boolean(operatorId),
  });
}

/** Start a run on the assigned vehicle + route. */
export function useStartRun() {
  const operatorId = useAuthStore((state) => state.user?.id);
  const startRun = useDutyStore((state) => state.startRun);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (assignment: AssignmentDetailDTO) =>
      vehicleTripService.startVehicleTrip({
        vehicleId: assignment.vehicle.vehicleId,
        operatorId: operatorId!,
        conductorId: assignment.conductorId ?? undefined,
        routeId: assignment.route.routeId,
        assignmentId: assignment.assignmentId,
      }),
    onSuccess: (run) => {
      void startRun(run);
      void queryClient.invalidateQueries({ queryKey: ["activeRun"] });
    },
  });
}

/** End the in-progress run. */
export function useEndRun() {
  const operatorId = useAuthStore((state) => state.user?.id);
  const endRun = useDutyStore((state) => state.endRun);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tripId, vehicleId, notes }: { tripId: string; vehicleId: string; notes?: string }) =>
      vehicleTripService.endVehicleTrip({ tripId, vehicleId, operatorId, notes }),
    onSuccess: (run) => {
      void endRun(run);
      void queryClient.invalidateQueries({ queryKey: ["activeRun"] });
    },
  });
}
