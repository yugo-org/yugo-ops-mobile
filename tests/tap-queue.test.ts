import { describe, expect, it } from "vitest";
import { groupByHold } from "@/lib/offline/batch";
import type { QueuedTap } from "@/lib/offline/batch";

function tap(overrides: Partial<QueuedTap>): QueuedTap {
  return {
    clientTripUuid: "uuid-1",
    holdId: "hold-1",
    holdToken: "signed-ticket-token",
    userId: "user-1",
    routeId: "route-1",
    boardStopId: "stop-1",
    fareNpr: 25,
    boardedAt: "2026-07-04T08:00:00Z",
    conductorDeviceId: "device-1",
    queuedAt: "2026-07-04T08:00:01Z",
    ...overrides,
  };
}

describe("groupByHold", () => {
  it("groups taps by holdId + userId", () => {
    const groups = groupByHold([
      tap({ clientTripUuid: "a", holdId: "h1", userId: "u1" }),
      tap({ clientTripUuid: "b", holdId: "h1", userId: "u1" }),
      tap({ clientTripUuid: "c", holdId: "h2", userId: "u2" }),
    ]);
    expect(groups.size).toBe(2);
    expect(groups.get("h1|u1")).toHaveLength(2);
    expect(groups.get("h2|u2")).toHaveLength(1);
  });

  it("keeps same user under different holds separate", () => {
    const groups = groupByHold([
      tap({ clientTripUuid: "a", holdId: "h1", userId: "u1" }),
      tap({ clientTripUuid: "b", holdId: "h2", userId: "u1" }),
    ]);
    expect(groups.size).toBe(2);
  });

  it("handles an empty queue", () => {
    expect(groupByHold([]).size).toBe(0);
  });
});
