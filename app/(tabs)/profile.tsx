import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  ActivityIndicator,
  } from "react-native";
import { showAlert } from "@/lib/alert";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { env } from "@/config/env";
import { useColors } from "@/hooks/use-colors";
import { useCurrentAssignment } from "@/hooks/queries/use-assignment";
import { useAuthStore } from "@/lib/stores/auth-store";
import { MaterialIcons } from "@expo/vector-icons";

function getInitials(fullName: string): string {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export default function ProfileScreen() {
  const colors = useColors();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { assignment } = useCurrentAssignment();
  const [loggingOut, setLoggingOut] = useState(false);
  const { width } = useWindowDimensions();

  const isSmallScreen = width < 480;
  const horizontalPadding = isSmallScreen ? 16 : 24;

  const handleLogout = () => {
    showAlert("Log out?", "You can log back in with your phone number and password.", [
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
    header: {
      marginTop: 16,
      marginBottom: isSmallScreen ? 16 : 24,
      paddingHorizontal: horizontalPadding,
    },
    title: {
      fontSize: isSmallScreen ? 20 : 24,
      fontWeight: "700",
      color: colors.foreground,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: isSmallScreen ? 12 : 14,
      borderWidth: 1,
      borderColor: colors.border,
      padding: isSmallScreen ? 16 : 20,
      marginHorizontal: horizontalPadding,
      marginBottom: isSmallScreen ? 12 : 16,
    },
    avatarRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
    },
    avatar: {
      width: isSmallScreen ? 52 : 60,
      height: isSmallScreen ? 52 : 60,
      borderRadius: isSmallScreen ? 26 : 30,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: {
      color: colors.background,
      fontSize: isSmallScreen ? 20 : 24,
      fontWeight: "800",
    },
    name: {
      fontSize: isSmallScreen ? 16 : 18,
      fontWeight: "700",
      color: colors.foreground,
    },
    phone: {
      fontSize: isSmallScreen ? 12 : 13,
      color: colors.muted,
      marginTop: 2,
    },
    roleBadge: {
      alignSelf: "flex-start",
      marginTop: 6,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 999,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    roleText: {
      fontSize: 11,
      fontWeight: "700",
      color: colors.primary,
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: isSmallScreen ? 8 : 10,
    },
    infoLabel: {
      flex: 1,
      fontSize: isSmallScreen ? 13 : 14,
      color: colors.muted,
    },
    infoValue: {
      fontSize: isSmallScreen ? 13 : 14,
      fontWeight: "600",
      color: colors.foreground,
      flexShrink: 1,
      textAlign: "right",
    },
    logoutButton: {
      minHeight: 48,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: colors.error,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 8,
      marginHorizontal: horizontalPadding,
      marginTop: 4,
    },
    logoutText: {
      color: colors.error,
      fontSize: isSmallScreen ? 14 : 15,
      fontWeight: "700",
    },
    footer: {
      fontSize: isSmallScreen ? 11 : 12,
      color: colors.muted,
      textAlign: "center",
      marginTop: 16,
      marginBottom: 24,
    },
  });

  return (
    <ScreenContainer containerClassName="bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.fullName ? getInitials(user.fullName) : "?"}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
                {user?.fullName ?? "Operator"}
              </Text>
              <Text style={styles.phone}>{user?.phone ?? ""}</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>{user?.role ?? "OPERATOR"}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.card}>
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
          {user?.email ? (
            <View style={styles.infoRow}>
              <MaterialIcons name="email" size={20} color={colors.muted} />
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue} numberOfLines={1} ellipsizeMode="middle">
                {user.email}
              </Text>
            </View>
          ) : null}
        </View>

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
