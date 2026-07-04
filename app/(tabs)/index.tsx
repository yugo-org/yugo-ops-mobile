import { View, Text, Pressable, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { PullToRefreshWrapper } from "@/components/pull-to-refresh-wrapper";
import { useCallback, useState } from "react";
import {
  dashboardStats,
  recentTrips,
  fleetStatus,
  alerts,
} from "@/lib/mock-data";
import { AnimatedScreen, AnimatedCard } from "@/components/animated-screen";
import { MetricCard, SectionCard, StatBadge, ListItemCard, EmptyState } from "@/components/card-components";
import { useRouter } from "expo-router";

/**
 * Dashboard Screen - Refactored with modular components
 */
export default function DashboardScreen() {
  const colors = useColors();
  const router = useRouter();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = useCallback(async (): Promise<void> => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        setRefreshKey((prev) => prev + 1);
        resolve();
      }, 1000);
    });
  }, []);

  return (
    <ScreenContainer className="bg-background">
      <PullToRefreshWrapper onRefresh={handleRefresh}>
        <AnimatedScreen animationType="fadeIn" duration={400}>
          <View className="flex-1 gap-4 px-4 py-3">
            {/* Header */}
            <HeaderSection colors={colors} />

            {/* Key Metrics Section */}
            <AnimatedCard delay={100}>
              <MetricsSection colors={colors} />
            </AnimatedCard>

            {/* Fleet Status Card */}
            <AnimatedCard delay={150}>
              <FleetStatusCard
                colors={colors}
                onViewMore={() => router.push("/(tabs)/fleet")}
              />
            </AnimatedCard>

            {/* Recent Trips Section */}
            <AnimatedCard delay={200}>
              <RecentTripsSection
                colors={colors}
                onViewMore={() => router.push("/(tabs)/trips")}
              />
            </AnimatedCard>

            {/* Alerts Section */}
            <AnimatedCard delay={250}>
              <AlertsSection colors={colors} />
            </AnimatedCard>

            <View className="h-4" />
            <View key={refreshKey} />
          </View>
        </AnimatedScreen>
      </PullToRefreshWrapper>
    </ScreenContainer>
  );
}

/**
 * HeaderSection - Greeting and date
 */
function HeaderSection({ colors }: { colors: any }) {
  return (
    <View className="flex-row justify-between items-start">
      <View className="flex-1 gap-0.5">
        <Text className="text-2xl font-bold text-foreground">
          Good morning, Admin 👋
        </Text>
        <Text className="text-xs text-muted">
          {new Date().toLocaleDateString()}
        </Text>
      </View>
      <Pressable
        className="relative"
        style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
      >
        <IconSymbol name="bell.fill" size={24} color={colors.foreground} />
        <View
          className="absolute -top-1 -right-1 w-5 h-5 rounded-full items-center justify-center"
          style={{ backgroundColor: colors.error }}
        >
          <Text className="text-xs font-bold text-white">3</Text>
        </View>
      </Pressable>
    </View>
  );
}

/**
 * MetricsSection - Key performance metrics
 */
function MetricsSection({ colors }: { colors: any }) {
  return (
    <View className="gap-2">
      <MetricCard
        label="Today's Revenue"
        value={dashboardStats.todayRevenue.value}
        subtitle={`${dashboardStats.todayRevenue.change} vs yesterday`}
      />
      <MetricCard
        label="Active Buses"
        value={dashboardStats.activeBuses.value}
        subtitle={dashboardStats.activeBuses.subtitle}
      />
    </View>
  );
}

/**
 * FleetStatusCard - Quick fleet overview
 */
function FleetStatusCard({
  colors,
  onViewMore,
}: {
  colors: any;
  onViewMore: () => void;
}) {
  return (
    <SectionCard
      title="Fleet Status"
      actionLabel="View All"
      onActionPress={onViewMore}
    >
      <View className="flex-row justify-around py-2">
        <StatBadge
          label="Active"
          value={fleetStatus.active}
          color={colors.primary}
        />
        <View className="w-px" style={{ backgroundColor: colors.border }} />
        <StatBadge
          label="Idle"
          value={fleetStatus.idle}
          color={colors.warning}
        />
        <View className="w-px" style={{ backgroundColor: colors.border }} />
        <StatBadge
          label="Offline"
          value={fleetStatus.offline}
          color={colors.error}
        />
      </View>
      <Text className="text-xs text-muted text-center mt-2">
        {fleetStatus.total} buses total
      </Text>
    </SectionCard>
  );
}

/**
 * RecentTripsSection - Latest trips with View More
 */
function RecentTripsSection({
  colors,
  onViewMore,
}: {
  colors: any;
  onViewMore: () => void;
}) {
  const displayTrips = recentTrips.slice(0, 3);

  return (
    <SectionCard
      title="Recent Trips"
      actionLabel="View All"
      onActionPress={onViewMore}
      noPadding
    >
      <View className="gap-2">
        {displayTrips.length === 0 ? (
          <EmptyState
            icon="📋"
            title="No trips yet"
            subtitle="Trips will appear here"
          />
        ) : (
          <FlatList
            data={displayTrips}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <ListItemCard
                title={item.id}
                subtitle={item.route}
                badge={item.status}
                badgeColor={
                  item.status === "Synced"
                    ? colors.success
                    : item.status === "Pending"
                      ? colors.primary
                      : colors.warning
                }
                rightElement={
                  <Text className="text-xs font-semibold text-foreground">
                    {item.fare}
                  </Text>
                }
              />
            )}
            keyExtractor={(item) => item.id}
            ItemSeparatorComponent={() => <View className="h-1" />}
          />
        )}
      </View>
    </SectionCard>
  );
}

/**
 * AlertsSection - Active alerts
 */
function AlertsSection({ colors }: { colors: any }) {
  const displayAlerts = alerts.slice(0, 2);

  return (
    <SectionCard title="Alerts" noPadding>
      <View className="gap-2">
        {displayAlerts.length === 0 ? (
          <EmptyState
            icon="✓"
            title="All clear"
            subtitle="No active alerts"
          />
        ) : (
          <FlatList
            data={displayAlerts}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View
                className="p-3 rounded-lg flex-row justify-between items-start gap-2"
                style={{
                  backgroundColor: colors.surface,
                  borderLeftWidth: 3,
                  borderLeftColor:
                    item.type === "offline" ? colors.error : colors.warning,
                  borderColor: colors.border,
                  borderWidth: 1,
                }}
              >
                <View className="flex-1 gap-1">
                  <Text className="text-sm font-semibold text-foreground">
                    {item.title}
                  </Text>
                  <Text className="text-xs text-muted">{item.time}</Text>
                </View>
                <Pressable
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <IconSymbol name="xmark" size={16} color={colors.muted} />
                </Pressable>
              </View>
            )}
            keyExtractor={(item) => item.id.toString()}
            ItemSeparatorComponent={() => <View className="h-1" />}
          />
        )}
      </View>
    </SectionCard>
  );
}
