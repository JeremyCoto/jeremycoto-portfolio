import { describe, expect, it } from "vitest";

import { formatTimeDifference, getDayProgress, getUtcOffset } from "@/lib/local-time";

const COSTA_RICA = "America/Costa_Rica";

describe("local time", () => {
  it("reads the offset of a zone, including daylight saving and half hours", () => {
    expect(getUtcOffset(new Date("2026-12-01T04:47:24.500Z"), COSTA_RICA)).toBe(-360);
    expect(getUtcOffset(new Date("2026-07-01T12:00:00Z"), COSTA_RICA)).toBe(-360);
    expect(getUtcOffset(new Date("2026-01-15T12:00:00Z"), "Europe/Madrid")).toBe(60);
    expect(getUtcOffset(new Date("2026-07-15T12:00:00Z"), "Europe/Madrid")).toBe(120);
    expect(getUtcOffset(new Date("2026-07-15T12:00:00Z"), "Asia/Kolkata")).toBe(330);
  });

  it("places the time of day between midnight and midnight", () => {
    expect(getDayProgress(new Date("2026-12-01T06:00:00Z"), COSTA_RICA)).toBe(0);
    expect(getDayProgress(new Date("2026-12-01T18:00:00Z"), COSTA_RICA)).toBe(0.5);
    expect(getDayProgress(new Date("2026-12-02T00:00:00Z"), COSTA_RICA)).toBe(0.75);
  });

  it("describes the difference with the visitor", () => {
    expect(formatTimeDifference(0)).toBe("Same time as you");
    expect(formatTimeDifference(120)).toBe("2 h ahead of you");
    expect(formatTimeDifference(-690)).toBe("11 h 30 min behind you");
    expect(formatTimeDifference(-30)).toBe("30 min behind you");
  });
});
