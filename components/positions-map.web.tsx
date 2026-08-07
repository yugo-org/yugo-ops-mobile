import { StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";
import type { BusPosition, RouteStop } from "@/lib/api/types";

interface PositionsMapProps {
  stops: RouteStop[];
  positions: BusPosition[];
  height?: number;
}

/**
 * Web fallback — react-native-maps has no web implementation.
 * Lists live buses instead; the interactive map is native-only.
 */
export function PositionsMap({ positions, height = 260 }: PositionsMapProps) {
  const colors = useColors();

  // The route feed returns the whole trail (many points per bus); show one row
  // per bus — its latest fix — not every point.
  const latest = new Map<string, BusPosition>();
  for (const p of positions) {
    const cur = latest.get(p.busId);
    if (!cur || new Date(p.observedAt) > new Date(cur.observedAt)) latest.set(p.busId, p);
  }
  const buses = [...latest.values()];

  return (
    <View
      style={[
        styles.container,
        { height, borderColor: colors.border, backgroundColor: colors.surface },
      ]}
    >
      <MaterialIcons name="map" size={40} color={colors.muted} />
      <Text style={[styles.title, { color: colors.foreground }]}>
        Map available in the mobile app
      </Text>
      {buses.length > 0 ? (
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          {buses.length} bus{buses.length > 1 ? "es" : ""} live:{" "}
          {buses
            .map((b) => `${b.busId} (${new Date(b.observedAt).toLocaleTimeString()})`)
            .join(", ")}
        </Text>
      ) : (
        <Text style={[styles.subtitle, { color: colors.muted }]}>No buses reporting yet</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    overflow: "hidden",
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 12,
    textAlign: "center",
  },
});
