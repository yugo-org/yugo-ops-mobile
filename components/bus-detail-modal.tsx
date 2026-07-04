import { View, Text, Pressable, ScrollView, Modal, FlatList } from "react-native";
import { useState } from "react";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

interface MaintenanceRecord {
  id: string;
  date: string;
  type: string;
  description: string;
  cost: string;
  status: "completed" | "pending" | "scheduled";
}

interface BusData {
  id: string;
  name: string;
  licensePlate: string;
  status: "active" | "idle" | "offline";
  gpsLocation: { lat: number; lng: number };
  locationName: string;
  lastUpdate: string;
  fuelLevel: number;
  mileage: number;
  nextService: string;
  maintenanceRecords: MaintenanceRecord[];
}

interface BusDetailModalProps {
  visible: boolean;
  bus: BusData | null;
  onClose: () => void;
}

export function BusDetailModal({ visible, bus, onClose }: BusDetailModalProps) {
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<"overview" | "maintenance" | "location">(
    "overview"
  );

  if (!bus) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        className="flex-1"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
      >
        <Animated.View
          entering={SlideInDown.springify()}
          className="flex-1 mt-auto rounded-t-3xl"
          style={{ backgroundColor: colors.background }}
        >
          {/* Header */}
          <View className="flex-row justify-between items-center p-4 border-b" style={{ borderColor: colors.border }}>
            <View className="flex-1">
              <Text className="text-xl font-bold text-foreground">{bus.name}</Text>
              <Text className="text-sm text-muted">{bus.licensePlate}</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <IconSymbol name="xmark" size={24} color={colors.foreground} />
            </Pressable>
          </View>

          {/* Status Badge */}
          <View className="px-4 pt-3 pb-2">
            <View
              className="px-3 py-2 rounded-full flex-row items-center gap-2 w-fit"
              style={{
                backgroundColor:
                  bus.status === "active"
                    ? colors.success
                    : bus.status === "idle"
                      ? colors.warning
                      : colors.error,
                opacity: 0.2,
              }}
            >
              <View
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor:
                    bus.status === "active"
                      ? colors.success
                      : bus.status === "idle"
                        ? colors.warning
                        : colors.error,
                }}
              />
              <Text
                className="text-sm font-semibold capitalize"
                style={{
                  color:
                    bus.status === "active"
                      ? colors.success
                      : bus.status === "idle"
                        ? colors.warning
                        : colors.error,
                }}
              >
                {bus.status}
              </Text>
            </View>
          </View>

          {/* Tab Navigation */}
          <View className="flex-row gap-2 px-4 py-3 border-b" style={{ borderColor: colors.border }}>
            {(["overview", "maintenance", "location"] as const).map((tab) => (
              <Pressable
                key={tab}
                onPress={() => setActiveTab(tab)}
                className="px-4 py-2 rounded-full"
                style={{
                  backgroundColor:
                    activeTab === tab ? colors.primary : colors.surface,
                }}
              >
                <Text
                  className="text-sm font-semibold capitalize"
                  style={{
                    color:
                      activeTab === tab ? colors.background : colors.foreground,
                  }}
                >
                  {tab}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Content */}
          <ScrollView className="flex-1 px-4 py-4">
            {activeTab === "overview" && (
              <OverviewTab bus={bus} colors={colors} />
            )}
            {activeTab === "maintenance" && (
              <MaintenanceTab bus={bus} colors={colors} />
            )}
            {activeTab === "location" && (
              <LocationTab bus={bus} colors={colors} />
            )}
          </ScrollView>

          {/* Action Buttons */}
          <View className="flex-row gap-3 p-4 border-t" style={{ borderColor: colors.border }}>
            <Pressable
              className="flex-1 py-3 rounded-lg items-center justify-center border"
              style={{
                borderColor: colors.primary,
                backgroundColor: colors.background,
              }}
            >
              <Text className="text-sm font-semibold text-primary">
                View Route
              </Text>
            </Pressable>
            <Pressable
              className="flex-1 py-3 rounded-lg items-center justify-center"
              style={{ backgroundColor: colors.primary }}
            >
              <Text className="text-sm font-semibold text-background">
                Send Alert
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

/**
 * Overview Tab - Shows key bus metrics
 */
function OverviewTab({ bus, colors }: { bus: BusData; colors: any }) {
  return (
    <View className="gap-4">
      {/* Quick Stats */}
      <View className="gap-3">
        <StatItem
          icon="fuel"
          label="Fuel Level"
          value={`${bus.fuelLevel}%`}
          colors={colors}
        />
        <StatItem
          icon="speedometer"
          label="Mileage"
          value={`${bus.mileage} km`}
          colors={colors}
        />
        <StatItem
          icon="calendar"
          label="Next Service"
          value={bus.nextService}
          colors={colors}
        />
      </View>

      {/* Last Update */}
      <View
        className="p-3 rounded-lg"
        style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }}
      >
        <Text className="text-xs text-muted">Last GPS Update</Text>
        <Text className="text-sm font-semibold text-foreground mt-1">
          {bus.lastUpdate}
        </Text>
      </View>
    </View>
  );
}

/**
 * Maintenance Tab - Shows maintenance history
 */
function MaintenanceTab({ bus, colors }: { bus: BusData; colors: any }) {
  return (
    <View className="gap-3">
      {bus.maintenanceRecords.length === 0 ? (
        <View className="items-center py-8">
          <Text className="text-muted">No maintenance records</Text>
        </View>
      ) : (
        <FlatList
          data={bus.maintenanceRecords}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <MaintenanceCard record={item} colors={colors} />
          )}
          keyExtractor={(item) => item.id}
          ItemSeparatorComponent={() => <View className="h-2" />}
        />
      )}
    </View>
  );
}

/**
 * Location Tab - Shows GPS location
 */
function LocationTab({ bus, colors }: { bus: BusData; colors: any }) {
  return (
    <View className="gap-4">
      {/* Mock Map */}
      <View
        className="w-full h-48 rounded-lg items-center justify-center border"
        style={{
          backgroundColor: colors.surface,
          borderColor: colors.border,
        }}
      >
        <View className="items-center gap-2">
          <View
            className="w-12 h-12 rounded-full items-center justify-center"
            style={{ backgroundColor: colors.primary, opacity: 0.2 }}
          >
            <View
              className="w-6 h-6 rounded-full"
              style={{ backgroundColor: colors.primary }}
            />
          </View>
          <Text className="text-sm font-semibold text-foreground">
            Live GPS Location
          </Text>
          <Text className="text-xs text-muted">
            {bus.gpsLocation.lat.toFixed(4)}, {bus.gpsLocation.lng.toFixed(4)}
          </Text>
        </View>
      </View>

      {/* Location Details */}
      <View
        className="p-4 rounded-lg gap-3"
        style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }}
      >
        <View className="flex-row items-start gap-3">
          <View
            className="w-10 h-10 rounded-lg items-center justify-center"
            style={{ backgroundColor: colors.primary, opacity: 0.15 }}
          >
            <Text className="text-lg">📍</Text>
          </View>
          <View className="flex-1">
            <Text className="text-xs text-muted">Current Location</Text>
            <Text className="text-sm font-semibold text-foreground mt-1">
              {bus.locationName}
            </Text>
          </View>
        </View>

        <View className="flex-row items-start gap-3">
          <View
            className="w-10 h-10 rounded-lg items-center justify-center"
            style={{ backgroundColor: colors.primary, opacity: 0.15 }}
          >
            <Text className="text-lg">🛣️</Text>
          </View>
          <View className="flex-1">
            <Text className="text-xs text-muted">Route</Text>
            <Text className="text-sm font-semibold text-foreground mt-1">
              Kathmandu - Bhaktapur
            </Text>
          </View>
        </View>

        <View className="flex-row items-start gap-3">
          <View
            className="w-10 h-10 rounded-lg items-center justify-center"
            style={{ backgroundColor: colors.primary, opacity: 0.15 }}
          >
            <Text className="text-lg">👤</Text>
          </View>
          <View className="flex-1">
            <Text className="text-xs text-muted">Driver</Text>
            <Text className="text-sm font-semibold text-foreground mt-1">
              Ram Sharma
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

/**
 * StatItem Component
 */
function StatItem({
  icon,
  label,
  value,
  colors,
}: {
  icon: string;
  label: string;
  value: string;
  colors: any;
}) {
  return (
    <View
      className="p-3 rounded-lg flex-row items-center gap-3"
      style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }}
    >
      <View
        className="w-10 h-10 rounded-lg items-center justify-center"
        style={{ backgroundColor: colors.primary, opacity: 0.15 }}
      >
        <Text className="text-lg">⚙️</Text>
      </View>
      <View className="flex-1">
        <Text className="text-xs text-muted">{label}</Text>
        <Text className="text-sm font-semibold text-foreground mt-0.5">
          {value}
        </Text>
      </View>
    </View>
  );
}

/**
 * MaintenanceCard Component
 */
function MaintenanceCard({
  record,
  colors,
}: {
  record: MaintenanceRecord;
  colors: any;
}) {
  const statusColor =
    record.status === "completed"
      ? colors.success
      : record.status === "pending"
        ? colors.warning
        : colors.primary;

  return (
    <View
      className="p-3 rounded-lg"
      style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }}
    >
      <View className="flex-row justify-between items-start gap-2 mb-2">
        <View className="flex-1">
          <Text className="text-sm font-semibold text-foreground">
            {record.type}
          </Text>
          <Text className="text-xs text-muted mt-0.5">{record.date}</Text>
        </View>
        <View
          className="px-2 py-1 rounded-full"
          style={{ backgroundColor: statusColor, opacity: 0.2 }}
        >
          <Text
            className="text-xs font-semibold capitalize"
            style={{ color: statusColor }}
          >
            {record.status}
          </Text>
        </View>
      </View>
      <Text className="text-xs text-muted">{record.description}</Text>
      <View className="flex-row justify-between items-center mt-2 pt-2 border-t" style={{ borderColor: colors.border }}>
        <Text className="text-xs text-muted">Cost: {record.cost}</Text>
      </View>
    </View>
  );
}
