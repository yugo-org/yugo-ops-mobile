import type { RouteStop } from "@/lib/api/types";
import type { Coords } from "@/lib/location";

/** Haversine distance in meters. */
export function distanceMeters(a: Coords, b: Coords): number {
  const R = 6_371_000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** The route stop closest to the given position, or null without a fix. */
export function nearestStop(stops: RouteStop[], coords: Coords | null): RouteStop | null {
  if (!coords || stops.length === 0) return null;
  let best: RouteStop | null = null;
  let bestDistance = Infinity;
  for (const stop of stops) {
    const d = distanceMeters(coords, { lat: stop.latitude, lon: stop.longitude });
    if (d < bestDistance) {
      bestDistance = d;
      best = stop;
    }
  }
  return best;
}
