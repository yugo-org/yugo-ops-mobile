import { describe, expect, it } from "vitest";
import { extractToken } from "@/lib/nfc/ndef";

/**
 * An NDEF text record is not just the text. Byte 0 is a status byte whose low six bits
 * give the length of a language code, and the text follows that. Reading from byte 1
 * yields "eneyJhbGci..." — a token the server rejects for a reason nobody can see on a
 * bus. These tests pin that offset.
 */
function textRecord(text: string, lang = "en"): { payload: number[] } {
  const status = lang.length & 0x3f;
  const bytes = [status, ...[...lang].map((c) => c.charCodeAt(0)), ...[...text].map((c) => c.charCodeAt(0))];
  return { payload: bytes };
}

const TOKEN = "eyJ0eXAiOiJRUiJ9.eyJ1aWQiOiJhYmMifQ.c2lnbmF0dXJl";

describe("extractToken", () => {
  it("reads a token past the language prefix", () => {
    expect(extractToken({ ndefMessage: [textRecord(TOKEN)] })).toBe(TOKEN);
  });

  it("handles a longer language code", () => {
    expect(extractToken({ ndefMessage: [textRecord(TOKEN, "en-US")] })).toBe(TOKEN);
  });

  it("finds the token when it is not the first record", () => {
    const tag = { ndefMessage: [textRecord("hello"), textRecord(TOKEN)] };
    expect(extractToken(tag)).toBe(TOKEN);
  });

  it("rejects a tag carrying something that is not a token", () => {
    expect(extractToken({ ndefMessage: [textRecord("just some text")] })).toBeNull();
  });

  it("rejects text shaped like a token but containing a space", () => {
    expect(extractToken({ ndefMessage: [textRecord("aaa.bbb ccc.ddd")] })).toBeNull();
  });

  it("returns null for an empty or malformed tag", () => {
    expect(extractToken({ ndefMessage: [] })).toBeNull();
    expect(extractToken({})).toBeNull();
    expect(extractToken(null)).toBeNull();
    expect(extractToken({ ndefMessage: [{ payload: [0x02] }] })).toBeNull();
  });
});
