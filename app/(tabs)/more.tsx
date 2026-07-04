import { ScrollView, View, Text, Pressable, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useRouter } from "expo-router";
import { useState } from "react";

/**
 * More Screen - Navigation hub for secondary screens and settings
 */
export default function MoreScreen() {
  const colors = useColors();
  const router = useRouter();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const menuSections = [
    {
      id: "operations",
      title: "Operations",
      icon: "list.bullet",
      items: [
        { name: "Routes & Stops", icon: "list.bullet", route: "routes" },
        { name: "Trip Logs", icon: "list.bullet", route: "trips" },
      ],
    },
    {
      id: "people",
      title: "People",
      icon: "person.fill",
      items: [
        { name: "Passengers", icon: "person.fill", route: "passengers" },
        { name: "Conductors", icon: "person.fill", route: "conductors" },
      ],
    },
    {
      id: "system",
      title: "System",
      icon: "gear",
      items: [
        { name: "Settings", icon: "gear", route: "settings" },
      ],
    },
  ];

  const handleNavigate = (route: string) => {
    router.push(`/(tabs)/${route}` as any);
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        <View className="flex-1 gap-4 p-4">
          {/* Header */}
          <View className="gap-1">
            <Text className="text-2xl font-bold text-foreground">More</Text>
            <Text className="text-sm text-muted">Additional features and settings</Text>
          </View>

          {/* Quick Stats */}
          <View
            className="p-4 rounded-lg gap-2"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
            }}
          >
            <Text className="text-xs text-muted font-semibold uppercase">Quick Overview</Text>
            <View className="flex-row justify-between">
              <QuickStat label="Routes" value="5" colors={colors} />
              <QuickStat label="Passengers" value="1.2K" colors={colors} />
              <QuickStat label="Conductors" value="28" colors={colors} />
            </View>
          </View>

          {/* Menu Sections */}
          <View className="gap-3">
            {menuSections.map((section) => (
              <View key={section.id} className="gap-2">
                <Pressable
                  onPress={() =>
                    setExpandedSection(
                      expandedSection === section.id ? null : section.id
                    )
                  }
                  className="flex-row items-center justify-between px-3 py-2"
                >
                  <View className="flex-row items-center gap-2">
                    <View
                      className="w-8 h-8 rounded-lg items-center justify-center"
                      style={{ backgroundColor: colors.primary + "20" }}
                    >
                      <IconSymbol
                        name={section.icon as any}
                        size={18}
                        color={colors.primary}
                      />
                    </View>
                    <Text className="text-sm font-bold text-foreground">
                      {section.title}
                    </Text>
                  </View>
                  <IconSymbol
                    name="chevron.right"
                    size={20}
                    color={colors.muted}
                    style={{
                      transform: [
                        {
                          rotate:
                            expandedSection === section.id ? "90deg" : "0deg",
                        },
                      ],
                    }}
                  />
                </Pressable>

                {/* Menu Items */}
                {expandedSection === section.id && (
                  <View className="gap-2 pl-4">
                    {section.items.map((item) => (
                      <Pressable
                        key={item.route}
                        onPress={() => router.push(`/(tabs)/${item.route}` as any)}
                        className="flex-row items-center justify-between p-3 rounded-lg"
                        style={{
                          backgroundColor: colors.background,
                          borderColor: colors.border,
                          borderWidth: 1,
                        }}
                      >
                        <View className="flex-row items-center gap-2 flex-1">
                          <IconSymbol
                            name={item.icon as any}
                            size={20}
                            color={colors.primary}
                          />
                          <Text className="text-sm font-semibold text-foreground">
                            {item.name}
                          </Text>
                        </View>
                        <IconSymbol
                          name="chevron.right"
                          size={18}
                          color={colors.muted}
                        />
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* User Section */}
          <View
            className="p-4 rounded-lg gap-3 mt-4"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
            }}
          >
            <View className="flex-row items-center gap-3">
              <View
                className="w-12 h-12 rounded-full items-center justify-center"
                style={{ backgroundColor: colors.primary }}
              >
                <IconSymbol name="person.fill" size={24} color="white" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-foreground">
                  Admin User
                </Text>
                <Text className="text-xs text-muted">Super Admin</Text>
              </View>
            </View>

            <Pressable
              className="py-2 px-3 rounded-lg border items-center"
              style={{ borderColor: colors.error }}
            >
              <Text className="text-sm font-semibold text-error">Logout</Text>
            </Pressable>
          </View>

          {/* App Version */}
          <View className="items-center pt-4 border-t" style={{ borderTopColor: colors.border }}>
            <Text className="text-xs text-muted">Yugo Ops Mobile v1.0.0</Text>
          </View>

          {/* Spacer */}
          <View className="h-4" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

/**
 * QuickStat Component
 */
function QuickStat({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: any;
}) {
  return (
    <View className="flex-1 items-center gap-1">
      <Text className="text-lg font-bold text-primary">{value}</Text>
      <Text className="text-xs text-muted">{label}</Text>
    </View>
  );
}
