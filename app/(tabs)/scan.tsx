import { MaterialIcons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { SCAN_RESULT_DISMISS_MS } from "@/constants/const";
import { useColors } from "@/hooks/use-colors";
import {
  useCurrentAssignment,
  useRouteStops,
  useVehicleDevice,
} from "@/hooks/queries/use-assignment";
import { useActiveRun } from "@/hooks/queries/use-vehicle-trip";
import { useOfflineSync } from "@/hooks/use-offline-sync";
import { useScan, type ScanResult } from "@/hooks/use-scan";
import * as nfcReader from "@/lib/nfc/reader";

export default function ScanScreen() {
  const colors = useColors();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 480;
  const horizontalPadding = isSmallScreen ? 16 : 24;
  const [permission, requestPermission] = useCameraPermissions();
  const { assignment } = useCurrentAssignment();
  const { device } = useVehicleDevice(assignment?.vehicle.vehicleId);
  const stopsQuery = useRouteStops(assignment?.route.routeId);
  const { activeRun } = useActiveRun();
  const { online, taps } = useOfflineSync();

  const [result, setResult] = useState<ScanResult | null>(null);
  const [manualToken, setManualToken] = useState("");
  const [showManual, setShowManual] = useState(false);
  const armedRef = useRef(true);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scanContext = useMemo(() => {
    if (!assignment || !device || !activeRun) return null;
    const route = assignment.route;
    return {
      routeId: route.routeId,
      vehicleId: assignment.vehicle.vehicleId,
      deviceId: device.deviceId,
      fareNpr: route.fareMode === "FLAT" ? (route.flatFare ?? route.baseFare) : route.baseFare,
      stops: stopsQuery.data ?? [],
      orgId: assignment.vehicle.orgId,
      ownerUserId: assignment.vehicle.ownerUserId,
    };
  }, [assignment, device, activeRun, stopsQuery.data]);

  const { scan, processing } = useScan(scanContext);

  const handleToken = useCallback(
    async (token: string) => {
      if (!armedRef.current || processing) return;
      armedRef.current = false;

      const outcome = await scan(token.trim());
      setResult(outcome);
      if (Platform.OS !== "web") {
        void Haptics.notificationAsync(
          outcome.ok
            ? Haptics.NotificationFeedbackType.Success
            : Haptics.NotificationFeedbackType.Error,
        );
      }
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
      dismissTimer.current = setTimeout(() => {
        setResult(null);
        armedRef.current = true;
      }, SCAN_RESULT_DISMISS_MS);
    },
    [scan, processing],
  );

  // A tapped phone and a scanned QR carry the same signed token, so NFC joins the
  // pipeline at exactly the point the camera does — everything downstream is shared.
  const [nfcReady, setNfcReady] = useState(false);
  useEffect(() => {
    if (!nfcReader.NFC_SUPPORTED) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    void (async () => {
      const available = await nfcReader.isAvailable();
      if (cancelled || !available) return;
      setNfcReady(true);
      stop = await nfcReader.listen((token) => void handleToken(token));
    })();
    return () => {
      cancelled = true;
      // Leaving the reader registered keeps the NFC hardware awake for the whole shift.
      stop?.();
      setNfcReady(false);
    };
  }, [handleToken]);

  const styles = StyleSheet.create({
    content: {
      flex: 1,
      paddingHorizontal: horizontalPadding,
      paddingVertical: isSmallScreen ? 12 : 16,
      gap: isSmallScreen ? 12 : 16,
    },
    hintRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 },
    hintText: { fontSize: isSmallScreen ? 12 : 13, flex: 1 },
    modeRow: { flexDirection: "row", gap: isSmallScreen ? 8 : 12 },
    modeButton: {
      flex: 1,
      minHeight: isSmallScreen ? 56 : 64,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
      borderWidth: 2,
    },
    modeLabel: { fontSize: isSmallScreen ? 14 : 16, fontWeight: "800" },
    cameraWrap: {
      flex: 1,
      borderRadius: 20,
      overflow: "hidden",
      backgroundColor: "#000",
      minHeight: 280,
    },
    cameraOverlay: {
      ...StyleSheet.absoluteFillObject,
      alignItems: "center",
      justifyContent: "center",
    },
    frame: {
      width: isSmallScreen ? Math.min(200, width - 120) : 240,
      height: isSmallScreen ? Math.min(200, width - 120) : 240,
      borderWidth: 3,
      borderColor: "rgba(255,255,255,0.9)",
      borderRadius: 24,
    },
    overlayHint: {
      position: "absolute",
      bottom: 20,
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "600",
      backgroundColor: "rgba(0,0,0,0.55)",
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 999,
      overflow: "hidden",
    },
    banner: {
      position: "absolute",
      top: 16,
      left: 16,
      right: 16,
      borderRadius: 14,
      padding: 14,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    bannerText: {
      flex: 1,
      color: "#FFFFFF",
      fontSize: isSmallScreen ? 13 : 15,
      fontWeight: "700",
    },
    statusRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    statusText: { fontSize: isSmallScreen ? 11 : 12, color: colors.muted, flexShrink: 1 },
    manualLink: { paddingVertical: 8 },
    manualLinkText: {
      fontSize: isSmallScreen ? 12 : 13,
      fontWeight: "600",
      color: colors.primary,
    },
    manualRow: { flexDirection: "row", gap: 8 },
    manualInput: {
      flex: 1,
      minHeight: 48,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      paddingHorizontal: 12,
      color: colors.foreground,
      fontSize: 14,
    },
    manualSubmit: {
      minHeight: 48,
      minWidth: 48,
      borderRadius: 12,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 16,
    },
    centerBox: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24 },
    centerTitle: { fontSize: 18, fontWeight: "700", color: colors.foreground },
    centerText: { fontSize: 14, color: colors.muted, textAlign: "center" },
    primaryButton: {
      minHeight: 48,
      borderRadius: 12,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 24,
    },
    primaryButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  });

  // Gate: must be on a run before scanning means anything.
  if (!activeRun || !assignment) {
    return (
      <ScreenContainer>
        <View style={styles.centerBox}>
          <MaterialIcons name="qr-code-scanner" size={48} color={colors.muted} />
          <Text style={styles.centerTitle}>Not on a run</Text>
          <Text style={styles.centerText}>
            Start your run from the Duty tab first — taps are recorded against your bus and route.
          </Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push("/(tabs)")}
            accessibilityRole="button"
          >
            <Text style={styles.primaryButtonText}>Go to Duty</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  if (!device) {
    return (
      <ScreenContainer>
        <View style={styles.centerBox}>
          <MaterialIcons name="warning-amber" size={48} color={colors.warning} />
          <Text style={styles.centerTitle}>No tap device registered</Text>
          <Text style={styles.centerText}>
            {assignment.vehicle.registrationNumber} has no registered tap device, so the backend
            will reject scans. Contact your manager.
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  const canUseCamera = Platform.OS !== "web";
  const bannerColor = result ? (result.ok ? colors.success : colors.error) : undefined;

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.content}>
          {/* One tap — the backend detects entry vs exit automatically. */}
          {/*
            The reader runs in the background, so without this line there is no way to tell
            whether tapping will work — the crew would just aim the camera and never know
            NFC was an option.
          */}
          {nfcReader.NFC_SUPPORTED && (
            <View style={styles.hintRow}>
              <MaterialIcons
                name={nfcReady ? "contactless" : "info-outline"}
                size={18}
                color={nfcReady ? colors.success : colors.muted}
              />
              <Text style={[styles.hintText, { color: colors.muted }]}>
                {nfcReady
                  ? "NFC ready — hold a passenger's phone to this one, or scan their code"
                  : "Turn on NFC to accept taps. Scanning still works."}
              </Text>
            </View>
          )}
          <View style={styles.hintRow}>
            <MaterialIcons name="contactless" size={18} color={colors.primary} />
            <Text style={[styles.hintText, { color: colors.muted }]}>
              Scan any passenger — check-in or check-out is detected automatically.
            </Text>
          </View>

          {/* Camera / fallback */}
          <View style={styles.cameraWrap}>
            {canUseCamera && permission?.granted ? (
              <>
                <CameraView
                  style={StyleSheet.absoluteFill}
                  facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                  onBarcodeScanned={({ data }) => void handleToken(data)}
                />
                <View style={styles.cameraOverlay} pointerEvents="none">
                  <View style={styles.frame} />
                  <Text style={styles.overlayHint}>
                    {processing ? "Processing…" : "Scan passenger QR"}
                  </Text>
                </View>
              </>
            ) : canUseCamera ? (
              <View style={[styles.centerBox, { backgroundColor: colors.surface }]}>
                <MaterialIcons name="photo-camera" size={44} color={colors.muted} />
                <Text style={styles.centerTitle}>Camera permission needed</Text>
                <Text style={styles.centerText}>
                  The camera scans passenger QR codes for boarding and drop-off.
                </Text>
                <Pressable
                  style={styles.primaryButton}
                  onPress={() => void requestPermission()}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryButtonText}>Allow Camera</Text>
                </Pressable>
              </View>
            ) : (
              <View style={[styles.centerBox, { backgroundColor: colors.surface }]}>
                <MaterialIcons name="keyboard" size={44} color={colors.muted} />
                <Text style={styles.centerTitle}>Camera not available on web</Text>
                <Text style={styles.centerText}>Paste the passenger&apos;s token below.</Text>
              </View>
            )}

            {result && (
              <View style={[styles.banner, { backgroundColor: bannerColor }]}>
                <MaterialIcons
                  name={result.ok ? "check-circle" : "error"}
                  size={26}
                  color="#FFFFFF"
                />
                <Text style={styles.bannerText}>{result.message}</Text>
              </View>
            )}
            {processing && (
              <View style={[styles.banner, { backgroundColor: colors.primary }]}>
                <ActivityIndicator color="#FFFFFF" />
                <Text style={styles.bannerText}>Processing tap…</Text>
              </View>
            )}
          </View>

          {/* Status + manual entry */}
          <View style={styles.statusRow}>
            <Text style={styles.statusText}>
              {online ? "Online" : "Offline — taps are queued"}
              {taps.length > 0 ? ` · ${taps.length} queued` : ""}
            </Text>
            <Pressable
              onPress={() => setShowManual((v) => !v)}
              style={styles.manualLink}
              hitSlop={8}
              accessibilityRole="button"
            >
              <Text style={styles.manualLinkText}>
                {showManual ? "Hide manual entry" : "Enter code manually"}
              </Text>
            </Pressable>
          </View>

          {(showManual || !canUseCamera) && (
            <View style={styles.manualRow}>
              <TextInput
                style={styles.manualInput}
                placeholder="Paste passenger token"
                placeholderTextColor={colors.muted}
                value={manualToken}
                onChangeText={setManualToken}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!processing}
                onSubmitEditing={() => {
                  if (manualToken.trim()) void handleToken(manualToken);
                }}
              />
              <Pressable
                style={[styles.manualSubmit, { opacity: manualToken.trim() ? 1 : 0.5 }]}
                disabled={!manualToken.trim() || processing}
                onPress={() => {
                  void handleToken(manualToken);
                  setManualToken("");
                }}
                accessibilityRole="button"
                accessibilityLabel="Submit token"
              >
                <MaterialIcons name="send" size={20} color="#FFFFFF" />
              </Pressable>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
