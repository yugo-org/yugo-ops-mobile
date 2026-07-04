import { ScrollView, View, Text, Pressable, Switch } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useState } from "react";

/**
 * Settings Screen - App configuration and preferences
 */
export default function SettingsScreen() {
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<"org" | "security" | "notifications" | "integrations" | "billing">("org");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);

  const tabs = [
    { key: "org", label: "Organization" },
    { key: "security", label: "Security" },
    { key: "notifications", label: "Notifications" },
    { key: "integrations", label: "Integrations" },
    { key: "billing", label: "Billing" },
  ] as const;

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        <View className="flex-1 gap-4 p-4">
          {/* Header */}
          <Text className="text-2xl font-bold text-foreground">Settings</Text>

          {/* Tab Navigation */}
          <View className="flex-row gap-2 border-b overflow-x-auto" style={{ borderBottomColor: colors.border }}>
            {tabs.map((tab) => (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                className="pb-2 px-2"
                style={{
                  borderBottomWidth: activeTab === tab.key ? 2 : 0,
                  borderBottomColor: colors.primary,
                }}
              >
                <Text
                  className="text-sm font-semibold"
                  style={{
                    color: activeTab === tab.key ? colors.primary : colors.muted,
                  }}
                >
                  {tab.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Organization Tab */}
          {activeTab === "org" && (
            <View className="gap-4">
              <SettingSection title="Organization Info" colors={colors}>
                <SettingItem
                  label="Organization Name"
                  value="Yugo Operations"
                  colors={colors}
                />
                <SettingItem
                  label="Registration Number"
                  value="PAN: 12345678"
                  colors={colors}
                />
                <SettingItem
                  label="Address"
                  value="Kathmandu, Nepal"
                  colors={colors}
                />
              </SettingSection>

              <SettingSection title="Contact" colors={colors}>
                <SettingItem
                  label="Email"
                  value="admin@yugo.com"
                  colors={colors}
                />
                <SettingItem
                  label="Phone"
                  value="+977-1-4123456"
                  colors={colors}
                />
              </SettingSection>

              <Pressable
                className="py-2 px-3 rounded-lg items-center border"
                style={{ borderColor: colors.primary }}
              >
                <Text className="text-sm font-semibold text-primary">
                  Edit Organization
                </Text>
              </Pressable>
            </View>
          )}

          {/* Security Tab */}
          {activeTab === "security" && (
            <View className="gap-4">
              <SettingSection title="Password & Authentication" colors={colors}>
                <Pressable
                  className="py-3 px-3 rounded-lg border flex-row justify-between items-center"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  }}
                >
                  <Text className="text-sm font-semibold text-foreground">
                    Change Password
                  </Text>
                  <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                </Pressable>

                <View
                  className="p-3 rounded-lg flex-row justify-between items-center"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderWidth: 1,
                  }}
                >
                  <Text className="text-sm text-foreground">
                    Two-Factor Authentication
                  </Text>
                  <Switch
                    value={true}
                    onValueChange={() => {}}
                    trackColor={{ false: colors.border, true: colors.success }}
                  />
                </View>
              </SettingSection>

              <SettingSection title="Active Sessions" colors={colors}>
                <View
                  className="p-3 rounded-lg"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderWidth: 1,
                  }}
                >
                  <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-sm font-semibold text-foreground">
                      This Device
                    </Text>
                    <Text className="text-xs text-success font-semibold">
                      ACTIVE
                    </Text>
                  </View>
                  <Text className="text-xs text-muted">
                    Last active: 2 minutes ago
                  </Text>
                </View>
              </SettingSection>

              <Pressable
                className="py-2 px-3 rounded-lg items-center border"
                style={{ borderColor: colors.error }}
              >
                <Text className="text-sm font-semibold text-error">
                  Logout All Devices
                </Text>
              </Pressable>
            </View>
          )}

          {/* Notifications Tab */}
          {activeTab === "notifications" && (
            <View className="gap-4">
              <SettingSection title="Notification Preferences" colors={colors}>
                <View
                  className="p-3 rounded-lg flex-row justify-between items-center"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderWidth: 1,
                  }}
                >
                  <Text className="text-sm text-foreground">
                    Enable Notifications
                  </Text>
                  <Switch
                    value={notificationsEnabled}
                    onValueChange={setNotificationsEnabled}
                    trackColor={{ false: colors.border, true: colors.success }}
                  />
                </View>

                <View
                  className="p-3 rounded-lg flex-row justify-between items-center"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderWidth: 1,
                    opacity: notificationsEnabled ? 1 : 0.5,
                  }}
                >
                  <Text className="text-sm text-foreground">Email Alerts</Text>
                  <Switch
                    value={emailAlerts}
                    onValueChange={setEmailAlerts}
                    disabled={!notificationsEnabled}
                    trackColor={{ false: colors.border, true: colors.success }}
                  />
                </View>

                <View
                  className="p-3 rounded-lg flex-row justify-between items-center"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderWidth: 1,
                    opacity: notificationsEnabled ? 1 : 0.5,
                  }}
                >
                  <Text className="text-sm text-foreground">SMS Alerts</Text>
                  <Switch
                    value={smsAlerts}
                    onValueChange={setSmsAlerts}
                    disabled={!notificationsEnabled}
                    trackColor={{ false: colors.border, true: colors.success }}
                  />
                </View>
              </SettingSection>

              <SettingSection title="Alert Types" colors={colors}>
                <AlertToggle label="Bus Offline" colors={colors} />
                <AlertToggle label="Low Revenue" colors={colors} />
                <AlertToggle label="Sync Failures" colors={colors} />
                <AlertToggle label="Conductor Token Expiry" colors={colors} />
              </SettingSection>
            </View>
          )}

          {/* Integrations Tab */}
          {activeTab === "integrations" && (
            <View className="gap-4">
              <SettingSection title="Payment Gateway" colors={colors}>
                <IntegrationCard
                  name="Khalti"
                  status="Connected"
                  statusColor={colors.success}
                  colors={colors}
                />
              </SettingSection>

              <SettingSection title="Communication" colors={colors}>
                <IntegrationCard
                  name="SMS Provider"
                  status="Not Connected"
                  statusColor={colors.warning}
                  colors={colors}
                />
                <IntegrationCard
                  name="Email Service"
                  status="Connected"
                  statusColor={colors.success}
                  colors={colors}
                />
              </SettingSection>

              <SettingSection title="Analytics" colors={colors}>
                <IntegrationCard
                  name="Google Analytics"
                  status="Not Connected"
                  statusColor={colors.warning}
                  colors={colors}
                />
              </SettingSection>
            </View>
          )}

          {/* Billing Tab */}
          {activeTab === "billing" && (
            <View className="gap-4">
              <SettingSection title="Subscription Plan" colors={colors}>
                <View
                  className="p-4 rounded-lg"
                  style={{
                    backgroundColor: colors.primary + "10",
                    borderColor: colors.primary,
                    borderWidth: 1,
                  }}
                >
                  <Text className="text-lg font-bold text-foreground mb-1">
                    Professional Plan
                  </Text>
                  <Text className="text-sm text-muted mb-3">
                    NPR 5,000/month
                  </Text>
                  <Text className="text-xs text-muted mb-3">
                    Renews on: July 27, 2026
                  </Text>
                  <Pressable
                    className="py-2 px-3 rounded-lg items-center border"
                    style={{ borderColor: colors.primary }}
                  >
                    <Text className="text-sm font-semibold text-primary">
                      Manage Subscription
                    </Text>
                  </Pressable>
                </View>
              </SettingSection>

              <SettingSection title="Billing History" colors={colors}>
                <BillingItem
                  date="June 27, 2026"
                  amount="NPR 5,000"
                  status="Paid"
                  colors={colors}
                />
                <BillingItem
                  date="May 27, 2026"
                  amount="NPR 5,000"
                  status="Paid"
                  colors={colors}
                />
              </SettingSection>

              <Pressable
                className="py-2 px-3 rounded-lg items-center border"
                style={{ borderColor: colors.primary }}
              >
                <Text className="text-sm font-semibold text-primary">
                  Download Invoice
                </Text>
              </Pressable>
            </View>
          )}

          {/* Spacer */}
          <View className="h-4" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

/**
 * SettingSection Component
 */
function SettingSection({
  title,
  children,
  colors,
}: {
  title: string;
  children: React.ReactNode;
  colors: any;
}) {
  return (
    <View className="gap-2">
      <Text className="text-sm font-semibold text-muted uppercase">{title}</Text>
      <View className="gap-2">{children}</View>
    </View>
  );
}

/**
 * SettingItem Component
 */
function SettingItem({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: any;
}) {
  return (
    <View
      className="p-3 rounded-lg"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
      }}
    >
      <Text className="text-xs text-muted mb-1">{label}</Text>
      <Text className="text-sm font-semibold text-foreground">{value}</Text>
    </View>
  );
}

/**
 * AlertToggle Component
 */
function AlertToggle({
  label,
  colors,
}: {
  label: string;
  colors: any;
}) {
  const [enabled, setEnabled] = useState(true);

  return (
    <View
      className="p-3 rounded-lg flex-row justify-between items-center"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
      }}
    >
      <Text className="text-sm text-foreground">{label}</Text>
      <Switch
        value={enabled}
        onValueChange={setEnabled}
        trackColor={{ false: colors.border, true: colors.success }}
      />
    </View>
  );
}

/**
 * IntegrationCard Component
 */
function IntegrationCard({
  name,
  status,
  statusColor,
  colors,
}: {
  name: string;
  status: string;
  statusColor: string;
  colors: any;
}) {
  return (
    <View
      className="p-3 rounded-lg flex-row justify-between items-center"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
      }}
    >
      <Text className="text-sm font-semibold text-foreground">{name}</Text>
      <View
        className="px-2 py-1 rounded-full"
        style={{ backgroundColor: statusColor + "20" }}
      >
        <Text
          className="text-xs font-semibold"
          style={{ color: statusColor }}
        >
          {status}
        </Text>
      </View>
    </View>
  );
}

/**
 * BillingItem Component
 */
function BillingItem({
  date,
  amount,
  status,
  colors,
}: {
  date: string;
  amount: string;
  status: string;
  colors: any;
}) {
  return (
    <View
      className="p-3 rounded-lg flex-row justify-between items-center"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
      }}
    >
      <View className="flex-1">
        <Text className="text-sm font-semibold text-foreground">{date}</Text>
        <Text className="text-xs text-muted">{amount}</Text>
      </View>
      <View
        className="px-2 py-1 rounded-full"
        style={{
          backgroundColor: colors.success + "20",
        }}
      >
        <Text
          className="text-xs font-semibold"
          style={{ color: colors.success }}
        >
          {status}
        </Text>
      </View>
    </View>
  );
}
