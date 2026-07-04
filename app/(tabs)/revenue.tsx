import { ScrollView, View, Text, Pressable, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import {
  revenueStats,
  revenueByRoute,
  revenueByFareType,
  conductorRevenue,
  khaltiSettlement,
} from "@/lib/mock-data";
import { useState } from "react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

/**
 * Revenue Screen - Revenue analytics and settlement tracking
 */
export default function RevenueScreen() {
  const colors = useColors();
  const [dateRange, setDateRange] = useState<"today" | "week" | "month" | "custom">("today");

  const dateRanges = ["today", "week", "month", "custom"] as const;

  // Chart colors
  const chartColors = {
    bar: colors.primary,
    pie: [colors.primary, colors.warning, colors.success, "#3B82F6"],
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        <View className="flex-1 gap-3 px-4 py-3">
          {/* Header */}
          <Text className="text-xl font-bold text-foreground">Revenue</Text>

          {/* Date Range Tabs */}
          <View className="flex-row gap-2 border-b" style={{ borderBottomColor: colors.border }}>
            {dateRanges.map((range) => (
              <Pressable
                key={range}
                onPress={() => setDateRange(range)}
                className="pb-2 px-2"
                style={{
                  borderBottomWidth: dateRange === range ? 2 : 0,
                  borderBottomColor: colors.primary,
                }}
              >
                <Text
                  className="text-sm font-semibold capitalize"
                  style={{
                    color: dateRange === range ? colors.primary : colors.muted,
                  }}
                >
                  {range === "today" ? "Today" : range === "week" ? "This Week" : range === "month" ? "This Month" : "Custom"}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Revenue Stat Cards */}
          <View className="gap-1.5">
            <View className="flex-row gap-1.5">
              <RevenueStatCard
                title="Gross Revenue"
                value={revenueStats.gross}
                colors={colors}
              />
              <RevenueStatCard
                title="Net Revenue"
                value={revenueStats.net}
                colors={colors}
              />
            </View>
            <View className="flex-row gap-1.5">
              <RevenueStatCard
                title="Avg Fare"
                value={revenueStats.avgFare}
                colors={colors}
              />
              <RevenueStatCard
                title="Refunds"
                value={revenueStats.refunds}
                colors={colors}
              />
            </View>
          </View>

          {/* Charts Section */}
          <View className="gap-4">
            {/* Revenue by Route - Bar Chart */}
            <View
              className="p-4 rounded-lg"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
              }}
            >
              <Text className="text-sm font-semibold text-foreground mb-3">
                Revenue by Route
              </Text>
              <View className="h-64 items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueByRoute}>
                    <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                    <XAxis
                      dataKey="route"
                      tick={{ fontSize: 12, fill: colors.muted }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis tick={{ fontSize: 12, fill: colors.muted }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                      }}
                      labelStyle={{ color: colors.foreground }}
                    />
                    <Bar dataKey="revenue" fill={chartColors.bar} radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </View>
            </View>

            {/* Revenue by Fare Type - Pie Chart */}
            <View
              className="p-4 rounded-lg"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
              }}
            >
              <Text className="text-sm font-semibold text-foreground mb-3">
                Revenue by Fare Type
              </Text>
              <View className="h-64 items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={revenueByFareType}
                      dataKey="percentage"
                      nameKey="type"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={(entry: any) => `${entry.type} ${entry.percentage}%`}
                    >
                      {revenueByFareType.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={chartColors.pie[index]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                      }}
                      labelStyle={{ color: colors.foreground }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </View>
            </View>
          </View>

          {/* Conductor Revenue Table */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Revenue by Conductor
            </Text>
            <View
              className="rounded-lg overflow-hidden"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
              }}
            >
              {/* Table Header */}
              <View className="flex-row px-3 py-3 gap-2 border-b" style={{ borderBottomColor: colors.border }}>
                <Text className="flex-1 text-xs font-bold text-muted uppercase">
                  Conductor
                </Text>
                <Text className="flex-1 text-xs font-bold text-muted uppercase">
                  Trips
                </Text>
                <Text className="flex-1 text-xs font-bold text-muted uppercase text-right">
                  Gross
                </Text>
              </View>

              {/* Table Rows */}
              <FlatList
                data={conductorRevenue}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <ConductorRevenueRow conductor={item} colors={colors} />
                )}
                keyExtractor={(item) => item.name}
              />
            </View>
          </View>

          {/* Khalti Settlement Section */}
          <View
            className="p-4 rounded-lg gap-3"
            style={{
              backgroundColor: colors.primary + "10",
              borderColor: colors.primary,
              borderWidth: 1,
            }}
          >
            <View className="flex-row items-center gap-2">
              <IconSymbol name="wallet.pass.fill" size={24} color={colors.primary} />
              <Text className="text-lg font-bold text-foreground">Khalti Settlement</Text>
            </View>

            <View className="gap-2">
              <SettlementItem
                label="Next Settlement"
                value={khaltiSettlement.nextSettlement}
                colors={colors}
              />
              <SettlementItem
                label="Total Pending"
                value={khaltiSettlement.totalPending}
                colors={colors}
                isMono
              />
              <SettlementItem
                label="Settlement Cycle"
                value={khaltiSettlement.cycle}
                colors={colors}
              />
              <SettlementItem
                label="Account"
                value={khaltiSettlement.account}
                colors={colors}
              />
            </View>

            <Pressable
              className="py-2 px-3 rounded-lg items-center border"
              style={{ borderColor: colors.primary }}
            >
              <Text className="text-sm font-semibold text-primary">
                View Settlement History
              </Text>
            </Pressable>
          </View>

          {/* Spacer */}
          <View className="h-4" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

/**
 * RevenueStatCard Component
 */
function RevenueStatCard({
  title,
  value,
  colors,
}: {
  title: string;
  value: string;
  colors: any;
}) {
  return (
    <View
      className="flex-1 p-3 rounded-lg gap-1"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
      }}
    >
      <Text className="text-xs text-muted font-medium">{title}</Text>
      <Text
        className="text-lg font-bold text-foreground"
        style={{ fontFamily: "Geist Mono" }}
      >
        {value}
      </Text>
    </View>
  );
}

/**
 * ConductorRevenueRow Component
 */
function ConductorRevenueRow({
  conductor,
  colors,
}: {
  conductor: (typeof conductorRevenue)[0];
  colors: any;
}) {
  return (
    <Pressable
      className="flex-row items-center px-3 py-3 gap-2 border-b"
      style={{
        borderBottomColor: colors.border,
      }}
    >
      <View className="flex-1 gap-1">
        <Text className="text-sm font-semibold text-foreground">
          {conductor.name}
        </Text>
        <Text className="text-xs text-muted">{conductor.route}</Text>
      </View>
      <Text className="flex-1 text-sm text-foreground text-center">
        {conductor.trips}
      </Text>
      <Text
        className="flex-1 text-sm font-bold text-foreground text-right"
        style={{ fontFamily: "Geist Mono" }}
      >
        {conductor.gross}
      </Text>
    </Pressable>
  );
}

/**
 * SettlementItem Component
 */
function SettlementItem({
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
    <View className="flex-row justify-between items-center">
      <Text className="text-sm text-muted">{label}</Text>
      <Text
        className="text-sm font-semibold text-foreground"
        style={{ fontFamily: isMono ? "Geist Mono" : "default" }}
      >
        {value}
      </Text>
    </View>
  );
}
