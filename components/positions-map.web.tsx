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
      {positions.length > 0 ? (
        positions.map((bus) => (
          <Text key={bus.busId} style={[styles.subtitle, { color: colors.muted }]}>
            {bus.busId} — seen {new Date(bus.observedAt).toLocaleTimeString()}
          </Text>
        ))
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
