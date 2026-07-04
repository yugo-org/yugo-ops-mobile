import { ScrollView, View, Text, Pressable, FlatList, TextInput } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { conductors } from "@/lib/mock-data";
import { useState } from "react";

/**
 * Conductors Screen - Manage conductor accounts and tokens
 */
export default function ConductorsScreen() {
  const colors = useColors();
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [selectedConductorId, setSelectedConductorId] = useState<string | null>(null);

  // Filter conductors
  const filteredConductors = conductors.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchText.toLowerCase()) ||
      c.id.toLowerCase().includes(searchText.toLowerCase());
    const matchesStatus = !statusFilter || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const selectedConductor = conductors.find((c) => c.id === selectedConductorId);

  const activeCount = conductors.filter((c) => c.status === "Active").length;

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        <View className="flex-1 gap-3 px-4 py-3">
          {/* Header */}
          <View className="flex-row justify-between items-center">
            <Text className="text-xl font-bold text-foreground">Conductors</Text>
            <Pressable
              className="px-4 py-2 rounded-lg"
              style={{ backgroundColor: colors.primary }}
            >
              <Text className="text-sm font-semibold text-white">Add</Text>
            </Pressable>
          </View>

          {/* Summary */}
          <View
            className="p-3 rounded-lg"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
            }}
          >
            <Text className="text-xs text-muted font-semibold uppercase mb-1">
              Summary
            </Text>
            <View className="flex-row justify-between">
              <Text className="text-sm font-bold text-foreground">
                {conductors.length} total
              </Text>
              <Text className="text-sm font-bold text-success">
                {activeCount} active
              </Text>
            </View>
          </View>

          {/* Search */}
          <View
            className="flex-row items-center px-3 py-2 rounded-lg border"
            style={{ borderColor: colors.border }}
          >
            <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
            <TextInput
              placeholder="Search by name or ID..."
              placeholderTextColor={colors.muted}
              value={searchText}
              onChangeText={setSearchText}
              className="flex-1 ml-2 text-foreground"
            />
          </View>

          {/* Status Filter */}
          <View className="flex-row gap-1.5 flex-wrap">
            {["All", "Active", "Idle"].map((status) => (
              <Pressable
                key={status}
                onPress={() => setStatusFilter(status === "All" ? null : status)}
                className="px-2.5 py-1.5 rounded-full border"
                style={{
                  backgroundColor:
                    !statusFilter && status === "All"
                      ? colors.primary
                      : statusFilter === status
                        ? colors.primary
                        : "transparent",
                  borderColor: colors.border,
                }}
              >
                <Text
                  className="text-xs font-semibold whitespace-nowrap"
                  style={{
                    color:
                      !statusFilter && status === "All"
                        ? "white"
                        : statusFilter === status
                          ? "white"
                          : colors.muted,
                  }}
                >
                  {status}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Conductors List */}
          <View className="gap-1.5 flex-1">
            <FlatList
              data={filteredConductors}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <ConductorRow
                  conductor={item}
                  colors={colors}
                  isSelected={selectedConductorId === item.id}
                  onPress={() => setSelectedConductorId(item.id)}
                />
              )}
              keyExtractor={(item) => item.id}
              ItemSeparatorComponent={() => (
                <View className="h-2" />
              )}
              ListEmptyComponent={
                <View className="py-8 items-center">
                  <IconSymbol name="person.fill" size={40} color={colors.muted} />
                  <Text className="text-sm text-muted mt-2">No conductors found</Text>
                </View>
              }
            />
          </View>

          {/* Pagination */}
          <View className="items-center">
            <Text className="text-xs text-muted">
              Showing 1-{Math.min(10, filteredConductors.length)} of{" "}
              {filteredConductors.length} conductors
            </Text>
          </View>

          {/* Detail Panel */}
          {selectedConductor && (
            <View
              className="p-4 rounded-lg gap-3 mt-4"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
              }}
            >
              <View className="flex-row justify-between items-start">
                <View className="flex-1">
                  <Text className="text-lg font-bold text-foreground">
                    {selectedConductor.name}
                  </Text>
                  <Text className="text-xs text-muted">
                    {selectedConductor.id}
                  </Text>
                </View>
                <Pressable onPress={() => setSelectedConductorId(null)}>
                  <IconSymbol name="xmark" size={20} color={colors.muted} />
                </Pressable>
              </View>

              {/* Profile Section */}
              <View className="gap-2 pb-3 border-b" style={{ borderBottomColor: colors.border }}>
                <DetailItem
                  label="Route"
                  value={selectedConductor.route}
                  colors={colors}
                />
                <View className="flex-row justify-between">
                  <Text className="text-xs text-muted">Status</Text>
                  <View
                    className="px-2 py-1 rounded-full"
                    style={{
                      backgroundColor:
                        selectedConductor.status === "Active"
                          ? colors.success + "20"
                          : colors.warning + "20",
                    }}
                  >
                    <Text
                      className="text-xs font-semibold"
                      style={{
                        color:
                          selectedConductor.status === "Active"
                            ? colors.success
                            : colors.warning,
                      }}
                    >
                      {selectedConductor.status}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Performance Section */}
              <View className="gap-2 pb-3 border-b" style={{ borderBottomColor: colors.border }}>
                <Text className="text-sm font-semibold text-foreground">
                  Today's Performance
                </Text>
                <DetailItem
                  label="Trips"
                  value={selectedConductor.tripsToday.toString()}
                  colors={colors}
                />
                <DetailItem
                  label="Revenue"
                  value={selectedConductor.revenueToday}
                  colors={colors}
                  isMono
                />
              </View>

              {/* Token Section */}
              <View className="gap-2 pb-3 border-b" style={{ borderBottomColor: colors.border }}>
                <Text className="text-sm font-semibold text-foreground">
                  Token Status
                </Text>
                <View
                  className="p-3 rounded-lg"
                  style={{
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    borderWidth: 1,
                  }}
                >
                  <Text className="text-xs text-muted mb-1">Expires In</Text>
                  <Text
                    className="text-2xl font-bold text-primary"
                    style={{ fontFamily: "Geist Mono" }}
                  >
                    {selectedConductor.tokenExpires}
                  </Text>
                </View>
              </View>

              {/* Action Buttons */}
              <Pressable
                className="py-2 px-3 rounded-lg items-center border"
                style={{ borderColor: colors.primary }}
              >
                <Text className="text-sm font-semibold text-primary">
                  Renew Token
                </Text>
              </Pressable>
            </View>
          )}

          {/* Spacer */}
          <View className="h-4" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

/**
 * ConductorRow Component
 */
function ConductorRow({
  conductor,
  colors,
  isSelected,
  onPress,
}: {
  conductor: (typeof conductors)[0];
  colors: any;
  isSelected: boolean;
  onPress: () => void;
}) {
  const statusColor =
    conductor.status === "Active" ? colors.success : colors.warning;

  return (
    <Pressable
      onPress={onPress}
      className="p-3 rounded-lg"
      style={{
        backgroundColor: isSelected ? colors.primary + "10" : colors.surface,
        borderColor: isSelected ? colors.primary : colors.border,
        borderWidth: 1,
      }}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-1 gap-1">
          <View className="flex-row items-center gap-2">
            <Text className="text-sm font-bold text-foreground">
              {conductor.name}
            </Text>
            <View
              className="px-2 py-1 rounded-full"
              style={{ backgroundColor: statusColor + "20" }}
            >
              <Text
                className="text-xs font-semibold"
                style={{ color: statusColor }}
              >
                {conductor.status}
              </Text>
            </View>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-xs text-muted">{conductor.route}</Text>
            <Text
              className="text-xs font-bold text-foreground"
              style={{ fontFamily: "Geist Mono" }}
            >
              {conductor.revenueToday}
            </Text>
          </View>
        </View>
        <IconSymbol name="chevron.right" size={20} color={colors.muted} />
      </View>
    </Pressable>
  );
}

/**
 * DetailItem Component
 */
function DetailItem({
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
