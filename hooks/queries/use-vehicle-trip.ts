import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import * as vehicleTripService from "@/lib/api/services/vehicle-trip.service";
import { useDutyStore } from "@/lib/stores/duty-store";
import type { AssignmentDetailDTO } from "@/lib/api/types";
import { useAuthStore } from "@/lib/stores/auth-store";

/**
 * The run (vehicle trip) currently in progress. Tracked in device storage for
 * instant availability (start returns it); use useRunHistory() for the
 * server-backed list of this operator's past runs.
 */
export function useActiveRun() {
  const activeRun = useDutyStore((state) => state.activeRun);
  const runHistory = useDutyStore((state) => state.runHistory);
  const loaded = useDutyStore((state) => state.loaded);
  const load = useDutyStore((state) => state.load);

  useEffect(() => {
    if (!loaded) void load();
  }, [loaded, load]);

  return { activeRun, runHistory, loaded };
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

  return useMutation({
    mutationFn: (assignment: AssignmentDetailDTO) =>
      vehicleTripService.startVehicleTrip({
        vehicleId: assignment.vehicle.vehicleId,
        operatorId: operatorId!,
        conductorId: assignment.conductorId ?? undefined,
        routeId: assignment.route.routeId,
        assignmentId: assignment.assignmentId,
      }),
    onSuccess: (run) => void startRun(run),
  });
}

/** End the in-progress run. */
export function useEndRun() {
  const operatorId = useAuthStore((state) => state.user?.id);
  const endRun = useDutyStore((state) => state.endRun);

  return useMutation({
    mutationFn: ({ tripId, vehicleId, notes }: { tripId: string; vehicleId: string; notes?: string }) =>
      vehicleTripService.endVehicleTrip({ tripId, vehicleId, operatorId, notes }),
    onSuccess: (run) => void endRun(run),
  });
}
