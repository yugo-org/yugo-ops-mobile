import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from "react-native";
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
import { useRouteBusPositions } from "@/hooks/queries/use-tracking";
import { useOfflineSync } from "@/hooks/use-offline-sync";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

function getInitials(fullName: string): string {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

function formatTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function DutyScreen() {
  const colors = useColors();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { assignment, isLoading, refetch } = useCurrentAssignment();
  const { device } = useVehicleDevice(assignment?.vehicle.vehicleId);
  const stopsQuery = useRouteStops(assignment?.route.routeId);
  const { activeRun } = useActiveRun();
  const startRun = useStartRun();
  const endRun = useEndRun();
  const { online, taps, syncing } = useOfflineSync();
  const positionsQuery = useRouteBusPositions(assignment?.route.routeId, {
    poll: Boolean(activeRun),
  });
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
        Alert.alert("Could not start run", error instanceof Error ? error.message : "Try again."),
    });
  };

  const handleEnd = () => {
    if (!activeRun) return;
    Alert.alert("End run?", "Passengers still on board should tap out first.", [
      { text: "Keep driving", style: "cancel" },
      {
        text: "End run",
        style: "destructive",
        onPress: () =>
          endRun.mutate(
            { tripId: activeRun.tripId, vehicleId: activeRun.vehicleId },
            {
              onError: (error) =>
                Alert.alert(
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
      marginTop: 8,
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
    profileButton: {
      width: isSmallScreen ? 40 : 44,
      height: isSmallScreen ? 40 : 44,
      borderRadius: isSmallScreen ? 20 : 22,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },
    profileInitials: {
      fontSize: isSmallScreen ? 14 : 16,
      fontWeight: "700",
      color: colors.background,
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
      marginBottom: 24,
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
            <Pressable
              style={styles.profileButton}
              onPress={() => router.push("/(tabs)/profile")}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Open profile"
            >
              <Text style={styles.profileInitials}>{getInitials(user.fullName)}</Text>
            </Pressable>
          </View>
        </View>

        {/* Assignment hero card */}
        {isLoading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.emptyHint}>Loading your assignment…</Text>
          </View>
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
                Shift {formatTime(assignment.startTime)} – {formatTime(assignment.endTime)}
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
          <View style={styles.emptyState}>
            <MaterialIcons name="event-busy" size={40} color={colors.muted} />
            <Text style={styles.emptyTitle}>No assignment today</Text>
            <Text style={styles.emptyHint}>
              You have no vehicle or route assigned right now. Pull down to check again, or contact
              your manager.
            </Text>
          </View>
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
            {taps.length > 0 && (
              <View style={styles.quickActionBadge}>
                <Text style={styles.quickActionBadgeText}>{taps.length}</Text>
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
            <Text style={styles.sectionTitle}>Buses on {assignment.route.code}</Text>
            <View style={styles.mapContainer}>
              <PositionsMap
                stops={stopsQuery.data ?? []}
                positions={positionsQuery.data ?? []}
                height={isSmallScreen ? 220 : 280}
              />
            </View>
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
