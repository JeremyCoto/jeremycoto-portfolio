import { describe, expect, it } from "vitest";

import { APPLE_SPECTRUM, loopingStops, spectrumColor } from "@/lib/apple-spectrum";

describe("apple spectrum", () => {
  it("wraps around in both directions", () => {
    expect(spectrumColor(0)).toBe(APPLE_SPECTRUM[0]);
    expect(spectrumColor(APPLE_SPECTRUM.length)).toBe(APPLE_SPECTRUM[0]);
    expect(spectrumColor(-1)).toBe(APPLE_SPECTRUM[APPLE_SPECTRUM.length - 1]);
  });

  it("closes the gradient on its first colour so it can loop without a seam", () => {
    const stops = loopingStops();
    expect(stops[0]).toEqual({ offset: 0, color: APPLE_SPECTRUM[0] });
    expect(stops.at(-1)).toEqual({ offset: 1, color: APPLE_SPECTRUM[0] });
    expect(stops).toHaveLength(APPLE_SPECTRUM.length + 1);
  });
});
