import "@/global.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { LogBox } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import "@/lib/_core/nativewind-pressable";
import { ThemeProvider } from "@/lib/theme-provider";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";

import { createQueryClient } from "@/lib/query-client";
import { AuthProvider } from "@/lib/auth/auth-provider";
import { AlertHost } from "@/lib/alert";

// expo-router's internal Toast/Navigator/ErrorBoundary still import SafeAreaView
// from "react-native" directly; our own code uses react-native-safe-area-context.
LogBox.ignoreLogs(["SafeAreaView has been deprecated"]);

export const unstable_settings = {
  anchor: "(tabs)",
  initialRouteName: "login",
};

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);

  return (
    <ThemeProvider>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="login" options={{ presentation: "fullScreenModal" }} />
                <Stack.Screen name="forgot-password" options={{ presentation: "fullScreenModal" }} />
                <Stack.Screen name="(tabs)" />
              </Stack>
              <StatusBar style="auto" />
              <AlertHost />
            </AuthProvider>
          </QueryClientProvider>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
