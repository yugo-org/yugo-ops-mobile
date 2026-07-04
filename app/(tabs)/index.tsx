import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Card } from "@/components/ui/card";
import { PositionsMap } from "@/components/positions-map";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import {
  useCurrentAssignment,
  useRouteStops,
  useVehicleDevice,
} from "@/hooks/queries/use-assignment";
import { useActiveRun, useEndRun, useStartRun } from "@/hooks/queries/use-vehicle-trip";
import { useRouteBusPositions } from "@/hooks/queries/use-tracking";
import { useOfflineSync } from "@/hooks/use-offline-sync";
import { useAuthStore } from "@/lib/stores/auth-store";

function formatTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function DutyScreen() {
  const colors = useColors();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { assignment, isLoading, refetch, isRefetching } = useCurrentAssignment();
  const { device } = useVehicleDevice(assignment?.vehicle.vehicleId);
  const stopsQuery = useRouteStops(assignment?.route.routeId);
  const { activeRun } = useActiveRun();
  const startRun = useStartRun();
  const endRun = useEndRun();
  const { online, taps } = useOfflineSync();
  const positionsQuery = useRouteBusPositions(assignment?.route.routeId, {
    poll: Boolean(activeRun),
  });
  const [ending, setEnding] = useState(false);

  const onDuty = Boolean(activeRun);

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
        onPress: () => {
          setEnding(true);
          endRun.mutate(
            { tripId: activeRun.tripId, vehicleId: activeRun.vehicleId },
            {
              onSettled: () => setEnding(false),
              onError: (error) =>
                Alert.alert(
                  "Could not end run",
                  error instanceof Error ? error.message : "Try again.",
                ),
            },
          );
        },
      },
    ]);
  };

  const styles = StyleSheet.create({
    content: { padding: 16, gap: 16, paddingBottom: 32 },
    headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    greeting: { fontSize: 22, fontWeight: "700", color: colors.foreground },
    subGreeting: { fontSize: 13, color: colors.muted, marginTop: 2 },
    pill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pillDot: { width: 8, height: 8, borderRadius: 4 },
    pillText: { fontSize: 12, fontWeight: "600", color: colors.foreground },
    sectionTitle: { fontSize: 15, fontWeight: "700", color: colors.foreground },
    routeCode: {
      fontSize: 13,
      fontWeight: "800",
      color: colors.primary,
      letterSpacing: 1,
    },
    routeName: { fontSize: 18, fontWeight: "700", color: colors.foreground, marginTop: 2 },
    metaRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 10 },
    metaText: { fontSize: 13, color: colors.muted, flexShrink: 1 },
    warnRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 12,
      padding: 10,
      borderRadius: 10,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.warning,
    },
    warnText: { flex: 1, fontSize: 12, color: colors.foreground },
    runButton: {
      minHeight: 56,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 10,
    },
    runButtonText: { fontSize: 17, fontWeight: "800", color: "#FFFFFF" },
    emptyCard: { alignItems: "center", gap: 8, paddingVertical: 24 },
    emptyTitle: { fontSize: 16, fontWeight: "700", color: colors.foreground },
    emptyText: { fontSize: 13, color: colors.muted, textAlign: "center" },
    scanShortcut: {
      minHeight: 48,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 8,
    },
    scanShortcutText: { fontSize: 15, fontWeight: "700", color: colors.primary },
    queueNote: { fontSize: 12, color: colors.warning, textAlign: "center" },
  });

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>
              Namaste, {user?.fullName?.split(" ")[0] ?? "Operator"}
            </Text>
            <Text style={styles.subGreeting}>
              {onDuty ? `On duty since ${formatTime(activeRun?.actualStart)}` : "Off duty"}
            </Text>
          </View>
          <View style={styles.pill}>
            <View
              style={[styles.pillDot, { backgroundColor: online ? colors.success : colors.error }]}
            />
            <Text style={styles.pillText}>{online ? "Online" : "Offline"}</Text>
          </View>
        </View>

        {taps.length > 0 && (
          <Text style={styles.queueNote}>
            {taps.length} offline tap{taps.length > 1 ? "s" : ""} waiting to sync
          </Text>
        )}

        {isLoading ? (
          <Card>
            <View style={styles.emptyCard}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.emptyText}>Loading your assignment…</Text>
            </View>
          </Card>
        ) : assignment ? (
          <Card padding="lg">
            <Text style={styles.routeCode}>{assignment.route.code}</Text>
            <Text style={styles.routeName}>{assignment.route.name}</Text>
            <View style={styles.metaRow}>
              <MaterialIcons name="directions-bus" size={18} color={colors.muted} />
              <Text style={styles.metaText}>
                {assignment.vehicle.registrationNumber}
                {assignment.vehicle.capacity ? ` · ${assignment.vehicle.capacity} seats` : ""}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <MaterialIcons name="schedule" size={18} color={colors.muted} />
              <Text style={styles.metaText}>
                Shift {formatTime(assignment.startTime)} – {formatTime(assignment.endTime)}
              </Text>
            </View>
            {assignment.notes ? (
              <View style={styles.metaRow}>
                <MaterialIcons name="sticky-note-2" size={18} color={colors.muted} />
                <Text style={styles.metaText}>{assignment.notes}</Text>
              </View>
            ) : null}
            {!device && (
              <View style={styles.warnRow}>
                <MaterialIcons name="warning-amber" size={18} color={colors.warning} />
                <Text style={styles.warnText}>
                  This vehicle has no registered tap device — scans will be rejected. Contact your
                  manager.
                </Text>
              </View>
            )}
          </Card>
        ) : (
          <Card padding="lg">
            <View style={styles.emptyCard}>
              <MaterialIcons name="event-busy" size={40} color={colors.muted} />
              <Text style={styles.emptyTitle}>No assignment today</Text>
              <Text style={styles.emptyText}>
                You have no vehicle or route assigned right now. Pull down to check again, or
                contact your manager.
              </Text>
            </View>
          </Card>
        )}

        {assignment &&
          (onDuty ? (
            <Pressable
              onPress={handleEnd}
              disabled={ending || endRun.isPending}
              accessibilityRole="button"
              accessibilityLabel="End run"
              style={({ pressed }) => [
                styles.runButton,
                { backgroundColor: colors.error, opacity: pressed || ending ? 0.8 : 1 },
              ]}
            >
              {endRun.isPending ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <MaterialIcons name="stop-circle" size={24} color="#FFFFFF" />
              )}
              <Text style={styles.runButtonText}>End Run</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={handleStart}
              disabled={startRun.isPending}
              accessibilityRole="button"
              accessibilityLabel="Start run"
              style={({ pressed }) => [
                styles.runButton,
                {
                  backgroundColor: colors.success,
                  opacity: pressed || startRun.isPending ? 0.8 : 1,
                },
              ]}
            >
              {startRun.isPending ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <MaterialIcons name="play-circle" size={24} color="#FFFFFF" />
              )}
              <Text style={styles.runButtonText}>Start Run</Text>
            </Pressable>
          ))}

        {onDuty && (
          <Pressable
            onPress={() => router.push("/(tabs)/scan")}
            accessibilityRole="button"
            accessibilityLabel="Open scanner"
            style={({ pressed }) => [styles.scanShortcut, { opacity: pressed ? 0.8 : 1 }]}
          >
            <MaterialIcons name="qr-code-scanner" size={22} color={colors.primary} />
            <Text style={styles.scanShortcutText}>Scan Passenger</Text>
          </Pressable>
        )}

        {assignment && (
          <>
            <Text style={styles.sectionTitle}>Buses on {assignment.route.code}</Text>
            <PositionsMap
              stops={stopsQuery.data ?? []}
              positions={positionsQuery.data ?? []}
              height={240}
            />
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
