/**
 * DTO types mirroring the Yugo backend (Spring services behind the gateway).
 * Keep field names identical to the backend JSON — do not rename here.
 * UI-friendly derived shapes belong in hooks/selectors, not in this file.
 *
 * Verified against the live OpenAPI specs at
 * https://api.yugoo.online/v3/api-docs/{auth,trips,wallet,token,tracking,routes}.
 */

// ---------- Shared ----------

/** Spring Data page envelope. */
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface PageParams {
  page?: number;
  size?: number;
  /** e.g. "createdAt,desc" */
  sort?: string;
}

export type Role =
  | "PASSENGER"
  | "OPERATOR"
  | "ADMIN"
  | "ORG_OWNER"
  | "ORG_MANAGER"
  | "CONDUCTOR"
  | "DRIVER";

export type UserType = "REGULAR" | "STUDENT" | "SENIOR" | "DISABLED";
export type OtpType = "PHONE" | "EMAIL" | "PASSWORD_RESET";

// ---------- Auth (yugo-auth) ----------

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface UserResponse {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  role: Role;
  userType: UserType;
  kycStatus: string;
  phoneVerified: boolean;
  emailVerified: boolean;
  active: boolean;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  /** Access-token lifetime in milliseconds. */
  expiresIn: number;
  user: UserResponse;
}

export interface UpdateProfileRequest {
  fullName?: string;
  email?: string;
  avatarUrl?: string;
}

// ---------- Operator assignments (yugo-trip) ----------

export type AssignmentStatus = "SCHEDULED" | "ACTIVE" | "COMPLETED" | "CANCELLED";

export interface AssignmentDTO {
  assignmentId: string;
  driverId: string;
  conductorId: string | null;
  vehicleId: string;
  routeId: string;
  startTime: string;
  endTime: string | null;
  status: AssignmentStatus;
  notes: string | null;
  createdAt: string;
}

/** GET /api/v1/operator-assignments/{operatorId}/current */
export interface AssignmentDetailDTO {
  assignmentId: string;
  driverId: string;
  conductorId: string | null;
  vehicle: VehicleDTO;
  route: RouteResponse;
  startTime: string;
  endTime: string | null;
  notes: string | null;
}

// ---------- Vehicles (yugo-trip) ----------

export type VehicleType = "BUS" | "HIACE" | "MICROBUS" | "TEMPO" | "SAFA_TEMPO" | "ELECTRIC_BUS";
export type VehicleStatus = "AVAILABLE" | "IN_MAINTENANCE" | "OUT_OF_SERVICE" | "DECOMMISSIONED";

export interface VehicleDTO {
  vehicleId: string;
  registrationNumber: string;
  vehicleType: VehicleType;
  make: string | null;
  model: string | null;
  year: number | null;
  capacity: number | null;
  fuelType: string | null;
  status: VehicleStatus;
  lastMaintenanceDate: string | null;
  nextMaintenanceDate: string | null;
  currentAssignmentId: string | null;
  createdAt: string;
  updatedAt: string;
  orgId: string | null;
  ownerUserId: string | null;
}

// ---------- Vehicle trips (yugo-trip) ----------

export type VehicleTripStatus = "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "SKIPPED";

export interface StartVehicleTripRequest {
  vehicleId: string;
  /** The driver starting the run (backend field name is operatorId). */
  operatorId: string;
  conductorId?: string;
  routeId: string;
  assignmentId?: string;
}

export interface EndVehicleTripRequest {
  tripId: string;
  vehicleId?: string;
  operatorId?: string;
  notes?: string;
}

export interface VehicleTripResponse {
  tripId: string;
  vehicleId: string;
  driverId: string;
  conductorId: string | null;
  routeId: string;
  assignmentId: string | null;
  status: VehicleTripStatus;
  actualStart: string | null;
  actualEnd: string | null;
  currentStopId: string | null;
  nextStopId: string | null;
  notes: string | null;
  createdAt: string;
  lastUpdated: string;
}

// ---------- Passenger trips (yugo-trip) ----------

export type TripStatus = "STARTED" | "COMPLETED" | "CANCELLED";
export type TapMethod = "NFC" | "QR";

export interface StartTripRequest {
  routeId: string;
  method: TapMethod;
  lat?: number;
  lon?: number;
  /** Must be a registered tap device id — the vehicle's conductor device. */
  deviceId: string;
  token: string;
  startStopId?: string;
  /** Passenger the conductor is tapping in (survives the gateway; set by the service). */
  passengerUserId?: string;
}

export interface EndTripRequest {
  lat?: number;
  lon?: number;
  method: TapMethod;
  deviceId?: string;
  endStopId?: string;
  passengerUserId?: string;
}

export interface TripResponse {
  tripId: string;
  deviceId: string | null;
  status: TripStatus;
  baseFare: number | null;
  discountedFare: number | null;
  startedAt: string;
  completedAt: string | null;
}

export interface StopDetail {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export interface TripDetailResponse {
  tripId: string;
  userId: string;
  status: TripStatus;
  routeId: string;
  routeCode: string;
  routeName: string;
  fareMode: string;
  vehicleId: string | null;
  baseFare: number | null;
  discountedFare: number | null;
  currency: string;
  startedAt: string;
  completedAt: string | null;
  startStop: StopDetail | null;
  endStop: StopDetail | null;
}

/** GET /api/v1/trips/users/{vehicleId}/active — passengers currently on board. */
export interface TripUserResponse {
  tripId: string;
  user: UserResponse;
  fare: string | null;
  status: TripStatus;
  startTime: string;
  endTime: string | null;
  startStopName: string | null;
  endStopName: string | null;
}

// ---------- Offline batch sync (yugo-trip) ----------

export interface OfflineTripRecord {
  clientTripUuid: string;
  userId: string;
  routeId: string;
  boardStopId: string;
  alightStopId?: string;
  fareNpr: number;
  boardedAt: string;
}

export interface BatchSyncRequest {
  holdId: string;
  userId: string;
  conductorDeviceId: string;
  trips: OfflineTripRecord[];
  /** The signed ticket these trips were sold against; the server verifies it. */
  holdToken?: string;
  orgId?: string | null;
  ownerUserId?: string | null;
}

export interface TripSyncResult {
  clientTripUuid: string;
  serverTripId: string | null;
  status: string;
  fareSettled: number | null;
  owedAmount: number | null;
  message: string | null;
}

export interface BatchSyncResponse {
  settled: number;
  owed: number;
  skipped: number;
  totalFareSettled: number;
  totalOwed: number;
  results: TripSyncResult[];
}

// ---------- Routes & stops (yugo-route) ----------

export interface RouteResponse {
  routeId: string;
  code: string;
  name: string;
  baseFare: number;
  fareMode: "FLAT" | "DISTANCE";
  flatFare: number | null;
  farePerKm: number | null;
  /** GeoJSON LineString. */
  path: string | null;
  isActive: boolean;
  stopCount: number;
}

export interface RouteStop {
  routeId: string;
  routeCode: string;
  stopId: string;
  stopCode: string;
  stopName: string;
  latitude: number;
  longitude: number;
  sequence: number;
  distanceFromStart: number;
}

// ---------- Ledger (yugo-wallet) ----------

export interface PlatformLedgerEntryDto {
  id: string;
  txRef: string;
  accountType: string;
  accountId: string;
  entryType: string;
  amount: number;
  eventType: string;
  tripId: string | null;
  createdAt: string;
}

/**
 * GET /api/v1/ledger/summary. Conductors and drivers resolve to their org's
 * OPERATOR account, so accountType is the account the totals belong to — not
 * necessarily the caller.
 */
export interface LedgerSummary {
  totalCredits: number;
  totalDebits: number;
  net: number;
  balance: number;
  currency: string;
  accountType: string;
}

// ---------- Tap tokens & devices (yugo-token) ----------

/**
 * POST /api/token/qr/validate — the live endpoint returns {status, userId},
 * not the TripTokenResponse its swagger annotation claims.
 */
export interface QrValidateResponse {
  status: string;
  userId: string;
}

/** GET /api/devices/{vehicleId} — the tap device mounted in a vehicle. */
export interface DeviceRegisterResponse {
  deviceId: string;
  publicKey: string;
  curveType: string;
  statusMessage: string | null;
  active: boolean;
}

// ---------- Tracking (yugo-tracking) ----------

export interface BusPosition {
  busId: string;
  lat: number;
  lon: number;
  observedAt: string;
}
