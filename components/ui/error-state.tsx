import { View, Text, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Button } from "@/components/ui/button";
import { useColors } from "@/hooks/use-colors";

export interface ErrorStateProps {
  title?: string;
  message: string;
  actionLabel?: string;
  icon?: React.ComponentProps<typeof MaterialIcons>["name"];
  onRetry: () => void;
}

/**
 * Shown when a query fails. Without it an outage renders as an empty list,
 * which operators read as "no data" rather than "try again".
 */
export function ErrorState({
  title = "Could not load",
  message,
  actionLabel = "Retry",
  icon = "cloud-off",
  onRetry,
}: ErrorStateProps) {
  const colors = useColors();

  const styles = StyleSheet.create({
    container: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 32,
      paddingHorizontal: 24,
    },
    title: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.foreground,
      marginTop: 12,
      marginBottom: 4,
    },
    message: {
      fontSize: 13,
      color: colors.muted,
      textAlign: "center",
      marginBottom: 16,
    },
  });

  return (
    <View style={styles.container}>
      <MaterialIcons name={icon} size={40} color={colors.muted} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      <Button variant="secondary" onPress={onRetry}>
        {actionLabel}
      </Button>
    </View>
  );
}
