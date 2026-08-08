import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useCurrentAssignment } from "@/hooks/queries/use-assignment";
import { useActivePassengers } from "@/hooks/queries/use-passengers";
import { useActiveRun, useRunHistory } from "@/hooks/queries/use-vehicle-trip";
import { useOfflineSync } from "@/hooks/use-offline-sync";
import { MaterialIcons } from "@expo/vector-icons";
import { ErrorState } from "@/components/ui/error-state";

function formatTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function TripsScreen() {
  const colors = useColors();
  const router = useRouter();
  const assignmentQuery = useCurrentAssignment();
  const assignment = assignmentQuery.assignment;
  const { activeRun, runHistory, refetch: refetchActiveRun } = useActiveRun();
  const runsQuery = useRunHistory();
  // Server history is authoritative and survives reinstall; fall back to
  // device-local runs when offline or before the first fetch.
  const runs = runsQuery.data?.content?.length ? runsQuery.data.content : runHistory;
  const passengersQuery = useActivePassengers(assignment?.vehicle.vehicleId, {
    poll: Boolean(activeRun),
  });
  const { taps, syncing, online, syncNow } = useOfflineSync();
  const { width } = useWindowDimensions();
  const [refreshing, setRefreshing] = useState(false);

  const isSmallScreen = width < 480;
  const horizontalPadding = isSmallScreen ? 16 : 24;

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      assignmentQuery.refetch(),
      refetchActiveRun(),
      passengersQuery.refetch(),
      runsQuery.refetch(),
    ]);
    setRefreshing(false);
  };

  const styles = StyleSheet.create({
    header: {
      marginTop: 16,
      marginBottom: isSmallScreen ? 16 : 24,
      paddingHorizontal: horizontalPadding,
    },
    title: {
      fontSize: isSmallScreen ? 20 : 24,
      fontWeight: "700",
      color: colors.foreground,
    },
    subtitle: {
      fontSize: isSmallScreen ? 11 : 12,
      color: colors.muted,
      marginTop: 4,
    },
    sectionTitle: {
      fontSize: isSmallScreen ? 14 : 16,
      fontWeight: "700",
      color: colors.foreground,
      marginBottom: 12,
      marginTop: 8,
      paddingHorizontal: horizontalPadding,
    },
    listContainer: {
      gap: 8,
      marginBottom: isSmallScreen ? 16 : 24,
      paddingHorizontal: horizontalPadding,
    },
    rowCard: {
      backgroundColor: colors.surface,
      borderRadius: isSmallScreen ? 10 : 12,
      padding: isSmallScreen ? 10 : 12,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
    },
    rowIcon: {
      width: isSmallScreen ? 36 : 40,
      height: isSmallScreen ? 36 : 40,
      borderRadius: 8,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
      marginRight: 12,
    },
    rowInfo: {
      flex: 1,
    },
    rowTitle: {
      fontSize: isSmallScreen ? 12 : 13,
      fontWeight: "600",
      color: colors.foreground,
      marginBottom: 2,
    },
    rowMeta: {
      fontSize: isSmallScreen ? 10 : 11,
      color: colors.muted,
    },
    rowTrailing: {
      fontSize: isSmallScreen ? 11 : 12,
      fontWeight: "700",
    },
    syncButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      minHeight: 48,
      borderRadius: 12,
      backgroundColor: colors.primary,
      marginHorizontal: horizontalPadding,
      marginBottom: isSmallScreen ? 16 : 24,
      opacity: online ? 1 : 0.5,
    },
    syncButtonText: {
      color: colors.background,
      fontSize: isSmallScreen ? 14 : 15,
      fontWeight: "700",
    },
    emptyState: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 24,
      paddingHorizontal: horizontalPadding,
    },
    emptyTitle: {
      fontSize: isSmallScreen ? 14 : 16,
      fontWeight: "600",
      color: colors.foreground,
      marginTop: 12,
      marginBottom: 4,
    },
    emptyHint: {
      fontSize: isSmallScreen ? 12 : 13,
      color: colors.muted,
      textAlign: "center",
    },
  });

  return (
    <ScreenContainer containerClassName="bg-background">
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            progressBackgroundColor={colors.surface}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Trips</Text>
          <Text style={styles.subtitle}>
            {assignment
              ? `${assignment.vehicle.registrationNumber} · ${assignment.route.code}`
              : "No vehicle assigned"}
          </Text>
        </View>

        {/* On-board passengers */}
        <Text style={styles.sectionTitle}>On board now</Text>
        <View style={styles.listContainer}>
          {assignmentQuery.isError || passengersQuery.isError ? (
            <ErrorState
              message="We could not load who is on board. Check your connection and try again."
              onRetry={() => {
                void assignmentQuery.refetch();
                void passengersQuery.refetch();
              }}
            />
          ) : !assignment ? (
            <View style={styles.emptyState}>
              <MaterialIcons name="directions-bus" size={40} color={colors.muted} />
              <Text style={styles.emptyTitle}>No vehicle assigned</Text>
              <Text style={styles.emptyHint}>Passengers appear here once you have a vehicle.</Text>
            </View>
          ) : passengersQuery.isLoading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : passengersQuery.passengers.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialIcons name="airline-seat-recline-normal" size={40} color={colors.muted} />
              <Text style={styles.emptyTitle}>No passengers on board</Text>
              <Text style={styles.emptyHint}>Tap-ins you scan will show up here.</Text>
            </View>
          ) : (
            passengersQuery.passengers.map((entry) => (
              <Pressable
                key={entry.tripId}
                style={styles.rowCard}
                onPress={() => router.push(`/trip/${entry.tripId}`)}
              >
                <View style={styles.rowIcon}>
                  <MaterialIcons
                    name="person"
                    size={isSmallScreen ? 18 : 20}
                    color={colors.background}
                  />
                </View>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowTitle} numberOfLines={1} ellipsizeMode="tail">
                    {entry.user?.fullName ?? "Passenger"}
                  </Text>
                  <Text style={styles.rowMeta}>
                    Boarded {formatTime(entry.startTime)}
                    {entry.startStopName ? ` at ${entry.startStopName}` : ""}
                  </Text>
                </View>
                <Text style={[styles.rowTrailing, { color: colors.success }]}>ACTIVE</Text>
              </Pressable>
            ))
          )}
        </View>

        {/* Offline queue */}
        <Text style={styles.sectionTitle}>Offline queue</Text>
        <View style={styles.listContainer}>
          {taps.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialIcons name="cloud-done" size={40} color={colors.muted} />
              <Text style={styles.emptyTitle}>Nothing waiting to sync</Text>
              <Text style={styles.emptyHint}>
                Taps scanned without signal are stored here until you&apos;re back online.
              </Text>
            </View>
          ) : (
            taps.map((tap) => (
              <View key={tap.clientTripUuid} style={styles.rowCard}>
                <View style={[styles.rowIcon, { backgroundColor: colors.warning }]}>
                  <MaterialIcons
                    name="cloud-off"
                    size={isSmallScreen ? 18 : 20}
                    color={colors.background}
                  />
                </View>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowTitle}>Offline tap</Text>
                  <Text style={styles.rowMeta}>
                    Boarded {formatTime(tap.boardedAt)} · {formatDate(tap.boardedAt)}
                    {tap.alightStopId ? " · drop-off recorded" : " · still riding"}
                  </Text>
                </View>
                <Text style={[styles.rowTrailing, { color: colors.foreground }]}>
                  NPR {Number(tap.fareNpr).toFixed(2)}
                </Text>
              </View>
            ))
          )}
        </View>
        {taps.length > 0 && (
          <Pressable
            style={styles.syncButton}
            onPress={() => void syncNow()}
            disabled={syncing || !online}
            accessibilityRole="button"
            accessibilityLabel="Sync offline taps"
          >
            {syncing ? (
              <ActivityIndicator color={colors.background} size="small" />
            ) : (
              <MaterialIcons name="cloud-upload" size={20} color={colors.background} />
            )}
            <Text style={styles.syncButtonText}>
              {syncing ? "Syncing…" : online ? "Sync now" : "Waiting for connection"}
            </Text>
          </Pressable>
        )}

        {/* Run history (server, with offline fallback) */}
        <Text style={styles.sectionTitle}>Recent runs</Text>
        <View style={styles.listContainer}>
          {runsQuery.isError && runs.length === 0 ? (
            <ErrorState
              message="We could not load your run history. Check your connection and try again."
              onRetry={() => void runsQuery.refetch()}
            />
          ) : runs.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialIcons name="route" size={40} color={colors.muted} />
              <Text style={styles.emptyTitle}>No runs yet</Text>
              <Text style={styles.emptyHint}>
                Runs you complete on this device will appear here.
              </Text>
            </View>
          ) : (
            runs.map((run) => (
              <View key={run.tripId} style={styles.rowCard}>
                <View style={[styles.rowIcon, { backgroundColor: colors.muted }]}>
                  <MaterialIcons
                    name="route"
                    size={isSmallScreen ? 18 : 20}
                    color={colors.background}
                  />
                </View>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowTitle}>{formatDate(run.actualStart)} run</Text>
                  <Text style={styles.rowMeta}>
                    {formatTime(run.actualStart)} – {formatTime(run.actualEnd)}
                  </Text>
                </View>
                <Text style={[styles.rowTrailing, { color: colors.muted }]}>{run.status}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
