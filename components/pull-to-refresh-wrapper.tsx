import { RefreshControl, ScrollViewProps, ScrollView } from "react-native";
import { useCallback, useState } from "react";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/use-colors";

interface PullToRefreshWrapperProps extends ScrollViewProps {
  onRefresh?: () => Promise<void> | void;
  children: React.ReactNode;
}

/**
 * PullToRefreshWrapper - Wraps ScrollView with pull-to-refresh functionality
 * Includes animated spinner and haptic feedback on refresh
 *
 * Usage:
 * ```tsx
 * <PullToRefreshWrapper onRefresh={async () => { await fetchData(); }}>
 *   <YourContent />
 * </PullToRefreshWrapper>
 * ```
 */
export function PullToRefreshWrapper({
  onRefresh,
  children,
  ...props
}: PullToRefreshWrapperProps) {
  const colors = useColors();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);

    // Trigger haptic feedback on refresh start
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      // Haptics not available on web
    }

    // Simulate data fetch delay (replace with actual API call)
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Call custom refresh handler if provided
    if (onRefresh) {
      try {
        await onRefresh();
      } catch (error) {
        console.error("Refresh failed:", error);
      }
    }

    // Trigger success haptic feedback
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      // Haptics not available on web
    }

    setIsRefreshing(false);
  }, [onRefresh]);

  return (
    <ScrollView
      {...props}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor={colors.primary}
          progressBackgroundColor={colors.surface}
          colors={[colors.primary, colors.accent]}
          titleColor={colors.foreground}
          title="Pulling to refresh..."
        />
      }
    >
      {children}
    </ScrollView>
  );
}
