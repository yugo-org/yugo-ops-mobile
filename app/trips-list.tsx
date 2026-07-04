import { View, Text, ScrollView, FlatList, TextInput, Pressable } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { recentTrips } from "@/lib/mock-data";
import { useState } from "react";
import { useRouter } from "expo-router";
import { ListItemCard, SectionCard } from "@/components/card-components";

/**
 * Trips List Page - Full list of all trips
 */
export default function TripsListScreen() {
  const colors = useColors();
  const router = useRouter();
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const filteredTrips = recentTrips.filter((trip) => {
    const matchesSearch =
      trip.id.toLowerCase().includes(searchText.toLowerCase()) ||
      trip.route.toLowerCase().includes(searchText.toLowerCase());
    const matchesStatus = !statusFilter || trip.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 gap-3 px-4 py-3">
          {/* Header */}
          <View className="flex-row items-center gap-3">
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
            </Pressable>
            <Text className="text-2xl font-bold text-foreground flex-1">
              All Trips
            </Text>
          </View>

          {/* Search */}
          <View
            className="flex-row items-center px-3 py-2 rounded-lg border"
            style={{ borderColor: colors.border }}
          >
            <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
            <TextInput
              placeholder="Search trips..."
              placeholderTextColor={colors.muted}
              value={searchText}
              onChangeText={setSearchText}
              className="flex-1 ml-2 text-foreground"
            />
          </View>

          {/* Status Filters */}
          <View className="flex-row gap-1.5 flex-wrap">
            {["All", "Synced", "Pending", "Failed"].map((status) => (
              <Pressable
                key={status}
                onPress={() => setStatusFilter(status === "All" ? null : status)}
                className="px-3 py-1.5 rounded-full border"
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

          {/* Trips List */}
          <View className="flex-1">
            <FlatList
              data={filteredTrips}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <ListItemCard
                  title={item.id}
                  subtitle={`${item.route} • ${item.conductor}`}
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
              ItemSeparatorComponent={() => <View className="h-2" />}
            />
          </View>

          <View className="h-4" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
