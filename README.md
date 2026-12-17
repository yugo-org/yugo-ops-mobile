# yugo-ops-mobile

The operator app for Yugo: drivers and conductors run their route and collect fares.

![Expo](https://img.shields.io/badge/Expo-54-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![NativeWind](https://img.shields.io/badge/NativeWind-4-06B6D4?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

[Yugo overview](https://github.com/yugo-org) · [Architecture](https://github.com/yugo-org#architecture) · [Run the platform](https://github.com/yugo-org/yugo-infra)

## What it does

A React Native (Expo) app for bus operators on Yugo, a public transit fare and tracking platform for Kathmandu. It reads fare tokens shown by [yugo-passenger-app](https://github.com/yugo-org/yugo-passenger-app) and sends taps to the [API gateway](https://github.com/yugo-org/yugo-gateway).

```mermaid
flowchart LR
  P[Passenger app] -->|QR or NFC token| O[Operator app]
  O -->|online: POST /trips/tap| G[API gateway]
  O -->|offline| Q[(On-device queue)]
  Q -->|reconnect: POST /trips/batch| G
  G --> S[auth, trip, route,<br/>token, wallet, tracking]
```

## Features

- View the current vehicle and route assignment
- Start and end a run
- Tap passengers in and out by camera QR scan, or NFC on Android
- Queue offline travel passes without signal and sync them later
- Ledger entries and earnings summary
- Live positions of buses on the route (native only)
- Mock mode that runs without a backend

## Tech stack

Expo Router, React Query, Zustand, axios, NativeWind, `expo-camera`, `react-native-nfc-manager`, `react-native-maps`, Vitest.

## Getting started

Prerequisites: Node.js, pnpm 9. NFC reading needs an Android development build (`pnpm android`); in Expo Go the camera scanner is used.

```bash
pnpm install
cp .env.example .env
pnpm dev
```

| Variable | Description |
|---|---|
| `EXPO_PUBLIC_API_BASE_URL` | `<gateway-base-url>`, no trailing slash |
| `EXPO_PUBLIC_USE_MOCKS` | `true` to use local mock data |
| `EXPO_PUBLIC_API_TIMEOUT_MS` | Request timeout (default `30000`) |

| Command | Does |
|---|---|
| `pnpm dev` | Expo dev server (Expo Go, tunnel) |
| `pnpm android` / `pnpm ios` | Native build and run |
| `pnpm test` | Vitest (hold token, tap queue, NFC reader) |
| `pnpm check` | Type check |
| `pnpm lint` | ESLint |
| `pnpm qr <url>` | Save an Expo dev-server URL as a QR image |

The vehicle must have a registered tap device; the backend rejects taps from unknown devices.

## API usage

| Area | Endpoints |
|---|---|
| Auth | `/api/v1/auth/*` |
| Assignment | `GET /api/v1/operator-assignments/{operatorId}/current` |
| Vehicle trips | `/api/v1/vehicle-trips` (`start`, `end`, `active`) |
| Passenger trips | `/api/v1/trips` (`tap`, `batch`, `users/{vehicleId}/active`) |
| Devices | `GET /api/devices/{vehicleId}` |
| Ledger | `/api/v1/ledger/entries`, `/api/v1/ledger/summary` |
| Routes and tracking | `/api/v1/routes/{id}/stops`, `/api/v1/tracking/*` |

## Project layout

```
app/           expo-router screens (duty, scan, trips, earnings, profile)
config/env.ts  environment variables
hooks/         query hooks, scan workflow, offline sync
lib/api/       axios client, DTO types, one service per domain
lib/nfc/       NFC reader
lib/offline/   hold token decoding and tap queue
tests/         unit tests
```

## Part of Yugo

[github.com/yugo-org](https://github.com/yugo-org)

## License

[MIT](LICENSE)
