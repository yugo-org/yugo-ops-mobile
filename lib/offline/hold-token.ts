/**
 * Offline hold tokens (yugo-token HoldTokenService).
 *
 * A passenger who pre-locked funds carries an ECDSA-signed token with payload
 * claims { uid, hid, amt, src: "HOLD", iat, exp }. When the conductor device
 * has no connectivity it cannot call qr/validate, so it decodes the payload
 * locally to identify the passenger and hold, queues the tap, and lets the
 * backend verify the signature at batch-sync time.
 */

export interface HoldTokenPayload {
  /** Passenger user UUID. */
  uid: string;
  /** Wallet hold UUID. */
  hid: string;
  /** Locked amount in NPR. */
  amt: number;
  src: string;
  iat: number;
  exp: number;
}

function base64UrlDecode(input: string): string {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  // atob is available in Hermes and on web.
  return globalThis.atob(padded);
}

/**
 * Decode a hold token's payload without verifying its signature (the backend
 * verifies at sync). Returns null for anything that is not a hold token.
 */
export function decodeHoldToken(token: string): HoldTokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(base64UrlDecode(parts[1])) as Partial<HoldTokenPayload>;
    if (payload.src !== "HOLD" || !payload.uid || !payload.hid) return null;
    return payload as HoldTokenPayload;
  } catch {
    return null;
  }
}

export function isHoldTokenExpired(payload: HoldTokenPayload, nowMs = Date.now()): boolean {
  return payload.exp * 1000 < nowMs;
}
