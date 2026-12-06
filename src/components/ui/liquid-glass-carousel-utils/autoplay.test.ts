import { describe, expect, it } from "vitest";

import { createAutoplay, type AutoplayFrame } from "@/components/ui/liquid-glass-carousel-utils/autoplay";
import { AUTOPLAY } from "@/components/ui/liquid-glass-carousel-utils/config";

const still = (now: number, extra: Partial<AutoplayFrame> = {}): AutoplayFrame => ({
  now,
  lastInput: 0,
  paused: false,
  distance: 0,
  velocity: 0,
  ...extra,
});

describe("carousel autoplay", () => {
  it("advances once the card has rested for the hold time", () => {
    const autoplay = createAutoplay(0);
    expect(autoplay.due(still(AUTOPLAY.holdMs - 1))).toBe(false);
    expect(autoplay.due(still(AUTOPLAY.holdMs))).toBe(true);
    // la siguiente tarjeta vuelve a esperar su tiempo completo
    expect(autoplay.due(still(AUTOPLAY.holdMs + 10))).toBe(false);
  });

  it("does not count time while paused or still moving", () => {
    const autoplay = createAutoplay(0);
    expect(autoplay.due(still(2000, { paused: true }))).toBe(false);
    expect(autoplay.due(still(3000, { distance: 40 }))).toBe(false);
    expect(autoplay.due(still(3000 + AUTOPLAY.holdMs - 1))).toBe(false);
    expect(autoplay.due(still(3000 + AUTOPLAY.holdMs))).toBe(true);
  });

  it("waits the hold time after the visitor's last gesture", () => {
    const autoplay = createAutoplay(0);
    expect(autoplay.due(still(5000, { lastInput: 4000 }))).toBe(false);
    expect(autoplay.due(still(4000 + AUTOPLAY.holdMs, { lastInput: 4000 }))).toBe(true);
  });

  it("restarts the count when asked", () => {
    const autoplay = createAutoplay(0);
    autoplay.restart(10_000);
    expect(autoplay.due(still(10_000 + AUTOPLAY.holdMs - 1))).toBe(false);
  });
});
