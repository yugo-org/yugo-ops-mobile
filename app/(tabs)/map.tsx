import { ScrollView, View, Text, Pressable } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useState } from "react";

/**
 * Live Map Screen - Real-time bus location tracking
 */
export default function MapScreen() {
  const colors = useColors();
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  // Mock bus locations
  const buses = [
    { id: "KA-01-001", x: "20%", y: "30%", status: "Active", conductor: "Ram B.", speed: "32 km/h" },
    { id: "KA-01-002", x: "40%", y: "50%", status: "Active", conductor: "Sita K.", speed: "28 km/h" },
    { id: "KA-01-003", x: "60%", y: "40%", status: "Active", conductor: "Hari M.", speed: "35 km/h" },
    { id: "KA-02-007", x: "30%", y: "70%", status: "Idle", conductor: "Priya S.", speed: "0 km/h" },
    { id: "KA-03-004", x: "80%", y: "60%", status: "Offline", conductor: "Rajan S.", speed: "N/A" },
  ];

  const filteredBuses = statusFilter
    ? buses.filter((b) => b.status === statusFilter)
    : buses;

  const selectedBus = buses.find((b) => b.id === selectedBusId);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return colors.primary;
      case "Idle":
        return colors.warning;
      case "Offline":
        return colors.error;
      default:
        return colors.muted;
    }
  };

  return (
    <ScreenContainer className="bg-background flex-1">
      <View className="flex-1 gap-3 px-4 py-3">
        {/* Header */}
        <Text className="text-xl font-bold text-foreground">Live Map</Text>

        {/* Filter Bar */}
        <View className="gap-1.5">
          <View className="flex-row items-center justify-between">
            <Text className="text-xs font-semibold text-muted">Route: All Routes</Text>
            <View className="flex-row items-center gap-1">
              <View
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: colors.success }}
              />
              <Text className="text-xs text-success font-semibold">LIVE</Text>
            </View>
          </View>

          {/* Status Filter Pills */}
          <View className="flex-row gap-1.5 flex-wrap">
            {["All", "Active", "Idle", "Offline"].map((status) => (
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
        </View>

        {/* Mock Map */}
        <View
          className="flex-1 rounded-lg relative overflow-hidden"
          style={{
            backgroundColor: "#0F1120",
            backgroundImage: "linear-gradient(90deg, #1a1a2e 1px, transparent 1px), linear-gradient(#1a1a2e 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        >
          {/* Grid lines background */}
          <View className="absolute inset-0" style={{ backgroundColor: "#0F1120" }} />

          {/* Route Lines (SVG-like) */}
          <View
            className="absolute"
            style={{
              width: "80%",
              height: "60%",
              left: "10%",
              top: "20%",
              borderWidth: 2,
              borderColor: colors.primary + "40",
              borderRadius: 8,
            }}
          />

          {/* Bus Markers */}
          {filteredBuses.map((bus) => (
            <Pressable
              key={bus.id}
              onPress={() => setSelectedBusId(bus.id)}
              className="absolute items-center justify-center"
              style={{
                left: bus.x as any,
                top: bus.y as any,
                transform: [{ translateX: -20 }, { translateY: -20 }] as any,
              }}
            >
              <View
                className="w-10 h-10 rounded-full items-center justify-center"
                style={{
                  backgroundColor: getStatusColor(bus.status),
                  opacity: bus.status === "Active" ? 1 : 0.7,
                }}
              >
                <Text className="text-xs font-bold text-white">{bus.id.split("-")[2]}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Bus Detail Panel */}
        {selectedBus && (
          <View
            className="p-3 rounded-lg gap-2"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
            }}
          >
            <View className="flex-row justify-between items-start">
              <View className="flex-1 gap-1">
                <Text className="text-base font-bold text-foreground">
                  {selectedBus.id}
                </Text>
                <View className="gap-1">
                  <View className="flex-row justify-between">
                    <Text className="text-xs text-muted">Conductor:</Text>
                    <Text className="text-xs font-semibold text-foreground">
                      {selectedBus.conductor}
                    </Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-xs text-muted">Speed:</Text>
                    <Text className="text-xs font-semibold text-foreground">
                      {selectedBus.speed}
                    </Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-xs text-muted">Status:</Text>
                    <View
                      className="px-2 py-1 rounded-full"
                      style={{
                        backgroundColor: getStatusColor(selectedBus.status) + "20",
                      }}
                    >
                      <Text
                        className="text-xs font-semibold"
                        style={{ color: getStatusColor(selectedBus.status) }}
                      >
                        {selectedBus.status}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
              <Pressable onPress={() => setSelectedBusId(null)}>
                <IconSymbol name="xmark" size={18} color={colors.muted} />
              </Pressable>
            </View>

            <Pressable
              className="py-1.5 px-3 rounded-lg items-center border"
              style={{ borderColor: colors.primary }}
            >
              <Text className="text-xs font-semibold text-primary">
                View Trip Log
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}
