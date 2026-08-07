import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { Card } from "@/components/ui/card";
import { useColors } from "@/hooks/use-colors";
import { useTripDetail } from "@/hooks/queries/use-passengers";
import { MaterialIcons } from "@expo/vector-icons";
import type { TripStatus } from "@/lib/api/types";

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusColor(status: TripStatus | undefined, colors: ReturnType<typeof useColors>): string {
  switch (status) {
    case "COMPLETED":
      return colors.success;
    case "STARTED":
      return colors.warning;
    case "CANCELLED":
      return colors.error;
    default:
      return colors.muted;
  }
}

export default function TripDetailScreen() {
  const colors = useColors();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: trip, isLoading, isError, refetch } = useTripDetail(id);

  const styles = StyleSheet.create({
    header: { flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 16, paddingHorizontal: 16 },
    back: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface, justifyContent: "center", alignItems: "center" },
    title: { fontSize: 18, fontWeight: "700", color: colors.foreground },
    body: { paddingHorizontal: 16 },
    card: { marginBottom: 16 },
    statusRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
    statusDot: { width: 10, height: 10, borderRadius: 5 },
    statusText: { fontSize: 13, fontWeight: "700" },
    route: { fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 2 },
    routeSub: { fontSize: 13, color: colors.muted, marginBottom: 4 },
    legRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8 },
    legDot: { width: 10, height: 10, borderRadius: 5 },
    legLine: { width: 2, height: 20, backgroundColor: colors.border, marginLeft: 4 },
    legLabel: { fontSize: 11, color: colors.muted, textTransform: "uppercase" },
    legStop: { fontSize: 15, color: colors.foreground, fontWeight: "600" },
    legTime: { fontSize: 12, color: colors.muted },
    fareRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6 },
    fareLabel: { fontSize: 14, color: colors.muted },
    fareValue: { fontSize: 14, color: colors.foreground, fontWeight: "600" },
    fareTotal: { fontSize: 18, color: colors.foreground, fontWeight: "700" },
    centered: { alignItems: "center", justifyContent: "center", paddingVertical: 64 },
    muted: { fontSize: 14, color: colors.muted, marginTop: 12 },
    retry: { marginTop: 12, fontSize: 14, color: colors.primary, fontWeight: "600" },
  });

  return (
    <ScreenContainer containerClassName="bg-background">
      <View style={styles.header}>
        <Pressable style={styles.back} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back">
          <MaterialIcons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={styles.title}>Trip detail</Text>
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : isError || !trip ? (
        <View style={styles.centered}>
          <MaterialIcons name="error-outline" size={40} color={colors.muted} />
          <Text style={styles.muted}>Could not load this trip.</Text>
          <Pressable onPress={() => refetch()}>
            <Text style={styles.retry}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
          <Card style={styles.card} padding="lg">
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: statusColor(trip.status, colors) }]} />
              <Text style={[styles.statusText, { color: statusColor(trip.status, colors) }]}>{trip.status}</Text>
            </View>
            <Text style={styles.route}>
              {trip.routeCode} · {trip.routeName}
            </Text>
            <Text style={styles.routeSub}>Fare mode: {trip.fareMode}</Text>
          </Card>

          <Card style={styles.card} padding="lg">
            <View style={styles.legRow}>
              <View style={[styles.legDot, { backgroundColor: colors.primary }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.legLabel}>From</Text>
                <Text style={styles.legStop}>{trip.startStop?.name ?? "Unknown"}</Text>
                <Text style={styles.legTime}>{formatDateTime(trip.startedAt)}</Text>
              </View>
            </View>
            <View style={styles.legLine} />
            <View style={styles.legRow}>
              <View style={[styles.legDot, { backgroundColor: colors.success }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.legLabel}>To</Text>
                <Text style={styles.legStop}>{trip.endStop?.name ?? (trip.status === "STARTED" ? "In progress" : "Unknown")}</Text>
                <Text style={styles.legTime}>{formatDateTime(trip.completedAt)}</Text>
              </View>
            </View>
          </Card>

          <Card style={styles.card} padding="lg">
            {trip.baseFare != null && (
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Base fare</Text>
                <Text style={styles.fareValue}>
                  {trip.currency} {trip.baseFare.toFixed(2)}
                </Text>
              </View>
            )}
            <View style={styles.fareRow}>
              <Text style={styles.fareLabel}>Fare charged</Text>
              <Text style={styles.fareTotal}>
                {trip.currency} {(trip.discountedFare ?? trip.baseFare ?? 0).toFixed(2)}
              </Text>
            </View>
          </Card>
        </ScrollView>
      )}
    </ScreenContainer>
  );
}
