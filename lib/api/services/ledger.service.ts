import { env } from "@/config/env";
import { apiClient } from "@/lib/api/client";
import * as mocks from "@/lib/api/mocks";
import type { LedgerSummary, Page, PageParams, PlatformLedgerEntryDto } from "@/lib/api/types";

const BASE = "/api/v1/ledger";

/**
 * Platform ledger entries. The gateway injects X-User-Role/X-User-ID, and the
 * backend auto-filters OPERATOR callers to their own account.
 */
export async function getLedgerEntries(
  params?: PageParams & { eventType?: string; entryType?: string; from?: string; to?: string },
): Promise<Page<PlatformLedgerEntryDto>> {
  if (env.useMocks) {
    await mocks.mockDelay();
    return mocks.mockPage(mocks.mockLedgerEntries);
  }
  const { data } = await apiClient.get<Page<PlatformLedgerEntryDto>>(`${BASE}/entries`, {
    params: { sort: "createdAt,desc", ...params },
  });
  return data;
}

export async function getLedgerSummary(range?: {
  from?: string;
  to?: string;
}): Promise<LedgerSummary> {
  if (env.useMocks) {
    await mocks.mockDelay(300);
    return mocks.mockLedgerSummary;
  }
  const { data } = await apiClient.get<LedgerSummary>(`${BASE}/summary`, { params: range });
  return data;
}
