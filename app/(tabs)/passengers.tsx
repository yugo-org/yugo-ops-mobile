import { ScrollView, View, Text, Pressable, FlatList, TextInput } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { passengers } from "@/lib/mock-data";
import { useState } from "react";

/**
 * Passengers Screen - Manage passenger accounts and wallet balances
 */
export default function PassengersScreen() {
  const colors = useColors();
  const [searchText, setSearchText] = useState("");
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [selectedPassengerId, setSelectedPassengerId] = useState<string | null>(null);

  // Filter passengers
  const filteredPassengers = passengers.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchText.toLowerCase()) ||
      p.id.toLowerCase().includes(searchText.toLowerCase());
    const matchesType = !typeFilter || p.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const selectedPassenger = passengers.find((p) => p.id === selectedPassengerId);

  const passengerTypes = ["Regular", "Student", "Senior", "Staff"];
  const activeCount = passengers.filter((p) => p.status === "Active").length;

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        <View className="flex-1 gap-3 px-4 py-3">
          {/* Header */}
          <View className="gap-0.5">
            <Text className="text-xl font-bold text-foreground">Passengers</Text>
            <Text className="text-xs text-muted">
              {passengers.length} registered · {activeCount} active
            </Text>
          </View>

          {/* Search */}
          <View
            className="flex-row items-center px-3 py-2 rounded-lg border"
            style={{ borderColor: colors.border }}
          >
            <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
            <TextInput
              placeholder="Search by name, phone, ID..."
              placeholderTextColor={colors.muted}
              value={searchText}
              onChangeText={setSearchText}
              className="flex-1 ml-2 text-foreground"
            />
          </View>

          {/* Type Filter */}
          <View className="gap-1.5">
            <Text className="text-xs text-muted font-semibold uppercase">
              Filter by Type
            </Text>
            <View className="flex-row gap-1.5 flex-wrap">
              {["All", ...passengerTypes].map((type) => (
                <Pressable
                  key={type}
                  onPress={() => setTypeFilter(type === "All" ? null : type)}
                  className="px-2.5 py-1.5 rounded-full border"
                  style={{
                    backgroundColor:
                      !typeFilter && type === "All"
                        ? colors.primary
                        : typeFilter === type
                          ? colors.primary
                          : "transparent",
                    borderColor: colors.border,
                  }}
                >
                  <Text
                    className="text-xs font-semibold whitespace-nowrap"
                    style={{
                      color:
                        !typeFilter && type === "All"
                          ? "white"
                          : typeFilter === type
                            ? "white"
                            : colors.muted,
                    }}
                  >
                    {type}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Passengers List */}
          <View className="gap-1.5 flex-1">
            <FlatList
              data={filteredPassengers}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <PassengerRow
                  passenger={item}
                  colors={colors}
                  isSelected={selectedPassengerId === item.id}
                  onPress={() => setSelectedPassengerId(item.id)}
                />
              )}
              keyExtractor={(item) => item.id}
              ItemSeparatorComponent={() => (
                <View className="h-2" />
              )}
              ListEmptyComponent={
                <View className="py-8 items-center">
                  <IconSymbol name="person.fill" size={40} color={colors.muted} />
                  <Text className="text-sm text-muted mt-2">No passengers found</Text>
                </View>
              }
            />
          </View>

          {/* Pagination */}
          <View className="items-center">
            <Text className="text-xs text-muted">
              Showing 1-{Math.min(10, filteredPassengers.length)} of{" "}
              {filteredPassengers.length} passengers
            </Text>
          </View>

          {/* Detail Panel */}
          {selectedPassenger && (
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
                    {selectedPassenger.name}
                  </Text>
                  <Text className="text-xs text-muted">
                    {selectedPassenger.id}
                  </Text>
                </View>
                <Pressable onPress={() => setSelectedPassengerId(null)}>
                  <IconSymbol name="xmark" size={20} color={colors.muted} />
                </Pressable>
              </View>

              {/* Profile Section */}
              <View className="gap-2 pb-3 border-b" style={{ borderBottomColor: colors.border }}>
                <DetailItem
                  label="Type"
                  value={selectedPassenger.type}
                  colors={colors}
                />
                <DetailItem
                  label="Phone"
                  value={selectedPassenger.phone}
                  colors={colors}
                />
                <DetailItem
                  label="Total Trips"
                  value={selectedPassenger.totalTrips.toString()}
                  colors={colors}
                />
                <DetailItem
                  label="Last Trip"
                  value={selectedPassenger.lastTrip}
                  colors={colors}
                />
              </View>

              {/* Wallet Section */}
              <View className="gap-2 pb-3 border-b" style={{ borderBottomColor: colors.border }}>
                <Text className="text-sm font-semibold text-foreground">
                  Wallet
                </Text>
                <View
                  className="p-3 rounded-lg"
                  style={{
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    borderWidth: 1,
                  }}
                >
                  <Text className="text-xs text-muted mb-1">Balance</Text>
                  <Text
                    className="text-2xl font-bold text-primary"
                    style={{ fontFamily: "Geist Mono" }}
                  >
                    {selectedPassenger.walletBalance}
                  </Text>
                </View>
                <Text className="text-xs text-muted">Khalti linked</Text>
              </View>

              {/* Action Buttons */}
              <View className="gap-2">
                <Pressable
                  className="py-2 px-3 rounded-lg items-center border"
                  style={{ borderColor: colors.primary }}
                >
                  <Text className="text-sm font-semibold text-primary">
                    Adjust Balance
                  </Text>
                </Pressable>
                <Pressable
                  className="py-2 px-3 rounded-lg items-center border"
                  style={{ borderColor: colors.error }}
                >
                  <Text className="text-sm font-semibold text-error">
                    Suspend Account
                  </Text>
                </Pressable>
              </View>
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
 * PassengerRow Component
 */
function PassengerRow({
  passenger,
  colors,
  isSelected,
  onPress,
}: {
  passenger: (typeof passengers)[0];
  colors: any;
  isSelected: boolean;
  onPress: () => void;
}) {
  const statusColor =
    passenger.status === "Active"
      ? colors.success
      : passenger.status === "Low Balance"
        ? colors.warning
        : colors.error;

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
              {passenger.name}
            </Text>
            <View
              className="px-2 py-1 rounded-full"
              style={{ backgroundColor: statusColor + "20" }}
            >
              <Text
                className="text-xs font-semibold"
                style={{ color: statusColor }}
              >
                {passenger.status}
              </Text>
            </View>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-xs text-muted">{passenger.type}</Text>
            <Text
              className="text-xs font-bold text-foreground"
              style={{ fontFamily: "Geist Mono" }}
            >
              {passenger.walletBalance}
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
