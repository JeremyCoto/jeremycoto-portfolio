import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { PROJECTS, isLive } from "@/content/projects";

describe("projects", () => {
  it("has five projects with unique ids: LUMÉA live and four coming soon", () => {
    expect(PROJECTS).toHaveLength(5);
    expect(new Set(PROJECTS.map((project) => project.id)).size).toBe(PROJECTS.length);
    expect(PROJECTS.filter(isLive).map((project) => project.title)).toEqual(["LUMÉA"]);
    expect(PROJECTS.slice(1).every((project) => project.status === "soon")).toBe(true);
  });

  it("links every live project to an https site and to files that exist", () => {
    for (const project of PROJECTS.filter(isLive)) {
      expect(project.href).toMatch(/^https:\/\//);
      for (const file of [project.video, project.poster]) {
        expect(existsSync(join(process.cwd(), "public", file))).toBe(true);
      }
    }
  });
});
