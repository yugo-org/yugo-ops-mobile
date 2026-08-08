import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useLedgerEntries, useLedgerSummary } from "@/hooks/queries/use-ledger";
import type { PlatformLedgerEntryDto } from "@/lib/api/types";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ErrorState } from "@/components/ui/error-state";

function formatNpr(value: number | undefined): string {
  return `NPR ${(value ?? 0).toFixed(2)}`;
}

function entryLabel(entry: PlatformLedgerEntryDto): string {
  const event = entry.eventType?.replaceAll("_", " ").toLowerCase() ?? "entry";
  return event.charAt(0).toUpperCase() + event.slice(1);
}

export default function EarningsScreen() {
  const colors = useColors();
  const router = useRouter();
  const summaryQuery = useLedgerSummary();
  const entriesQuery = useLedgerEntries();
  const { width } = useWindowDimensions();
  const [refreshing, setRefreshing] = useState(false);

  const isSmallScreen = width < 480;
  const horizontalPadding = isSmallScreen ? 16 : 24;

  const summary = summaryQuery.data;
  const entries = entriesQuery.data?.content ?? [];

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([summaryQuery.refetch(), entriesQuery.refetch()]);
    setRefreshing(false);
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
    subtitle: {
      fontSize: isSmallScreen ? 11 : 12,
      color: colors.muted,
      marginTop: 4,
    },
    heroCard: {
      borderRadius: isSmallScreen ? 14 : 16,
      padding: isSmallScreen ? 16 : 20,
      marginBottom: isSmallScreen ? 16 : 24,
      marginHorizontal: horizontalPadding,
      overflow: "hidden",
    },
    heroLabel: {
      fontSize: isSmallScreen ? 11 : 12,
      fontWeight: "600",
      color: colors.background,
      opacity: 0.8,
      marginBottom: 8,
    },
    heroValue: {
      fontSize: isSmallScreen ? 28 : 36,
      fontWeight: "700",
      color: colors.background,
      marginBottom: 12,
    },
    heroStatsRow: {
      flexDirection: "row",
      gap: isSmallScreen ? 8 : 12,
    },
    heroStat: {
      flex: 1,
      backgroundColor: "rgba(255,255,255,0.15)",
      borderRadius: 10,
      paddingVertical: isSmallScreen ? 8 : 10,
      paddingHorizontal: 12,
    },
    heroStatLabel: {
      fontSize: isSmallScreen ? 10 : 11,
      color: colors.background,
      opacity: 0.85,
      marginBottom: 2,
    },
    heroStatValue: {
      fontSize: isSmallScreen ? 13 : 15,
      fontWeight: "700",
      color: colors.background,
    },
    sectionTitle: {
      fontSize: isSmallScreen ? 14 : 16,
      fontWeight: "700",
      color: colors.foreground,
      marginBottom: 12,
      marginTop: 8,
      paddingHorizontal: horizontalPadding,
    },
    listContainer: {
      gap: 8,
      marginBottom: 24,
      paddingHorizontal: horizontalPadding,
    },
    rowCard: {
      backgroundColor: colors.surface,
      borderRadius: isSmallScreen ? 10 : 12,
      padding: isSmallScreen ? 10 : 12,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
    },
    rowIcon: {
      width: isSmallScreen ? 36 : 40,
      height: isSmallScreen ? 36 : 40,
      borderRadius: 8,
      justifyContent: "center",
      alignItems: "center",
      marginRight: 12,
    },
    rowInfo: {
      flex: 1,
    },
    rowTitle: {
      fontSize: isSmallScreen ? 12 : 13,
      fontWeight: "600",
      color: colors.foreground,
      marginBottom: 2,
    },
    rowMeta: {
      fontSize: isSmallScreen ? 10 : 11,
      color: colors.muted,
    },
    rowAmount: {
      fontSize: isSmallScreen ? 12 : 13,
      fontWeight: "700",
    },
    emptyState: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 32,
      paddingHorizontal: horizontalPadding,
    },
    emptyTitle: {
      fontSize: isSmallScreen ? 14 : 16,
      fontWeight: "600",
      color: colors.foreground,
      marginTop: 12,
      marginBottom: 4,
    },
    emptyHint: {
      fontSize: isSmallScreen ? 12 : 13,
      color: colors.muted,
      textAlign: "center",
    },
  });

  return (
    <ScreenContainer containerClassName="bg-background">
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            progressBackgroundColor={colors.surface}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Earnings</Text>
          <Text style={styles.subtitle}>Fare splits settle here after each trip</Text>
        </View>

        {/* Net earnings hero card */}
        {summaryQuery.isError ? (
          <ErrorState
            message="We could not load your earnings totals. Check your connection and try again."
            onRetry={() => void summaryQuery.refetch()}
          />
        ) : (
          <LinearGradient
            colors={[colors.primary, colors.primaryLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <Text style={styles.heroLabel}>Net Earnings</Text>
            {summaryQuery.isLoading ? (
              <Text style={styles.heroValue}>NPR --.--</Text>
            ) : (
              <Text style={styles.heroValue}>{formatNpr(summary?.net)}</Text>
            )}
            <View style={styles.heroStatsRow}>
              <View style={styles.heroStat}>
                <Text style={styles.heroStatLabel}>Earned</Text>
                <Text style={styles.heroStatValue}>{formatNpr(summary?.totalCredits)}</Text>
              </View>
              <View style={styles.heroStat}>
                <Text style={styles.heroStatLabel}>Deductions</Text>
                <Text style={styles.heroStatValue}>{formatNpr(summary?.totalDebits)}</Text>
              </View>
            </View>
          </LinearGradient>
        )}

        {/* Ledger entries */}
        <Text style={styles.sectionTitle}>Ledger</Text>
        <View style={styles.listContainer}>
          {entriesQuery.isError ? (
            <ErrorState
              message="We could not load your ledger. Check your connection and try again."
              onRetry={() => void entriesQuery.refetch()}
            />
          ) : entriesQuery.isLoading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : entries.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialIcons name="receipt-long" size={40} color={colors.muted} />
              <Text style={styles.emptyTitle}>No ledger entries yet</Text>
              <Text style={styles.emptyHint}>
                Fares you collect show up here after each trip settles.
              </Text>
            </View>
          ) : (
            entries.map((entry) => {
              const isCredit = entry.entryType === "CREDIT";
              const tint = isCredit ? colors.success : colors.error;
              const openTrip = entry.tripId
                ? () => router.push(`/trip/${entry.tripId}`)
                : undefined;
              return (
                <Pressable key={entry.id} style={styles.rowCard} onPress={openTrip}>
                  <View style={[styles.rowIcon, { backgroundColor: tint }]}>
                    <MaterialIcons
                      name={isCredit ? "trending-up" : "trending-down"}
                      size={isSmallScreen ? 18 : 20}
                      color={colors.background}
                    />
                  </View>
                  <View style={styles.rowInfo}>
                    <Text style={styles.rowTitle} numberOfLines={1} ellipsizeMode="tail">
                      {entryLabel(entry)}
                    </Text>
                    <Text style={styles.rowMeta}>
                      {new Date(entry.createdAt).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Text>
                  </View>
                  <Text style={[styles.rowAmount, { color: tint }]}>
                    {isCredit ? "+" : "−"}NPR {Math.abs(entry.amount).toFixed(2)}
                  </Text>
                  {openTrip && (
                    <MaterialIcons name="chevron-right" size={20} color={colors.muted} />
                  )}
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
