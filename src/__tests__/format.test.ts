import { describe, expect, it } from "vitest";
import {
  estimateDistanceLabel,
  formatLockReason,
  formatMsCountdown,
  getStateMeta,
} from "../utils/format";

describe("format utilities", () => {
  it("maps finite state machine states to bilingual labels and tones", () => {
    expect(getStateMeta("monitoring", "zh").label).toBe("正常监控中");
    expect(getStateMeta("monitoring", "en").label).toBe("Monitoring");
    expect(getStateMeta("grace_period").tone).toBe("red");
    expect(getStateMeta("unlock_cooldown").tone).toBe("sky");
  });

  it("formats lock reasons cleanly in zh and en", () => {
    expect(formatLockReason("ble_disconnected", "zh")).toContain("BLE");
    expect(formatLockReason("rssi_below_threshold", "en")).toContain("RSSI");
  });

  it("estimates distance bands from RSSI values", () => {
    expect(estimateDistanceLabel(-56)).toContain("< 1m");
    expect(estimateDistanceLabel(-72, "en")).toContain("1~2m");
    expect(estimateDistanceLabel(-86)).toContain("4m+");
  });

  it("formats millisecond countdowns for seconds and minutes", () => {
    expect(formatMsCountdown(2450)).toBe("2.5s");
    expect(formatMsCountdown(90_000, "zh")).toBe("1分30秒");
    expect(formatMsCountdown(90_000, "en")).toBe("1m 30s");
    expect(formatMsCountdown(0)).toBe("0.0s");
  });
});
