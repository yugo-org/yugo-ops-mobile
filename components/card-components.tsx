import { View, Text, Pressable } from "react-native";
import { useColors } from "@/hooks/use-colors";

/**
 * MetricCard - Displays a single metric with icon and value
 */
export function MetricCard({
  icon,
  label,
  value,
  subtitle,
  onPress,
  isError = false,
}: {
  icon?: string;
  label: string;
  value: string;
  subtitle?: string;
  onPress?: () => void;
  isError?: boolean;
}) {
  const colors = useColors();

  return (
    <Pressable
      onPress={onPress}
      className="p-4 rounded-lg gap-2"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
      }}
    >
      <View className="flex-row justify-between items-start">
        <View className="flex-1 gap-1">
          <Text className="text-xs font-semibold text-muted">{label}</Text>
          <Text className="text-2xl font-bold text-foreground">{value}</Text>
          {subtitle && <Text className="text-xs text-muted">{subtitle}</Text>}
        </View>
        {icon && (
          <View
            className="w-12 h-12 rounded-lg items-center justify-center"
            style={{
              backgroundColor: isError ? colors.error : colors.primary,
              opacity: 0.15,
            }}
          >
            <View
              className="w-6 h-6 items-center justify-center rounded"
              style={{
                backgroundColor: isError ? colors.error : colors.primary,
              }}
            >
              <Text className="text-xs font-bold text-white">✓</Text>
            </View>
          </View>
        )}
      </View>
    </Pressable>
  );
}

/**
 * SectionCard - Container for a section with title and optional action
 */
export function SectionCard({
  title,
  actionLabel,
  onActionPress,
  children,
  noPadding = false,
}: {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
  children: React.ReactNode;
  noPadding?: boolean;
}) {
  const colors = useColors();

  return (
    <View className="gap-2">
      <View className="flex-row justify-between items-center px-1">
        <Text className="text-lg font-semibold text-foreground">{title}</Text>
        {actionLabel && (
          <Pressable onPress={onActionPress}>
            <Text className="text-sm font-semibold text-primary">
              {actionLabel}
            </Text>
          </Pressable>
        )}
      </View>

      <View
        className={noPadding ? "" : "p-4 rounded-lg"}
        style={
          !noPadding
            ? {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
              }
            : {}
        }
      >
        {children}
      </View>
    </View>
  );
}

/**
 * StatBadge - Small badge showing a stat
 */
export function StatBadge({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color?: string;
}) {
  const colors = useColors();

  return (
    <View className="items-center gap-1">
      <Text className="text-xs text-muted">{label}</Text>
      <Text
        className="text-lg font-bold"
        style={{ color: color || colors.foreground }}
      >
        {value}
      </Text>
    </View>
  );
}

/**
 * ListItemCard - Single item in a list
 */
export function ListItemCard({
  title,
  subtitle,
  badge,
  badgeColor,
  onPress,
  rightElement,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
}) {
  const colors = useColors();

  return (
    <Pressable
      onPress={onPress}
      className="p-3 rounded-lg flex-row justify-between items-center gap-2"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
      }}
    >
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-2">
          <Text className="text-sm font-semibold text-foreground flex-1">
            {title}
          </Text>
          {badge && (
            <View
              className="px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: badgeColor || colors.primary,
                opacity: 0.2,
              }}
            >
              <Text
                className="text-xs font-semibold"
                style={{ color: badgeColor || colors.primary }}
              >
                {badge}
              </Text>
            </View>
          )}
        </View>
        {subtitle && <Text className="text-xs text-muted">{subtitle}</Text>}
      </View>

      {rightElement}
    </Pressable>
  );
}

/**
 * EmptyState - Shows when no data is available
 */
export function EmptyState({
  icon,
  title,
  subtitle,
}: {
  icon?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <View className="items-center py-8 gap-2">
      {icon && <Text className="text-4xl">{icon}</Text>}
      <Text className="text-sm font-semibold text-foreground">{title}</Text>
      {subtitle && <Text className="text-xs text-muted">{subtitle}</Text>}
    </View>
  );
}
