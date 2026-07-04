import { describe, expect, it } from "vitest";
import { decodeHoldToken, isHoldTokenExpired } from "@/lib/offline/hold-token";

function makeToken(payload: object): string {
  const b64 = (obj: object) =>
    Buffer.from(JSON.stringify(obj)).toString("base64url");
  return `${b64({ alg: "ES256", typ: "HOLD" })}.${b64(payload)}.c2ln`;
}

const validPayload = {
  uid: "5f0f7a3e-0000-4000-8000-000000000001",
  hid: "b3a1c2d3-0000-4000-8000-000000000009",
  amt: 150,
  src: "HOLD",
  iat: 1_800_000_000,
  exp: 1_800_086_400,
};

describe("decodeHoldToken", () => {
  it("decodes a well-formed hold token", () => {
    const decoded = decodeHoldToken(makeToken(validPayload));
    expect(decoded).not.toBeNull();
    expect(decoded?.uid).toBe(validPayload.uid);
    expect(decoded?.hid).toBe(validPayload.hid);
    expect(decoded?.amt).toBe(150);
  });

  it("rejects tokens that are not HOLD tokens", () => {
    expect(decodeHoldToken(makeToken({ ...validPayload, src: "QR" }))).toBeNull();
    expect(decodeHoldToken("not-a-token")).toBeNull();
    expect(decodeHoldToken("a.b")).toBeNull();
    expect(decodeHoldToken(`${"x"}.${"%%%"}.sig`)).toBeNull();
  });

  it("rejects tokens missing uid/hid", () => {
    const { uid: _uid, ...withoutUid } = validPayload;
    expect(decodeHoldToken(makeToken(withoutUid))).toBeNull();
  });
});

describe("isHoldTokenExpired", () => {
  it("compares exp (seconds) against now (ms)", () => {
    expect(isHoldTokenExpired(validPayload, (validPayload.exp - 60) * 1000)).toBe(false);
    expect(isHoldTokenExpired(validPayload, (validPayload.exp + 60) * 1000)).toBe(true);
  });
});
