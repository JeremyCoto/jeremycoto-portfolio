import { describe, expect, it } from "vitest";

import { restPosition, wheelMetrics } from "@/lib/works-wheel";

describe("restPosition", () => {
  it("opens the ring with a single mouse wheel notch", () => {
    expect(restPosition(100 / 900, 0)).toBe(1);
    // En pantallas Retina el mismo paso mide 50 px.
    expect(restPosition(50 / 900, 0)).toBe(1);
  });

  it("moves one card per notch in either direction", () => {
    expect(restPosition(2.13, 2)).toBe(3);
    expect(restPosition(1.87, 2)).toBe(1);
    expect(restPosition(0.87, 1)).toBe(0);
  });

  it("follows long gestures without skipping an extra card", () => {
    expect(restPosition(1.05, 0)).toBe(1);
    expect(restPosition(3.4, 1)).toBe(3);
    expect(restPosition(1.6, 4)).toBe(2);
  });

  it("stays put when the gesture is tiny", () => {
    expect(restPosition(2.005, 2)).toBe(2);
  });
});

describe("wheelMetrics", () => {
  it.each([
    [960, 576],
    [720, 500],
    [335, 440],
    [280, 360],
  ])("keeps the ring inside a %i x %i stage", (width, height) => {
    const { cardW, cardH, ringR, ringScale } = wheelMetrics(width, height, 5);

    expect(cardW).toBeLessThan(width);
    expect(ringR + (cardH * ringScale) / 2).toBeLessThanOrEqual(height / 2);
    expect(ringR + (cardW * ringScale) / 2).toBeLessThanOrEqual(width / 2);
  });

  it("stays finite before the stage is measured", () => {
    for (const value of Object.values(wheelMetrics(0, 0, 0))) {
      expect(Number.isFinite(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
    }
  });
});
