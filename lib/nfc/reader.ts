import { Platform } from "react-native";
import { extractToken } from "@/lib/nfc/ndef";

/**
 * Reader mode: pick up a fare token from a passenger phone held against this device.
 *
 * The passenger's phone emulates an NFC tag carrying the same signed token its QR shows,
 * so everything after the read is identical to a scan — the token goes to the same
 * endpoint and the server does the same signature, expiry and replay checks. This module
 * only turns a tap into a token string.
 *
 * Android only: iOS cannot emulate a card, so there is nothing for an iPhone to be read
 * from, and the camera path stays the way passengers on iPhones are served.
 */

export const NFC_SUPPORTED = Platform.OS === "android";

type NfcModule = typeof import("react-native-nfc-manager");
let mod: NfcModule | null = null;
let started = false;

async function load(): Promise<NfcModule | null> {
  if (!NFC_SUPPORTED) return null;
  try {
    if (!mod) mod = await import("react-native-nfc-manager");
    return mod;
  } catch {
    // Native module missing (Expo Go, web). The camera scanner still works.
    return null;
  }
}

/** True when the device has NFC hardware and the user has it switched on. */
export async function isAvailable(): Promise<boolean> {
  const m = await load();
  if (!m) return false;
  try {
    const supported = await m.default.isSupported();
    if (!supported) return false;
    if (!started) {
      await m.default.start();
      started = true;
    }
    return await m.default.isEnabled();
  } catch {
    return false;
  }
}

/**
 * Listen for a tapped phone until `stop()` is called. `onToken` receives the raw token
 * string, which the caller feeds into the same pipeline a camera scan uses.
 *
 * Returns a stop function; call it when the screen goes away, otherwise the reader keeps
 * the NFC hardware awake and drains the conductor's battery through a whole shift.
 */
export async function listen(
  onToken: (token: string) => void,
  onError?: (message: string) => void,
): Promise<() => void> {
  const m = await load();
  if (!m) return () => {};

  const Nfc = m.default;
  try {
    if (!started) {
      await Nfc.start();
      started = true;
    }
    await Nfc.registerTagEvent();
  } catch {
    onError?.("Could not start the NFC reader.");
    return () => {};
  }

  const subscription = Nfc.setEventListener(m.NfcEvents.DiscoverTag, (tag: unknown) => {
    const token = extractToken(tag);
    if (token) onToken(token);
    else onError?.("That tap did not carry a fare code.");
  });

  return () => {
    try {
      Nfc.setEventListener(m.NfcEvents.DiscoverTag, null);
      void Nfc.unregisterTagEvent();
    } catch {
      // Reader already torn down.
    }
    void subscription;
  };
}
