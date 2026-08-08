import type {
  AssignmentDetailDTO,
  AuthResponse,
  BatchSyncRequest,
  BatchSyncResponse,
  BusPosition,
  DeviceRegisterResponse,
  LedgerSummary,
  Page,
  PlatformLedgerEntryDto,
  QrValidateResponse,
  RouteStop,
  TripDetailResponse,
  TripResponse,
  TripUserResponse,
  UserResponse,
  VehicleTripResponse,
} from "./types";

/**
 * Local mock data used when EXPO_PUBLIC_USE_MOCKS=true.
 * Shapes must stay identical to the backend DTOs in ./types.ts.
 */

export function mockDelay(ms = 600): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function mockPage<T>(content: T[]): Page<T> {
  return {
    content,
    totalElements: content.length,
    totalPages: 1,
    number: 0,
    size: content.length,
    first: true,
    last: true,
  };
}

export const mockUser: UserResponse = {
  id: "7a1f5b2c-0000-4000-8000-000000000010",
  fullName: "Krishna Tamang",
  phone: "+9779851112233",
  email: "krishna.driver@example.com",
  role: "OPERATOR",
  userType: "REGULAR",
  kycStatus: "VERIFIED",
  phoneVerified: true,
  emailVerified: false,
  active: true,
  avatarUrl: null,
  createdAt: "2026-02-10T09:00:00",
  updatedAt: "2026-06-20T08:00:00",
};

export const mockAuthResponse: AuthResponse = {
  accessToken: "mock-access-token",
  refreshToken: "mock-refresh-token",
  tokenType: "Bearer",
  expiresIn: 900_000,
  user: mockUser,
};

export const mockAssignment: AssignmentDetailDTO = {
  assignmentId: "asg-0001",
  driverId: mockUser.id,
  conductorId: "7a1f5b2c-0000-4000-8000-000000000011",
  vehicle: {
    vehicleId: "veh-0001",
    registrationNumber: "BA 2 KHA 4471",
    vehicleType: "BUS",
    make: "Tata",
    model: "Starbus",
    year: 2022,
    capacity: 42,
    fuelType: "DIESEL",
    status: "AVAILABLE",
    lastMaintenanceDate: "2026-06-01",
    nextMaintenanceDate: "2026-09-01",
    currentAssignmentId: "asg-0001",
    createdAt: "2026-01-01T00:00:00",
    updatedAt: "2026-06-01T00:00:00",
    orgId: "org-0001",
    ownerUserId: null,
  },
  route: {
    routeId: "route-1",
    code: "R23",
    name: "Airport – Thamel",
    baseFare: 25,
    fareMode: "FLAT",
    flatFare: 25,
    farePerKm: null,
    path: null,
    isActive: true,
    stopCount: 12,
  },
  startTime: "2026-07-04T06:00:00",
  endTime: "2026-07-04T18:00:00",
  notes: null,
};

export const mockActiveVehicleTrip: VehicleTripResponse = {
  tripId: "vtrip-active-1",
  vehicleId: "veh-0001",
  driverId: mockUser.id,
  conductorId: mockAssignment.conductorId,
  routeId: "route-1",
  assignmentId: "asg-0001",
  status: "IN_PROGRESS",
  actualStart: new Date(Date.now() - 45 * 60_000).toISOString(),
  actualEnd: null,
  currentStopId: null,
  nextStopId: null,
  notes: null,
  createdAt: new Date(Date.now() - 45 * 60_000).toISOString(),
  lastUpdated: new Date().toISOString(),
};

export function mockCompletedVehicleTrip(tripId: string): VehicleTripResponse {
  return {
    ...mockActiveVehicleTrip,
    tripId,
    status: "COMPLETED",
    actualEnd: new Date().toISOString(),
  };
}

export const mockVehicleTripHistory: VehicleTripResponse[] = [
  mockCompletedVehicleTrip("vtrip-1"),
  {
    ...mockCompletedVehicleTrip("vtrip-2"),
    actualStart: "2026-07-03T06:30:00Z",
    actualEnd: "2026-07-03T09:10:00Z",
  },
];

export const mockQrValidate: QrValidateResponse = {
  status: "valid",
  userId: "5f0f7a3e-0000-4000-8000-000000000001",
};

export const mockStartedPassengerTrip: TripResponse = {
  tripId: "ptrip-1",
  deviceId: "device-veh-0001",
  status: "STARTED",
  baseFare: null,
  discountedFare: null,
  startedAt: new Date().toISOString(),
  completedAt: null,
};

export function mockTripDetail(tripId: string): TripDetailResponse {
  return {
    tripId,
    userId: "5f0f7a3e-0000-4000-8000-000000000001",
    status: "COMPLETED",
    routeId: "route-1",
    routeCode: "R23",
    routeName: "Airport – Thamel",
    fareMode: "DISTANCE",
    vehicleId: "veh-0001",
    baseFare: 25,
    discountedFare: 25,
    currency: "NPR",
    startedAt: new Date(Date.now() - 20 * 60_000).toISOString(),
    completedAt: new Date().toISOString(),
    startStop: { id: "stop-2", name: "Sinamangal", latitude: 27.6957, longitude: 85.3499 },
    endStop: { id: "stop-5", name: "Thamel", latitude: 27.7154, longitude: 85.3123 },
  };
}

export const mockActivePassengers: TripUserResponse[] = [
  {
    tripId: "ptrip-1",
    user: {
      ...mockUser,
      id: "5f0f7a3e-0000-4000-8000-000000000001",
      fullName: "Ramesh Poudel",
      phone: "+9779841234567",
      role: "PASSENGER",
      userType: "STUDENT",
    },
    fare: null,
    status: "STARTED",
    startTime: new Date(Date.now() - 12 * 60_000).toISOString(),
    endTime: null,
    startStopName: "Sinamangal",
    endStopName: null,
  },
];

export const mockDevice: DeviceRegisterResponse = {
  deviceId: "device-veh-0001",
  publicKey: "-----BEGIN PUBLIC KEY-----MOCK-----END PUBLIC KEY-----",
  curveType: "secp256r1",
  statusMessage: "OK",
  active: true,
};

export const mockRouteStops: RouteStop[] = [
  { name: "Kathmandu Airport", lat: 27.6981, lon: 85.3592 },
  { name: "Sinamangal", lat: 27.6957, lon: 85.3499 },
  { name: "New Baneshwor", lat: 27.6893, lon: 85.3352 },
  { name: "Maitighar", lat: 27.6934, lon: 85.3211 },
  { name: "Thamel", lat: 27.7154, lon: 85.3123 },
].map((s, index) => ({
  routeId: "route-1",
  routeCode: "R23",
  stopId: `stop-${index + 1}`,
  stopCode: `S${index + 1}`,
  stopName: s.name,
  latitude: s.lat,
  longitude: s.lon,
  sequence: index + 1,
  distanceFromStart: index * 2.1,
}));

export const mockLedgerEntries: PlatformLedgerEntryDto[] = [
  {
    id: "led-1",
    txRef: "b3a1c2d3-0000-4000-8000-000000000001",
    accountType: "OPERATOR",
    accountId: mockUser.id,
    entryType: "CREDIT",
    amount: 22.5,
    eventType: "FARE_SPLIT",
    tripId: "ptrip-1",
    createdAt: "2026-07-04T08:31:00Z",
  },
  {
    id: "led-2",
    txRef: "b3a1c2d3-0000-4000-8000-000000000002",
    accountType: "OPERATOR",
    accountId: mockUser.id,
    entryType: "CREDIT",
    amount: 27,
    eventType: "FARE_SPLIT",
    tripId: "ptrip-2",
    createdAt: "2026-07-04T08:05:00Z",
  },
  {
    id: "led-3",
    txRef: "b3a1c2d3-0000-4000-8000-000000000003",
    accountType: "OPERATOR",
    accountId: mockUser.id,
    entryType: "DEBIT",
    amount: 4.95,
    eventType: "COMMISSION",
    tripId: "ptrip-2",
    createdAt: "2026-07-04T08:05:00Z",
  },
];

export const mockLedgerSummary: LedgerSummary = {
  totalCredits: 49.5,
  totalDebits: 4.95,
  net: 44.55,
  balance: 44.55,
  currency: "NPR",
  accountType: "OPERATOR",
};

export const mockBusPositions: BusPosition[] = [
  { busId: "BUS-23-01", lat: 27.7052, lon: 85.334, observedAt: new Date().toISOString() },
  { busId: "BUS-23-02", lat: 27.712, lon: 85.32, observedAt: new Date().toISOString() },
];

export function mockBatchSyncResponse(request: BatchSyncRequest): BatchSyncResponse {
  const results = request.trips.map((trip) => ({
    clientTripUuid: trip.clientTripUuid,
    serverTripId: `server-${trip.clientTripUuid.slice(0, 8)}`,
    status: "SETTLED",
    fareSettled: trip.fareNpr,
    owedAmount: 0,
    message: null,
  }));
  return {
    settled: results.length,
    owed: 0,
    skipped: 0,
    totalFareSettled: results.reduce((sum, r) => sum + (r.fareSettled ?? 0), 0),
    totalOwed: 0,
    results,
  };
}
