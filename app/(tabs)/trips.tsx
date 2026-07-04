import { MaterialIcons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Card } from "@/components/ui/card";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useCurrentAssignment } from "@/hooks/queries/use-assignment";
import { useActivePassengers } from "@/hooks/queries/use-passengers";
import { useActiveRun } from "@/hooks/queries/use-vehicle-trip";
import { useOfflineSync } from "@/hooks/use-offline-sync";

function formatTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function TripsScreen() {
  const colors = useColors();
  const { assignment } = useCurrentAssignment();
  const { activeRun, runHistory } = useActiveRun();
  const passengersQuery = useActivePassengers(assignment?.vehicle.vehicleId, {
    poll: Boolean(activeRun),
  });
  const { taps, syncing, online, syncNow } = useOfflineSync();

  const styles = StyleSheet.create({
    content: { padding: 16, gap: 12, paddingBottom: 32 },
    title: { fontSize: 22, fontWeight: "700", color: colors.foreground },
    sectionTitle: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.foreground,
      marginTop: 8,
    },
    row: { flexDirection: "row", alignItems: "center", gap: 12 },
    rowBody: { flex: 1 },
    rowTitle: { fontSize: 15, fontWeight: "600", color: colors.foreground },
    rowMeta: { fontSize: 12, color: colors.muted, marginTop: 2 },
    badge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
    },
    badgeText: { fontSize: 11, fontWeight: "700" },
    emptyText: { fontSize: 13, color: colors.muted, textAlign: "center", paddingVertical: 12 },
    syncButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      minHeight: 44,
      borderRadius: 12,
      backgroundColor: colors.primary,
      opacity: online ? 1 : 0.5,
    },
    syncButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  });

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={passengersQuery.isRefetching}
            onRefresh={() => void passengersQuery.refetch()}
            tintColor={colors.primary}
          />
        }
      >
        <Text style={styles.title}>Trips</Text>

        {/* On-board passengers */}
        <Text style={styles.sectionTitle}>
          On board now{assignment ? ` — ${assignment.vehicle.registrationNumber}` : ""}
        </Text>
        {!assignment ? (
          <Card>
            <Text style={styles.emptyText}>No vehicle assigned.</Text>
          </Card>
        ) : passengersQuery.isLoading ? (
          <Card>
            <ActivityIndicator color={colors.primary} style={{ paddingVertical: 12 }} />
          </Card>
        ) : passengersQuery.passengers.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No passengers on board.</Text>
          </Card>
        ) : (
          passengersQuery.passengers.map((entry) => (
            <Card key={entry.tripId}>
              <View style={styles.row}>
                <MaterialIcons name="person" size={22} color={colors.primary} />
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>{entry.user?.fullName ?? "Passenger"}</Text>
                  <Text style={styles.rowMeta}>
                    Boarded {formatTime(entry.startTime)}
                    {entry.startStopName ? ` at ${entry.startStopName}` : ""}
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: colors.surface }]}>
                  <Text style={[styles.badgeText, { color: colors.success }]}>ACTIVE</Text>
                </View>
              </View>
            </Card>
          ))
        )}

        {/* Offline queue */}
        <Text style={styles.sectionTitle}>Offline queue</Text>
        {taps.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>Nothing waiting to sync.</Text>
          </Card>
        ) : (
          <>
            {taps.map((tap) => (
              <Card key={tap.clientTripUuid}>
                <View style={styles.row}>
                  <MaterialIcons name="cloud-off" size={22} color={colors.warning} />
                  <View style={styles.rowBody}>
                    <Text style={styles.rowTitle}>Rs {tap.fareNpr} tap</Text>
                    <Text style={styles.rowMeta}>
                      Boarded {formatTime(tap.boardedAt)} · {formatDate(tap.boardedAt)}
                      {tap.alightStopId ? " · drop-off recorded" : " · still riding"}
                    </Text>
                  </View>
                </View>
              </Card>
            ))}
            <Pressable
              style={styles.syncButton}
              onPress={() => void syncNow()}
              disabled={syncing || !online}
              accessibilityRole="button"
              accessibilityLabel="Sync offline taps"
            >
              {syncing ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <MaterialIcons name="cloud-upload" size={20} color="#FFFFFF" />
              )}
              <Text style={styles.syncButtonText}>
                {syncing ? "Syncing…" : online ? "Sync now" : "Waiting for connection"}
              </Text>
            </Pressable>
          </>
        )}

        {/* Run history (local) */}
        <Text style={styles.sectionTitle}>Recent runs</Text>
        {runHistory.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>
              Runs you complete on this device will appear here.
            </Text>
          </Card>
        ) : (
          runHistory.map((run) => (
            <Card key={run.tripId}>
              <View style={styles.row}>
                <MaterialIcons name="route" size={22} color={colors.muted} />
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>{formatDate(run.actualStart)} run</Text>
                  <Text style={styles.rowMeta}>
                    {formatTime(run.actualStart)} – {formatTime(run.actualEnd)}
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: colors.surface }]}>
                  <Text style={[styles.badgeText, { color: colors.muted }]}>{run.status}</Text>
                </View>
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
