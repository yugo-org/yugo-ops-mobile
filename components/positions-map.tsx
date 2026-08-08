import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import { useColors } from "@/hooks/use-colors";
import type { BusPosition, RouteStop } from "@/lib/api/types";

interface PositionsMapProps {
  stops: RouteStop[];
  positions: BusPosition[];
  /** The operator's own tracker id — its marker is highlighted and labelled "Your bus". */
  ownBusId?: string;
  height?: number;
}

/** Live buses on the operator's route, with the stop sequence drawn as a line. */
export function PositionsMap({ stops, positions, ownBusId, height = 260 }: PositionsMapProps) {
  const colors = useColors();

  // The route feed returns the whole trail (many points per bus); render one
  // marker per bus — its latest fix — so keys stay unique.
  const latestPerBus = useMemo(() => {
    const map = new Map<string, BusPosition>();
    for (const p of positions) {
      const cur = map.get(p.busId);
      if (!cur || new Date(p.observedAt) > new Date(cur.observedAt)) map.set(p.busId, p);
    }
    return [...map.values()];
  }, [positions]);

  const region = useMemo(() => {
    const points = stops.length
      ? stops.map((s) => ({ lat: s.latitude, lon: s.longitude }))
      : positions.map((p) => ({ lat: p.lat, lon: p.lon }));
    if (points.length === 0) {
      // Kathmandu fallback.
      return { latitude: 27.7, longitude: 85.32, latitudeDelta: 0.12, longitudeDelta: 0.12 };
    }
    const lats = points.map((p) => p.lat);
    const lons = points.map((p) => p.lon);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);
    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLon + maxLon) / 2,
      latitudeDelta: Math.max(0.02, (maxLat - minLat) * 1.4),
      longitudeDelta: Math.max(0.02, (maxLon - minLon) * 1.4),
    };
  }, [stops, positions]);

  return (
    <View style={[styles.container, { height, borderColor: colors.border }]}>
      <MapView style={StyleSheet.absoluteFill} initialRegion={region}>
        {stops.length > 1 && (
          <Polyline
            coordinates={stops.map((s) => ({ latitude: s.latitude, longitude: s.longitude }))}
            strokeColor={colors.primary}
            strokeWidth={3}
          />
        )}
        {/*
          Stops are drawn as small dots, not pins. A pin reads as a vehicle, and a route with
          thirty stops and one bus otherwise looks like a road full of buses.
        */}
        {stops.map((stop) => (
          <Marker
            key={stop.stopId}
            coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
            title={stop.stopName}
            description="Stop"
            anchor={{ x: 0.5, y: 0.5 }}
            tracksViewChanges={false}
          >
            <View style={[styles.stopDot, { borderColor: colors.primary, backgroundColor: colors.background }]} />
          </Marker>
        ))}
        {latestPerBus.map((bus) => {
          const isOwn = ownBusId != null && bus.busId === ownBusId;
          return (
            <Marker
              key={bus.busId}
              coordinate={{ latitude: bus.lat, longitude: bus.lon }}
              title={isOwn ? "Your bus" : bus.busId}
              description={`Seen ${new Date(bus.observedAt).toLocaleTimeString()}`}
              pinColor={isOwn ? colors.success : colors.primary}
              zIndex={isOwn ? 3 : 2}
            />
          );
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  stopDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
  },
});
