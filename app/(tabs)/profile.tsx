import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Card } from "@/components/ui/card";
import { ScreenContainer } from "@/components/screen-container";
import { env } from "@/config/env";
import { useColors } from "@/hooks/use-colors";
import { useCurrentAssignment } from "@/hooks/queries/use-assignment";
import { useAuthStore } from "@/lib/stores/auth-store";

export default function ProfileScreen() {
  const colors = useColors();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { assignment } = useCurrentAssignment();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    Alert.alert("Log out?", "You can log back in with your phone number and password.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          setLoggingOut(true);
          await logout();
          setLoggingOut(false);
        },
      },
    ]);
  };

  const styles = StyleSheet.create({
    content: { padding: 16, gap: 12, paddingBottom: 32 },
    title: { fontSize: 22, fontWeight: "700", color: colors.foreground },
    avatarRow: { flexDirection: "row", alignItems: "center", gap: 14 },
    avatar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { color: "#FFFFFF", fontSize: 22, fontWeight: "800" },
    name: { fontSize: 18, fontWeight: "700", color: colors.foreground },
    phone: { fontSize: 13, color: colors.muted, marginTop: 2 },
    roleBadge: {
      alignSelf: "flex-start",
      marginTop: 6,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    roleText: { fontSize: 11, fontWeight: "700", color: colors.primary },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 10,
    },
    infoLabel: { flex: 1, fontSize: 14, color: colors.muted },
    infoValue: { fontSize: 14, fontWeight: "600", color: colors.foreground },
    logoutButton: {
      minHeight: 48,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: colors.error,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 8,
      marginTop: 8,
    },
    logoutText: { color: colors.error, fontSize: 15, fontWeight: "700" },
    footer: { fontSize: 12, color: colors.muted, textAlign: "center", marginTop: 8 },
  });

  const initials =
    user?.fullName
      ?.split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() ?? "?";

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Profile</Text>

        <Card padding="lg">
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{user?.fullName ?? "Operator"}</Text>
              <Text style={styles.phone}>{user?.phone ?? ""}</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>{user?.role ?? "OPERATOR"}</Text>
              </View>
            </View>
          </View>
        </Card>

        <Card padding="lg">
          <View style={styles.infoRow}>
            <MaterialIcons name="directions-bus" size={20} color={colors.muted} />
            <Text style={styles.infoLabel}>Assigned vehicle</Text>
            <Text style={styles.infoValue}>
              {assignment?.vehicle.registrationNumber ?? "None"}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <MaterialIcons name="route" size={20} color={colors.muted} />
            <Text style={styles.infoLabel}>Assigned route</Text>
            <Text style={styles.infoValue}>{assignment?.route.code ?? "None"}</Text>
          </View>
          <View style={styles.infoRow}>
            <MaterialIcons name="verified-user" size={20} color={colors.muted} />
            <Text style={styles.infoLabel}>KYC status</Text>
            <Text style={styles.infoValue}>{user?.kycStatus ?? "—"}</Text>
          </View>
        </Card>

        <Pressable
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loggingOut}
          accessibilityRole="button"
          accessibilityLabel="Log out"
        >
          {loggingOut ? (
            <ActivityIndicator color={colors.error} size="small" />
          ) : (
            <MaterialIcons name="logout" size={20} color={colors.error} />
          )}
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>

        <Text style={styles.footer}>
          Yugo Operator v1.0.0{env.useMocks ? " · MOCK MODE" : ""}
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
}
