import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { PROJECTS } from "@/content/projects";

describe("projects", () => {
  it("links every project to a live https site and to files that exist", () => {
    for (const project of PROJECTS) {
      expect(project.href).toMatch(/^https:\/\//);
      for (const file of [project.video, project.poster]) {
        if (file) expect(existsSync(join(process.cwd(), "public", file))).toBe(true);
      }
    }
  });

  it("lists LUMÉA and Picture Rail Gallery with unique ids", () => {
    expect(PROJECTS.map((project) => project.title)).toEqual(["LUMÉA", "Picture Rail Gallery"]);
    expect(new Set(PROJECTS.map((project) => project.id)).size).toBe(PROJECTS.length);
  });
});
