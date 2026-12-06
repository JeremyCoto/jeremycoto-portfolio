import { describe, expect, it } from "vitest";

import { THEME_COLORS, themeColor } from "@/lib/theme-color";

describe("theme color", () => {
  it("matches the page background of each theme", () => {
    expect(themeColor("dark")).toBe(THEME_COLORS.dark);
    expect(themeColor("light")).toBe(THEME_COLORS.light);
  });

  it("falls back to light before the theme is known", () => {
    expect(themeColor(undefined)).toBe(THEME_COLORS.light);
  });
});
