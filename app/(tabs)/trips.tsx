import { ScrollView, View, Text, Pressable, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { tripLogs } from "@/lib/mock-data";
import { useState } from "react";

/**
 * Trip Logs Screen - Detailed trip history with sync status
 */
export default function TripsScreen() {
  const colors = useColors();
  const [dateFilter, setDateFilter] = useState<"today" | "yesterday" | "7d" | "custom">("today");
  const [expandedTripId, setExpandedTripId] = useState<string | null>(null);

  const dateRanges = [
    { key: "today", label: "Today" },
    { key: "yesterday", label: "Yesterday" },
    { key: "7d", label: "Last 7D" },
    { key: "custom", label: "Custom" },
  ] as const;

  // Summary stats
  const syncedTrips = tripLogs.filter((t) => t.status === "Synced").length;
  const pendingTrips = tripLogs.filter((t) => t.status === "Pending").length;
  const failedTrips = tripLogs.filter((t) => t.status === "Failed").length;
  const syncRate = ((syncedTrips / tripLogs.length) * 100).toFixed(1);

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        <View className="flex-1 gap-3 px-4 py-3">
          {/* Header */}
          <Text className="text-xl font-bold text-foreground">Trip Logs</Text>

          {/* Date Range Filter */}
          <View className="flex-row gap-1.5 flex-wrap">
            {dateRanges.map((range) => (
                <Pressable
                key={range.key}
                onPress={() => setDateFilter(range.key)}
                className="px-2.5 py-1.5 rounded-full border"
                style={{
                  backgroundColor:
                    dateFilter === range.key ? colors.primary : "transparent",
                  borderColor: colors.border,
                }}
              >
                <Text
                  className="text-xs font-semibold whitespace-nowrap"
                  style={{
                    color:
                      dateFilter === range.key ? "white" : colors.muted,
                  }}
                >
                  {range.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Summary Stats */}
          <View
            className="p-3 rounded-lg gap-2"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
            }}
          >
            <Text className="text-xs text-muted font-semibold uppercase">
              Summary
            </Text>
            <View className="gap-1">
              <SummaryRow
                label={`${tripLogs.length} trips`}
                value={`NPR ${(84320).toLocaleString()}`}
                colors={colors}
              />
              <SummaryRow
                label={`${failedTrips} failed`}
                value={`${syncRate}% sync rate`}
                colors={colors}
              />
            </View>
          </View>

          {/* Status Filter */}
          <View className="gap-1.5">
            <Text className="text-xs text-muted font-semibold uppercase">
              Filter by Status
            </Text>
            <View className="flex-row gap-1.5 flex-wrap">
              {["All", "Synced", "Pending", "Failed"].map((status) => (
                <Pressable
                  key={status}
                  className="px-2.5 py-1.5 rounded-full border"
                  style={{
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                  }}
                >
                  <Text className="text-xs font-semibold text-foreground whitespace-nowrap">
                    {status}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Export Button */}
          <Pressable
            className="py-2 px-3 rounded-lg border items-center"
            style={{ borderColor: colors.primary }}
          >
            <Text className="text-sm font-semibold text-primary">
              Export CSV
            </Text>
          </Pressable>

          {/* Trip Logs Table */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Trip History
            </Text>
            <FlatList
              data={tripLogs}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <TripLogRow
                  trip={item}
                  colors={colors}
                  isExpanded={expandedTripId === item.id}
                  onToggleExpand={() =>
                    setExpandedTripId(
                      expandedTripId === item.id ? null : item.id
                    )
                  }
                />
              )}
              keyExtractor={(item) => item.id}
              ItemSeparatorComponent={() => (
                <View className="h-2" />
              )}
            />

            {/* Pagination */}
            <View className="mt-4 items-center">
              <Text className="text-xs text-muted">
                Showing 1-{Math.min(15, tripLogs.length)} of {tripLogs.length} trips
              </Text>
            </View>
          </View>

          {/* Spacer */}
          <View className="h-4" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

/**
 * SummaryRow Component
 */
function SummaryRow({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: any;
}) {
  return (
    <View className="flex-row justify-between">
      <Text className="text-xs text-muted">{label}</Text>
      <Text className="text-xs font-semibold text-foreground">{value}</Text>
    </View>
  );
}

/**
 * TripLogRow Component - Expandable trip detail
 */
function TripLogRow({
  trip,
  colors,
  isExpanded,
  onToggleExpand,
}: {
  trip: (typeof tripLogs)[0];
  colors: any;
  isExpanded: boolean;
  onToggleExpand: () => void;
}) {
  const statusColor =
    trip.status === "Synced"
      ? colors.success
      : trip.status === "Pending"
        ? colors.warning
        : colors.error;

  return (
    <View
      className="rounded-lg overflow-hidden"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
      }}
    >
      {/* Collapsed View */}
      <Pressable
        onPress={onToggleExpand}
        className="flex-row items-center justify-between p-3"
      >
        <View className="flex-1 gap-1">
          <View className="flex-row items-center gap-2">
            <Text
              className="text-sm font-bold text-foreground"
              style={{ fontFamily: "Geist Mono" }}
            >
              {trip.id}
            </Text>
            <View
              className="px-2 py-1 rounded-full"
              style={{ backgroundColor: statusColor + "20" }}
            >
              <Text
                className="text-xs font-semibold"
                style={{ color: statusColor }}
              >
                {trip.status}
              </Text>
            </View>
          </View>
          <Text className="text-xs text-muted">{trip.route}</Text>
          <View className="flex-row justify-between mt-1">
            <Text className="text-xs text-muted">{trip.passenger}</Text>
            <Text
              className="text-xs font-bold text-foreground"
              style={{ fontFamily: "Geist Mono" }}
            >
              {trip.fare}
            </Text>
          </View>
        </View>
        <IconSymbol
          name={isExpanded ? "chevron.right" : "chevron.right"}
          size={20}
          color={colors.muted}
          style={{ transform: [{ rotate: isExpanded ? "90deg" : "0deg" }] }}
        />
      </Pressable>

      {/* Expanded View */}
      {isExpanded && (
        <View
          className="p-3 gap-2 border-t"
          style={{ borderTopColor: colors.border }}
        >
          <DetailRow label="Trip ID" value={trip.id} colors={colors} isMono />
          <DetailRow label="Passenger" value={trip.passenger} colors={colors} />
          <DetailRow label="Route" value={trip.route} colors={colors} />
          <DetailRow
            label="Board Stop"
            value={trip.boardStop}
            colors={colors}
          />
          <DetailRow
            label="Alight Stop"
            value={trip.alightStop}
            colors={colors}
          />
          <DetailRow label="Fare" value={trip.fare} colors={colors} isMono />
          <DetailRow label="Type" value={trip.type} colors={colors} />
          <DetailRow label="Conductor" value={trip.conductor} colors={colors} />
          <DetailRow label="Status" value={trip.status} colors={colors} />
          <DetailRow label="Time" value={trip.time} colors={colors} />

          {/* Additional Details */}
          <View
            className="p-2 rounded-lg mt-2"
            style={{
              backgroundColor: colors.background,
              borderColor: colors.border,
              borderWidth: 1,
            }}
          >
            <Text className="text-xs font-semibold text-muted mb-2">
              Technical Details
            </Text>
            <View className="gap-1">
              <DetailRow
                label="Token Hash"
                value="0x7f3a9c2b..."
                colors={colors}
                isMono
              />
              <DetailRow
                label="Device ID"
                value="DEV-KA-01-001"
                colors={colors}
                isMono
              />
              <DetailRow
                label="GPS"
                value="27.7172°N, 85.3240°E"
                colors={colors}
                isMono
              />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

/**
 * DetailRow Component
 */
function DetailRow({
  label,
  value,
  colors,
  isMono = false,
}: {
  label: string;
  value: string;
  colors: any;
  isMono?: boolean;
}) {
  return (
    <View className="flex-row justify-between">
      <Text className="text-xs text-muted">{label}</Text>
      <Text
        className="text-xs font-semibold text-foreground"
        style={{ fontFamily: isMono ? "Geist Mono" : "default" }}
      >
        {value}
      </Text>
    </View>
  );
}
