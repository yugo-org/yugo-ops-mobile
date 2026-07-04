# Yugo Operator App

React Native (Expo) app for Yugo bus operators — drivers and conductors — in Kathmandu. Talks to the Yugo Spring microservices through the API gateway (`https://api.yugoo.online`). Companion to [yugo-passenger-app](../yugo-passenger-app); both apps share the same architecture and conventions.

## Getting started

```bash
pnpm install
cp .env.example .env   # adjust EXPO_PUBLIC_API_BASE_URL if needed
pnpm dev               # expo start
```

Set `EXPO_PUBLIC_USE_MOCKS=true` in `.env` to run the app against local mock data with no backend.

## What operators do here

1. **See their assignment** — vehicle + route + shift window (`/operator-assignments/{id}/current`).
2. **Start / end a run** — vehicle trip lifecycle (`/vehicle-trips/start`, `/vehicle-trips/end`).
3. **Scan passengers** — camera reads the passenger QR; tap-in validates it and starts their trip, tap-out ends it and settles the fare.
4. **Work offline** — without signal, scans of *offline travel passes* (wallet-hold tokens) are queued on-device and uploaded via `POST /api/v1/trips/batch` when connectivity returns.
5. **Track earnings** — platform ledger entries and summary (operator auto-filtered).
6. **See buses on their route** — live GPS positions on a map (native only).

## Structure

```
app/                    # expo-router routes (screens stay thin — data comes from hooks)
  (tabs)/               # duty (home), scan, trips, earnings, profile
  login.tsx, forgot-password.tsx
components/             # shared presentational components (+ ui/ primitives)
  positions-map.tsx     # react-native-maps (native) / .web.tsx fallback (no maps on web)
config/env.ts           # all EXPO_PUBLIC_* env access — nothing else reads process.env
hooks/
  queries/              # React Query hooks per domain (assignment, vehicle-trip, ledger, …)
  use-scan.ts           # the scan workflow (online validate vs offline queue)
  use-offline-sync.ts   # loads the tap queue + auto-syncs when connectivity returns
lib/
  api/
    client.ts           # axios instance: bearer auth, 401→refresh→retry, error normalization
    types.ts            # DTOs mirroring backend JSON exactly (verified against live swagger)
    mocks.ts            # mock data (EXPO_PUBLIC_USE_MOCKS=true)
    services/           # one typed module per backend service
  auth/auth-provider.tsx# session restore + route guarding
  offline/              # hold-token decoding + persistent tap queue
  stores/               # zustand: auth session, duty (active run) state
  storage/              # SecureStore (native) / AsyncStorage (web) wrapper
  query-client.ts       # React Query defaults + centralized query keys
```

## Conventions (same as the passenger app)

- **Screens never call axios directly.** Screen → hook (`hooks/queries`) → service (`lib/api/services`) → `apiClient`.
- **DTO types in `lib/api/types.ts` mirror the backend field-for-field.** UI-friendly shapes are derived in hooks/components.
- **Auth**: JWT access token in SecureStore; refresh token sent explicitly as the `session-id` cookie (RN doesn't persist the backend's HttpOnly cookie). 401s trigger a single shared refresh, then retry; unrecoverable 401 logs out via `AuthProvider`.
- Query keys live in `lib/query-client.ts` — never inline string arrays.

## The scan flow

```
camera QR ──► online? ──yes──► POST /api/token/qr/validate {token} → userId
   │                              ├─ tap-in : POST /trips/start {routeId, method, lat, lon, deviceId, token, startStopId}
   │                              └─ tap-out: GET /trips/users/{vehicleId}/active → tripId
   │                                          POST /trips/{tripId}/end
   └─────── offline? ─► decode hold token (uid/hid/amt) → queue locally
                        └─ on reconnect: POST /trips/batch (one batch per hold)
```

- `deviceId` must be the vehicle's **registered tap device** (`GET /api/devices/{vehicleId}`) — the backend rejects taps from unknown devices.
- Board/alight stops are resolved to the nearest route stop from GPS (`expo-location`); the backend falls back to the first stop when omitted.

## Backend endpoints used

| Domain | Endpoints |
|---|---|
| Auth | `POST /api/v1/auth/{login,refresh,logout}`, `GET /api/v1/auth/me`, password reset |
| Assignment | `GET /api/v1/operator-assignments/{operatorId}/current` |
| Vehicle trips | `POST /api/v1/vehicle-trips/{start,end}` |
| Passenger trips | `POST /api/v1/trips/start`, `POST /api/v1/trips/{id}/end`, `GET /api/v1/trips/users/{vehicleId}/active`, `POST /api/v1/trips/batch` |
| Tokens | `POST /api/token/qr/validate`, `GET /api/devices/{vehicleId}` |
| Ledger | `GET /api/v1/ledger/entries`, `GET /api/v1/ledger/summary` |
| Routes | `GET /api/v1/routes/{id}/stops` |
| Tracking | `GET /api/v1/tracking/buses/{routeId}/positions` |

### Known backend caveats (verified against live swagger + service sources)

- `POST /api/token/qr/validate` actually returns `{status, userId}`, **not** the `TripTokenResponse` its swagger annotation claims.
- The gateway's `AuthFilter` overwrites `X-User-Id` with the *caller's* JWT subject. `trips/start` and `trips/{id}/end` identify the passenger by that header, so conductor-initiated taps currently reach yugo-trip with the operator's id. The app sends the passenger's id explicitly and will work as intended once the gateway lets OPERATOR calls pass an explicit passenger id (or the trip service resolves the user from the tap token).
- `GET /api/v1/vehicle-trips` is gated to ADMIN/ORG roles at the gateway, so the app keeps the active run and run history on-device (`lib/stores/duty-store.ts`).

## Scripts

| Command | What |
|---|---|
| `pnpm dev` | Start Expo dev server |
| `pnpm check` | TypeScript typecheck |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest |
| `pnpm qr` | Generate a test passenger QR token |
