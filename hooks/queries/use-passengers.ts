import { useQuery } from "@tanstack/react-query";
import * as tripService from "@/lib/api/services/trip.service";
import { TRIPS_POLL_MS } from "@/constants/const";
import { queryKeys } from "@/lib/query-client";

/** Passengers currently on board the vehicle (active STARTED trips). */
export function useActivePassengers(vehicleId: string | undefined, options?: { poll?: boolean }) {
  const query = useQuery({
    queryKey: queryKeys.passengerTrips(vehicleId ?? "none"),
    queryFn: () => tripService.getActiveVehiclePassengers(vehicleId!),
    enabled: Boolean(vehicleId),
    refetchInterval: options?.poll ? TRIPS_POLL_MS : false,
  });
  return { ...query, passengers: query.data ?? [] };
}

/** Full detail for a single passenger trip (route, stops, fare, times). */
export function useTripDetail(tripId: string | undefined) {
  return useQuery({
    queryKey: ["tripDetail", tripId ?? "none"],
    queryFn: () => tripService.getTrip(tripId!),
    enabled: Boolean(tripId),
  });
}
