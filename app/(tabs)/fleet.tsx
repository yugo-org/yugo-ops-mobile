import { ScrollView, View, Text, Pressable, TextInput, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { buses } from "@/lib/mock-data";
import { mockBuses } from "@/lib/mock-bus-data";
import { useState } from "react";
import { BusDetailModal } from "@/components/bus-detail-modal";

/**
 * Fleet Management Screen - View and manage all buses
 */
export default function FleetScreen() {
  const colors = useColors();
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [selectedBus, setSelectedBus] = useState<typeof mockBuses[0] | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Filter buses based on search and status
  const filteredBuses = buses.filter((bus) => {
    const matchesSearch =
      bus.id.toLowerCase().includes(searchText.toLowerCase()) ||
      bus.conductor.toLowerCase().includes(searchText.toLowerCase());
    const matchesStatus = !statusFilter || bus.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = buses.filter((b) => b.status === "Active").length;
  const idleCount = buses.filter((b) => b.status === "Idle").length;
  const offlineCount = buses.filter((b) => b.status === "Offline").length;

  const handleBusPress = (bus: typeof buses[0]) => {
    // Find matching bus from mock data
    const mockBus = mockBuses.find((b) => b.id === bus.id);
    if (mockBus) {
      setSelectedBus(mockBus);
      setModalVisible(true);
    }
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        <View className="flex-1 gap-3 px-4 py-3">
          {/* Header */}
          <View className="flex-row justify-between items-center">
            <Text className="text-xl font-bold text-foreground">Fleet</Text>
            <Pressable
              className="px-4 py-2 rounded-lg"
              style={{ backgroundColor: colors.primary }}
            >
              <Text className="text-sm font-semibold text-white">Add Bus</Text>
            </Pressable>
          </View>

          {/* Summary Strip */}
          <View className="flex-row justify-around p-2 rounded-lg" style={{ backgroundColor: colors.surface }}>
            <SummaryItem label="Total" value={buses.length.toString()} />
            <View className="w-px" style={{ backgroundColor: colors.border }} />
            <SummaryItem label="Active" value={activeCount.toString()} color={colors.success} />
            <View className="w-px" style={{ backgroundColor: colors.border }} />
            <SummaryItem label="Offline" value={offlineCount.toString()} color={colors.error} />
          </View>

          {/* Search and Filter */}
          <View className="gap-2">
            <View
              className="flex-row items-center px-3 py-2 rounded-lg border"
              style={{ borderColor: colors.border }}
            >
              <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
              <TextInput
                placeholder="Search by bus number..."
                placeholderTextColor={colors.muted}
                value={searchText}
                onChangeText={setSearchText}
                className="flex-1 ml-2 text-foreground"
              />
            </View>

            {/* Status Filter Pills */}
            <View className="flex-row gap-1.5 flex-wrap">
              {["All", "Active", "Idle", "Offline"].map((status) => (
                <Pressable
                  key={status}
                  onPress={() => setStatusFilter(status === "All" ? null : status)}
                  className="px-2.5 py-1.5 rounded-full border text-xs"
                  style={{
                    backgroundColor:
                      !statusFilter && status === "All"
                        ? colors.primary
                        : statusFilter === status
                          ? colors.primary
                          : colors.surface,
                    borderColor:
                      !statusFilter && status === "All"
                        ? colors.primary
                        : statusFilter === status
                          ? colors.primary
                          : colors.border,
                  }}
                >
                  <Text
                    className="text-xs font-semibold"
                    style={{
                      color:
                        !statusFilter && status === "All"
                          ? colors.background
                          : statusFilter === status
                            ? colors.background
                            : colors.foreground,
                    }}
                  >
                    {status}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Bus List */}
          <View className="flex-1">
            <FlatList
              data={filteredBuses}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <BusRow bus={item} colors={colors} onPress={() => handleBusPress(item)} />
              )}
              keyExtractor={(item) => item.id}
              ItemSeparatorComponent={() => (
                <View className="h-2" />
              )}
            />
          </View>

          {/* Spacer */}
          <View className="h-4" />
        </View>
      </ScrollView>

      {/* Bus Detail Modal */}
      <BusDetailModal
        visible={modalVisible}
        bus={selectedBus}
        onClose={() => {
          setModalVisible(false);
          setSelectedBus(null);
        }}
      />
    </ScreenContainer>
  );
}

/**
 * SummaryItem Component
 */
function SummaryItem({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  const colors = useColors();
  return (
    <View className="items-center gap-1">
      <Text className="text-xs text-muted">{label}</Text>
      <Text
        className="text-lg font-bold"
        style={{ color: color || colors.foreground }}
      >
        {value}
      </Text>
    </View>
  );
}

/**
 * BusRow Component - Displays a single bus in the list
 */
function BusRow({
  bus,
  colors,
  onPress,
}: {
  bus: (typeof buses)[0];
  colors: any;
  onPress: () => void;
}) {
  const statusColor =
    bus.status === "Active"
      ? colors.success
      : bus.status === "Idle"
        ? colors.warning
        : colors.error;

  return (
    <Pressable
      onPress={onPress}
      className="p-3 rounded-lg flex-row justify-between items-center"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
      }}
    >
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-2">
          <Text className="text-sm font-semibold text-foreground">{bus.id}</Text>
          <View
            className="px-2 py-0.5 rounded-full"
            style={{ backgroundColor: statusColor, opacity: 0.2 }}
          >
            <Text
              className="text-xs font-semibold"
              style={{ color: statusColor }}
            >
              {bus.status}
            </Text>
          </View>
        </View>
        <Text className="text-xs text-muted">
          Driver: {bus.conductor} • {bus.revenueToday}
        </Text>
      </View>

      <Pressable
        style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
      >
        <IconSymbol name="chevron.right" size={20} color={colors.muted} />
      </Pressable>
    </Pressable>
  );
}
