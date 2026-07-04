import { useQuery } from "@tanstack/react-query";
import * as ledgerService from "@/lib/api/services/ledger.service";
import { queryKeys } from "@/lib/query-client";

export function useLedgerEntries() {
  return useQuery({
    queryKey: queryKeys.ledgerEntries,
    queryFn: () => ledgerService.getLedgerEntries({ size: 50 }),
  });
}

export function useLedgerSummary() {
  return useQuery({
    queryKey: queryKeys.ledgerSummary,
    queryFn: () => ledgerService.getLedgerSummary(),
  });
}
