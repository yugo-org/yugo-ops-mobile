import { ScrollView, View, Text, Pressable, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { routes, routeStops, routeFares } from "@/lib/mock-data";
import { useState } from "react";

/**
 * Routes & Stops Screen - Manage routes and stop configuration
 */
export default function RoutesScreen() {
  const colors = useColors();
  const [selectedRouteId, setSelectedRouteId] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<"stops" | "fares">("stops");

  const selectedRoute = routes.find((r) => r.id === selectedRouteId);
  const stops = routeStops[selectedRouteId as keyof typeof routeStops] || [];
  const fares = routeFares[selectedRouteId as keyof typeof routeFares] || [];

  const routeColorMap: Record<string, string> = {
    purple: "#5B21B6",
    blue: "#3B82F6",
    green: "#10B981",
    yellow: "#F59E0B",
    red: "#EF4444",
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        <View className="flex-1 gap-3 px-4 py-3">
          {/* Header */}
          <View className="flex-row justify-between items-center">
            <Text className="text-xl font-bold text-foreground">Routes</Text>
            <Pressable
              className="px-4 py-2 rounded-lg"
              style={{ backgroundColor: colors.primary }}
            >
              <Text className="text-sm font-semibold text-white">Add Route</Text>
            </Pressable>
          </View>

          {/* Routes List */}
          <View className="gap-1.5">
            <Text className="text-xs font-semibold text-muted uppercase">Available Routes</Text>
            <FlatList
              data={routes}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <RouteCard
                  route={item}
                  isSelected={selectedRouteId === item.id}
                  onPress={() => setSelectedRouteId(item.id)}
                  colors={colors}
                  routeColorMap={routeColorMap}
                />
              )}
              keyExtractor={(item) => item.id.toString()}
              ItemSeparatorComponent={() => <View className="h-1.5" />}
            />
          </View>

          {/* Route Detail Section */}
          {selectedRoute && (
            <View
              className="p-3 rounded-lg gap-2"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
              }}
            >
              <View className="gap-0.5">
                <Text className="text-base font-bold text-foreground">
                  {selectedRoute.name}
                </Text>
                <Text className="text-xs text-muted">
                  {selectedRoute.stops} stops · {selectedRoute.distance} · Base fare {selectedRoute.baseFare}
                </Text>
              </View>

              {/* Tabs */}
              <View className="flex-row gap-1.5 border-b" style={{ borderBottomColor: colors.border }}>
                {["stops", "fares"].map((tab) => (
                  <Pressable
                    key={tab}
                    onPress={() => setActiveTab(tab as "stops" | "fares")}
                    className="pb-2 px-2"
                    style={{
                      borderBottomWidth: activeTab === tab ? 2 : 0,
                      borderBottomColor: colors.primary,
                    }}
                  >
                    <Text
                    className="text-xs font-semibold capitalize"
                      style={{
                        color: activeTab === tab ? colors.primary : colors.muted,
                      }}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Stops Tab */}
              {activeTab === "stops" && (
                <View className="gap-1.5">
                  {stops.map((stop, index) => (
                    <View key={index} className="flex-row items-start gap-3">
                      <View
                        className="w-8 h-8 rounded-full items-center justify-center"
                        style={{ backgroundColor: colors.primary + "20" }}
                      >
                        <Text className="text-xs font-bold text-primary">
                          {stop.number}
                        </Text>
                      </View>
                      <View className="flex-1 gap-1">
                        <Text className="text-sm font-semibold text-foreground">
                          {stop.name}
                        </Text>
                        <Text className="text-xs text-muted">{stop.distance}</Text>
                      </View>
                      <Pressable>
                        <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                      </Pressable>
                    </View>
                  ))}
                  <Pressable
                    className="mt-2 py-2 px-3 rounded-lg border items-center"
                    style={{ borderColor: colors.primary }}
                  >
                    <Text className="text-sm font-semibold text-primary">
                      + Add Stop
                    </Text>
                  </Pressable>
                </View>
              )}

              {/* Fares Tab */}
              {activeTab === "fares" && (
                <View className="gap-1.5">
                  {/* Fare Table Header */}
                  <View className="flex-row gap-2 pb-2 border-b" style={{ borderBottomColor: colors.border }}>
                    <Text className="flex-1 text-xs font-bold text-muted">Type</Text>
                    <Text className="flex-1 text-xs font-bold text-muted">Base</Text>
                    <Text className="flex-1 text-xs font-bold text-muted">Per KM</Text>
                    <Text className="flex-1 text-xs font-bold text-muted">Max</Text>
                  </View>

                  {/* Fare Rows */}
                  {fares.map((fare, index) => (
                    <View key={index} className="flex-row gap-2 py-2">
                      <Text className="flex-1 text-sm font-semibold text-foreground">
                        {fare.type}
                      </Text>
                      <Text
                        className="flex-1 text-sm text-foreground"
                        style={{ fontFamily: "Geist Mono" }}
                      >
                        {fare.baseFare}
                      </Text>
                      <Text
                        className="flex-1 text-sm text-foreground"
                        style={{ fontFamily: "Geist Mono" }}
                      >
                        {fare.perKm}
                      </Text>
                      <Text
                        className="flex-1 text-sm text-foreground"
                        style={{ fontFamily: "Geist Mono" }}
                      >
                        {fare.maxFare}
                      </Text>
                    </View>
                  ))}

                  <Pressable
                    className="mt-2 py-2 px-3 rounded-lg items-center"
                    style={{ backgroundColor: colors.primary }}
                  >
                    <Text className="text-sm font-semibold text-white">
                      Save Fare Config
                    </Text>
                  </Pressable>
                </View>
              )}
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
 * RouteCard Component
 */
function RouteCard({
  route,
  isSelected,
  onPress,
  colors,
  routeColorMap,
}: {
  route: (typeof routes)[0];
  isSelected: boolean;
  onPress: () => void;
  colors: any;
  routeColorMap: Record<string, string>;
}) {
  const routeColor = routeColorMap[route.color] || colors.primary;

  return (
    <Pressable
      onPress={onPress}
      className="p-3 rounded-lg border"
      style={{
        backgroundColor: isSelected ? colors.primary + "10" : colors.surface,
        borderColor: isSelected ? colors.primary : colors.border,
        borderLeftWidth: 4,
        borderLeftColor: routeColor,
      }}
    >
      <View className="gap-1">
        <Text className="text-sm font-bold text-foreground">{route.name}</Text>
        <Text className="text-xs text-muted">
          {route.stops} stops · {route.distance} · {route.baseFare}
        </Text>
        <View className="mt-1">
          <View
            className="px-2 py-1 rounded-full self-start"
            style={{ backgroundColor: colors.success + "20" }}
          >
            <Text className="text-xs font-semibold text-success">
              {route.activeBuses} active buses
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
