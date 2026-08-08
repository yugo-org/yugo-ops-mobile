/**
 * Pulling a fare token out of an NDEF message. Kept free of native imports so it can be
 * tested on its own — this parsing is the only real logic in the NFC path.
 */

/**
 * Pull the token out of an NDEF text record.
 *
 * A text record is not just the text: it opens with a status byte whose low six bits give
 * the length of a language code that follows, and only then the payload. Skipping that
 * prefix is the difference between a valid token and one with "en" glued to the front —
 * which the server rejects for a reason nobody can diagnose on a moving bus.
 */
export function extractToken(tag: unknown): string | null {
  const records = (tag as { ndefMessage?: { payload?: number[] }[] } | null)?.ndefMessage;
  if (!Array.isArray(records) || records.length === 0) return null;

  for (const record of records) {
    const payload = record?.payload;
    if (!Array.isArray(payload) || payload.length < 2) continue;

    const langLength = payload[0] & 0x3f;
    const bytes = payload.slice(1 + langLength);
    if (bytes.length === 0) continue;

    const text = String.fromCharCode(...bytes).trim();
    // A fare token is a compact JWS: three dot-separated segments and no whitespace.
    if (text.split(".").length === 3 && !/\s/.test(text)) return text;
  }
  return null;
}
