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
import { showAlert } from "@/lib/alert";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { PositionsMap } from "@/components/positions-map";
import { useColors } from "@/hooks/use-colors";
import { useAuthStore } from "@/lib/stores/auth-store";
import {
  useCurrentAssignment,
  useRouteStops,
  useVehicleDevice,
} from "@/hooks/queries/use-assignment";
import { useActiveRun, useEndRun, useStartRun } from "@/hooks/queries/use-vehicle-trip";
import { useRouteBusPositions, useVehiclePosition } from "@/hooks/queries/use-tracking";
import { useActivePassengers } from "@/hooks/queries/use-passengers";
import { useOfflineSync } from "@/hooks/use-offline-sync";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ErrorState } from "@/components/ui/error-state";

function formatTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/** A shift window; includes the date on each end when the shift spans more than a day. */
function formatShift(start: string | null | undefined, end: string | null | undefined): string {
  if (!start) return "—";
  const s = new Date(start);
  if (!end) return formatTime(start);
  const e = new Date(end);
  const sameDay = s.toDateString() === e.toDateString();
  const dt = (d: Date) =>
    sameDay
      ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : d.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  return `${dt(s)} – ${dt(e)}`;
}

/** GPS tracking status of the operator's own bus, from its last reported position. */
function gpsStatus(
  observedAt: string | null | undefined,
): { label: string; tone: "live" | "stale" | "off" } {
  if (!observedAt) return { label: "No GPS signal from your bus", tone: "off" };
  const ageMs = Date.now() - new Date(observedAt).getTime();
  const ageS = Math.round(ageMs / 1000);
  if (ageS < 45) return { label: "GPS live", tone: "live" };
  if (ageS < 300) {
    const ago = ageS < 60 ? `${ageS}s` : `${Math.round(ageS / 60)}m`;
    return { label: `GPS last seen ${ago} ago`, tone: "stale" };
  }
  return { label: "GPS offline — device not reporting", tone: "off" };
}

export default function DutyScreen() {
  const colors = useColors();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { assignment, isLoading, isError, refetch } = useCurrentAssignment();
  const { device } = useVehicleDevice(assignment?.vehicle.vehicleId);
  const stopsQuery = useRouteStops(assignment?.route.routeId);
  const { activeRun } = useActiveRun();
  const startRun = useStartRun();
  const endRun = useEndRun();
  const { online, taps, syncing } = useOfflineSync();
  const positionsQuery = useRouteBusPositions(assignment?.route.routeId, {
    poll: Boolean(activeRun),
  });
  // The tracker's id is its own thing (e.g. "BUS-001"); resolve it from the vehicle so the
  // GPS banner and the "your bus" marker refer to the same device.
  const ownVehicleId = assignment?.vehicle.vehicleId;
  const ownPositionQuery = useVehiclePosition(ownVehicleId, { poll: Boolean(activeRun) });
  const ownBusId = ownPositionQuery.data?.busId;
  const gps = gpsStatus(ownPositionQuery.data?.observedAt);
  const { passengers } = useActivePassengers(ownVehicleId, { poll: Boolean(activeRun) });

  // The feed carries the whole trail, so count distinct buses rather than points.
  const busCount = new Set((positionsQuery.data ?? []).map((p) => p.busId)).size;
  const { width } = useWindowDimensions();
  const [refreshing, setRefreshing] = useState(false);

  const isSmallScreen = width < 480;
  const horizontalPadding = isSmallScreen ? 16 : 24;
  const onDuty = Boolean(activeRun);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetch(), positionsQuery.refetch()]);
    setRefreshing(false);
  };

  const handleStart = () => {
    if (!assignment) return;
    startRun.mutate(assignment, {
      onError: (error) =>
        showAlert("Could not start run", error instanceof Error ? error.message : "Try again."),
    });
  };

  const handleEnd = () => {
    if (!activeRun) return;
    showAlert("End run?", "Passengers still on board should tap out first.", [
      { text: "Keep driving", style: "cancel" },
      {
        text: "End run",
        style: "destructive",
        onPress: () =>
          endRun.mutate(
            { tripId: activeRun.tripId, vehicleId: activeRun.vehicleId },
            {
              onError: (error) =>
                showAlert(
                  "Could not end run",
                  error instanceof Error ? error.message : "Try again.",
                ),
            },
          ),
      },
    ]);
  };

  const styles = StyleSheet.create({
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: isSmallScreen ? 16 : 24,
      marginTop: 16,
      paddingHorizontal: horizontalPadding,
    },
    greeting: {
      fontSize: isSmallScreen ? 20 : 24,
      fontWeight: "700",
      color: colors.foreground,
    },
    subGreeting: {
      fontSize: isSmallScreen ? 11 : 12,
      color: colors.muted,
      marginTop: 4,
    },
    headerRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    onlineDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    gpsRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 8,
    },
    gpsDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    gpsText: {
      color: colors.background,
      fontSize: 12,
      fontWeight: "600",
    },
    assignmentCard: {
      borderRadius: isSmallScreen ? 14 : 16,
      padding: isSmallScreen ? 16 : 20,
      marginBottom: isSmallScreen ? 16 : 24,
      marginHorizontal: horizontalPadding,
      overflow: "hidden",
    },
    assignmentLabel: {
      fontSize: isSmallScreen ? 11 : 12,
      fontWeight: "600",
      color: colors.background,
      opacity: 0.8,
      marginBottom: 8,
    },
    assignmentRoute: {
      fontSize: isSmallScreen ? 24 : 30,
      fontWeight: "700",
      color: colors.background,
      marginBottom: 4,
    },
    assignmentMetaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 6,
    },
    assignmentMeta: {
      fontSize: isSmallScreen ? 12 : 13,
      color: colors.background,
      opacity: 0.9,
      flexShrink: 1,
    },
    runButtonRow: {
      flexDirection: isSmallScreen ? "column" : "row",
      gap: isSmallScreen ? 8 : 12,
      marginTop: 16,
    },
    runButton: {
      backgroundColor: colors.background,
      paddingVertical: isSmallScreen ? 10 : 12,
      paddingHorizontal: isSmallScreen ? 12 : 16,
      borderRadius: 10,
      flex: 1,
      minHeight: 48,
      flexDirection: "row",
      gap: 8,
      alignItems: "center",
      justifyContent: "center",
    },
    runButtonText: {
      fontWeight: "700",
      fontSize: isSmallScreen ? 14 : 15,
    },
    dutyBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      alignSelf: "flex-start",
      backgroundColor: "rgba(255,255,255,0.2)",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      marginBottom: 8,
    },
    dutyBadgeText: {
      fontSize: 11,
      fontWeight: "700",
      color: colors.background,
      letterSpacing: 0.5,
    },
    quickActionsGrid: {
      flexDirection: "row",
      gap: isSmallScreen ? 8 : 12,
      marginBottom: isSmallScreen ? 16 : 24,
      marginHorizontal: horizontalPadding,
      flexWrap: "wrap",
    },
    quickActionButton: {
      flex: isSmallScreen ? 0.47 : 0.48,
      backgroundColor: colors.surface,
      borderRadius: isSmallScreen ? 10 : 12,
      padding: isSmallScreen ? 12 : 16,
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    quickActionLabel: {
      fontSize: isSmallScreen ? 10 : 11,
      fontWeight: "600",
      color: colors.foreground,
      marginTop: isSmallScreen ? 6 : 8,
      textAlign: "center",
    },
    quickActionBadge: {
      position: "absolute",
      top: 8,
      right: 8,
      minWidth: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: colors.warning,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 4,
    },
    quickActionBadgeText: {
      fontSize: 10,
      fontWeight: "800",
      color: "#FFFFFF",
    },
    sectionTitle: {
      fontSize: isSmallScreen ? 14 : 16,
      fontWeight: "700",
      color: colors.foreground,
      marginBottom: 12,
      marginTop: 8,
      paddingHorizontal: horizontalPadding,
    },
    mapContainer: {
      marginHorizontal: horizontalPadding,
      marginBottom: 10,
    },
    mapLegend: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 16,
      marginHorizontal: horizontalPadding,
      marginBottom: 24,
    },
    legendItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    legendPin: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    legendDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      borderWidth: 2,
      backgroundColor: "transparent",
    },
    legendText: {
      fontSize: 12,
      color: colors.muted,
    },
    warnCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginHorizontal: horizontalPadding,
      marginBottom: isSmallScreen ? 16 : 24,
      padding: 12,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.warning,
    },
    warnText: {
      flex: 1,
      fontSize: isSmallScreen ? 12 : 13,
      color: colors.foreground,
    },
    emptyState: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 32,
      paddingHorizontal: horizontalPadding,
    },
    emptyHint: {
      fontSize: isSmallScreen ? 12 : 13,
      color: colors.muted,
      textAlign: "center",
    },
  });

  if (!user) {
    return (
      <ScreenContainer>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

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
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Namaste, {user.fullName.split(" ")[0]}</Text>
            <Text style={styles.subGreeting}>
              {onDuty ? `On duty since ${formatTime(activeRun?.actualStart)}` : "Off duty"}
              {!online ? " · Offline" : ""}
            </Text>
          </View>
          <View style={styles.headerRight}>
            <View
              style={[styles.onlineDot, { backgroundColor: online ? colors.success : colors.error }]}
              accessibilityLabel={online ? "Online" : "Offline"}
            />
          </View>
        </View>

        {/* Assignment hero card */}
        {isLoading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.emptyHint}>Loading your assignment…</Text>
          </View>
        ) : isError ? (
          <ErrorState
            message="We could not reach the server to load your assignment. Check your connection and try again."
            onRetry={() => void refetch()}
          />
        ) : assignment ? (
          <LinearGradient
            colors={[colors.primary, colors.primaryLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.assignmentCard}
          >
            {onDuty && (
              <View style={styles.dutyBadge}>
                <MaterialIcons name="play-arrow" size={14} color={colors.background} />
                <Text style={styles.dutyBadgeText}>RUN IN PROGRESS</Text>
              </View>
            )}
            {onDuty && (
              <View style={styles.gpsRow}>
                <View
                  style={[
                    styles.gpsDot,
                    {
                      backgroundColor:
                        gps.tone === "live"
                          ? colors.success
                          : gps.tone === "stale"
                            ? colors.warning
                            : colors.error,
                    },
                  ]}
                />
                <Text style={styles.gpsText}>{gps.label}</Text>
              </View>
            )}
            <Text style={styles.assignmentLabel}>Today&apos;s Assignment</Text>
            <Text style={styles.assignmentRoute}>
              {assignment.route.code} · {assignment.route.name}
            </Text>
            <View style={styles.assignmentMetaRow}>
              <MaterialIcons name="directions-bus" size={16} color={colors.background} />
              <Text style={styles.assignmentMeta}>
                {assignment.vehicle.registrationNumber}
                {assignment.vehicle.capacity ? ` · ${assignment.vehicle.capacity} seats` : ""}
              </Text>
            </View>
            <View style={styles.assignmentMetaRow}>
              <MaterialIcons name="schedule" size={16} color={colors.background} />
              <Text style={styles.assignmentMeta}>
                Shift {formatShift(assignment.startTime, assignment.endTime)}
              </Text>
            </View>
            <View style={styles.runButtonRow}>
              {onDuty ? (
                <Pressable
                  style={styles.runButton}
                  onPress={handleEnd}
                  disabled={endRun.isPending}
                  accessibilityRole="button"
                  accessibilityLabel="End run"
                >
                  {endRun.isPending ? (
                    <ActivityIndicator size="small" color={colors.error} />
                  ) : (
                    <MaterialIcons name="stop-circle" size={20} color={colors.error} />
                  )}
                  <Text style={[styles.runButtonText, { color: colors.error }]}>End Run</Text>
                </Pressable>
              ) : (
                <Pressable
                  style={styles.runButton}
                  onPress={handleStart}
                  disabled={startRun.isPending}
                  accessibilityRole="button"
                  accessibilityLabel="Start run"
                >
                  {startRun.isPending ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <MaterialIcons name="play-circle" size={20} color={colors.primary} />
                  )}
                  <Text style={[styles.runButtonText, { color: colors.primary }]}>Start Run</Text>
                </Pressable>
              )}
              {onDuty && (
                <Pressable
                  style={styles.runButton}
                  onPress={() => router.push("/(tabs)/scan")}
                  accessibilityRole="button"
                  accessibilityLabel="Scan passenger"
                >
                  <MaterialIcons name="qr-code-scanner" size={20} color={colors.primary} />
                  <Text style={[styles.runButtonText, { color: colors.primary }]}>Scan</Text>
                </Pressable>
              )}
            </View>
          </LinearGradient>
        ) : (
          <ErrorState
            icon="event-busy"
            title="No assignment today"
            message="A manager must assign you to a bus and route before you can start a run. Once they have, check again."
            actionLabel="Check again"
            onRetry={() => void refetch()}
          />
        )}

        {/* Missing device warning */}
        {assignment && !device && (
          <View style={styles.warnCard}>
            <MaterialIcons name="warning-amber" size={20} color={colors.warning} />
            <Text style={styles.warnText}>
              This vehicle has no registered tap device — scans will be rejected. Contact your
              manager.
            </Text>
          </View>
        )}

        {/* Quick actions */}
        <View style={styles.quickActionsGrid}>
          <Pressable
            style={styles.quickActionButton}
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/scan")}
          >
            <MaterialIcons
              name="qr-code-scanner"
              size={isSmallScreen ? 24 : 28}
              color={colors.primary}
            />
            <Text style={styles.quickActionLabel}>Scan Passenger</Text>
          </Pressable>
          <Pressable
            style={styles.quickActionButton}
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/trips")}
          >
            <MaterialIcons name="people" size={isSmallScreen ? 24 : 28} color={colors.primary} />
            <Text style={styles.quickActionLabel}>On Board</Text>
            {passengers.length > 0 && (
              <View style={styles.quickActionBadge}>
                <Text style={styles.quickActionBadgeText}>{passengers.length}</Text>
              </View>
            )}
          </Pressable>
          <Pressable
            style={styles.quickActionButton}
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/earnings")}
          >
            <MaterialIcons name="payments" size={isSmallScreen ? 24 : 28} color={colors.primary} />
            <Text style={styles.quickActionLabel}>Earnings</Text>
          </Pressable>
          <Pressable
            style={styles.quickActionButton}
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/profile")}
          >
            <MaterialIcons
              name="account-circle"
              size={isSmallScreen ? 24 : 28}
              color={colors.primary}
            />
            <Text style={styles.quickActionLabel}>Profile</Text>
          </Pressable>
        </View>

        {/* Sync note */}
        {taps.length > 0 && (
          <View style={styles.warnCard}>
            <MaterialIcons name="cloud-off" size={20} color={colors.warning} />
            <Text style={styles.warnText}>
              {syncing
                ? "Syncing offline taps…"
                : `${taps.length} offline tap${taps.length > 1 ? "s" : ""} waiting to sync.`}
            </Text>
          </View>
        )}

        {/* Live route map */}
        {assignment && (
          <>
            <Text style={styles.sectionTitle}>
              {assignment.route.code} · {busCount === 1 ? "1 bus" : `${busCount} buses`} running
            </Text>
            <View style={styles.mapContainer}>
              <PositionsMap
                stops={stopsQuery.data ?? []}
                positions={positionsQuery.data ?? []}
                ownBusId={ownBusId}
                height={isSmallScreen ? 220 : 280}
              />
            </View>
            <View style={styles.mapLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendPin, { backgroundColor: colors.success }]} />
                <Text style={styles.legendText}>Your bus</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendPin, { backgroundColor: colors.primary }]} />
                <Text style={styles.legendText}>Other buses</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { borderColor: colors.primary }]} />
                <Text style={styles.legendText}>Stops</Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
