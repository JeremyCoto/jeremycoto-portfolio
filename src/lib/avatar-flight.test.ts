import { describe, expect, it } from "vitest";

import { flightStart, flightTransform } from "@/lib/avatar-flight";

const LARGE = { left: 200, top: 108, width: 64 };
const SMALL = { left: 202, top: 26, width: 36 };

describe("avatar flight", () => {
  it("starts exactly where the previous avatar was and ends in place", () => {
    expect(flightTransform(LARGE, SMALL, 0, 1)).toBe(`translate(-2px, 82px) scale(${64 / 36})`);
    expect(flightTransform(LARGE, SMALL, 1, 1)).toBe("translate(0px, 0px) scale(1)");
  });

  it("compensates the scale of its container", () => {
    expect(flightTransform(LARGE, SMALL, 0, 0.5)).toBe(`translate(-4px, 164px) scale(${64 / 36})`);
  });

  it("enters from just above the window when the avatar was scrolled away", () => {
    expect(flightStart({ left: 10, top: -2400, width: 36 })).toEqual({ left: 10, top: -36, width: 36 });
    expect(flightStart(SMALL)).toEqual(SMALL);
  });
});
