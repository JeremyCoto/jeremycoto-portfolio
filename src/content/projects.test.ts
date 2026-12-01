import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { buildProjectSlots, COMING_SOON_TITLE, PROJECT_SLOTS, PROJECTS } from "@/content/projects";

describe("projects", () => {
  it("links every project to a live https site and to files that exist", () => {
    for (const project of PROJECTS) {
      expect(project.href).toMatch(/^https:\/\//);
      expect(existsSync(join(process.cwd(), "public", project.video))).toBe(true);
      expect(existsSync(join(process.cwd(), "public", project.poster))).toBe(true);
    }
  });

  it("fills the wheel with unique coming soon cards", () => {
    const slots = buildProjectSlots();

    expect(slots).toHaveLength(PROJECT_SLOTS);
    expect(slots[0]?.title).toBe("LUMÉA");
    expect(slots.filter((slot) => slot.title === COMING_SOON_TITLE)).toHaveLength(PROJECT_SLOTS - PROJECTS.length);
    expect(new Set(slots.map((slot) => slot.id)).size).toBe(PROJECT_SLOTS);
  });

  it("never drops a project when there are more projects than slots", () => {
    expect(buildProjectSlots(PROJECTS, 0)).toEqual(PROJECTS);
  });
});
