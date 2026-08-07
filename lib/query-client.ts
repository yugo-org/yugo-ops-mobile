import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";

/**
 * App-wide React Query client.
 *
 * Retries transient failures only — client errors (4xx) never retry.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        staleTime: 5 * 60_000,
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
            return false;
          }
          return failureCount < 2;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}

/** Centralized query keys — always reference these, never inline string arrays. */
export const queryKeys = {
  me: ["auth", "me"] as const,
  assignment: (operatorId: string) => ["assignment", operatorId] as const,
  vehicleDevice: (vehicleId: string) => ["device", vehicleId] as const,
  vehicleTrips: ["vehicle-trips"] as const,
  activeVehicleTrip: (operatorId: string) => ["vehicle-trips", "active", operatorId] as const,
  passengerTrips: (vehicleId: string) => ["trips", "vehicle", vehicleId] as const,
  routeStops: (routeId: string) => ["routes", routeId, "stops"] as const,
  ledgerEntries: ["ledger", "entries"] as const,
  ledgerSummary: ["ledger", "summary"] as const,
  busPositions: (routeId: string) => ["tracking", "route", routeId] as const,
} as const;
