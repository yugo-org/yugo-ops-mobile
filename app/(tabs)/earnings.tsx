import { MaterialIcons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Card } from "@/components/ui/card";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useLedgerEntries, useLedgerSummary } from "@/hooks/queries/use-ledger";
import type { PlatformLedgerEntryDto } from "@/lib/api/types";

function asAmount(value: unknown): string {
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? `Rs ${num.toFixed(2)}` : "—";
}

function entryLabel(entry: PlatformLedgerEntryDto): string {
  const event = entry.eventType?.replaceAll("_", " ").toLowerCase() ?? "entry";
  return event.charAt(0).toUpperCase() + event.slice(1);
}

export default function EarningsScreen() {
  const colors = useColors();
  const summaryQuery = useLedgerSummary();
  const entriesQuery = useLedgerEntries();

  const summary = summaryQuery.data;
  const entries = entriesQuery.data?.content ?? [];
  const refreshing = summaryQuery.isRefetching || entriesQuery.isRefetching;

  const styles = StyleSheet.create({
    content: { padding: 16, gap: 12, paddingBottom: 32 },
    title: { fontSize: 22, fontWeight: "700", color: colors.foreground },
    summaryRow: { flexDirection: "row", gap: 12 },
    summaryCard: { flex: 1 },
    summaryLabel: { fontSize: 12, color: colors.muted, marginBottom: 4 },
    summaryValue: { fontSize: 18, fontWeight: "800", color: colors.foreground },
    sectionTitle: { fontSize: 15, fontWeight: "700", color: colors.foreground, marginTop: 8 },
    row: { flexDirection: "row", alignItems: "center", gap: 12 },
    rowBody: { flex: 1 },
    rowTitle: { fontSize: 14, fontWeight: "600", color: colors.foreground },
    rowMeta: { fontSize: 12, color: colors.muted, marginTop: 2 },
    amount: { fontSize: 15, fontWeight: "800" },
    emptyText: { fontSize: 13, color: colors.muted, textAlign: "center", paddingVertical: 16 },
  });

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              void summaryQuery.refetch();
              void entriesQuery.refetch();
            }}
            tintColor={colors.primary}
          />
        }
      >
        <Text style={styles.title}>Earnings</Text>

        {summaryQuery.isLoading ? (
          <Card>
            <ActivityIndicator color={colors.primary} style={{ paddingVertical: 16 }} />
          </Card>
        ) : (
          <View style={styles.summaryRow}>
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Earned</Text>
              <Text style={[styles.summaryValue, { color: colors.success }]}>
                {asAmount(summary?.totalCredits)}
              </Text>
            </Card>
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Deductions</Text>
              <Text style={[styles.summaryValue, { color: colors.error }]}>
                {asAmount(summary?.totalDebits)}
              </Text>
            </Card>
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Net</Text>
              <Text style={styles.summaryValue}>{asAmount(summary?.net)}</Text>
            </Card>
          </View>
        )}

        <Text style={styles.sectionTitle}>Ledger</Text>
        {entriesQuery.isLoading ? (
          <Card>
            <ActivityIndicator color={colors.primary} style={{ paddingVertical: 16 }} />
          </Card>
        ) : entries.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>
              No ledger entries yet. Fares you collect show up here after each trip settles.
            </Text>
          </Card>
        ) : (
          entries.map((entry) => {
            const isCredit = entry.entryType === "CREDIT";
            return (
              <Card key={entry.id}>
                <View style={styles.row}>
                  <MaterialIcons
                    name={isCredit ? "trending-up" : "trending-down"}
                    size={22}
                    color={isCredit ? colors.success : colors.error}
                  />
                  <View style={styles.rowBody}>
                    <Text style={styles.rowTitle}>{entryLabel(entry)}</Text>
                    <Text style={styles.rowMeta}>
                      {new Date(entry.createdAt).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Text>
                  </View>
                  <Text
                    style={[styles.amount, { color: isCredit ? colors.success : colors.error }]}
                  >
                    {isCredit ? "+" : "−"}Rs {Math.abs(entry.amount).toFixed(2)}
                  </Text>
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
