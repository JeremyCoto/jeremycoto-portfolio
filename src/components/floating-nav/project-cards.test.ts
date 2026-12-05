import { describe, expect, it } from "vitest";

import { buildProjectCards, PROJECT_GLOWS } from "@/components/floating-nav/project-cards";
import { WARP_CARD_ASPECT } from "@/components/ui/liquid-glass-carousel-utils/config";
import { PROJECTS } from "@/content/projects";

describe("project cards", () => {
  const cards = buildProjectCards("Inter");

  it("keeps every project, its link and the Warp card proportion", () => {
    expect(cards.map((card) => card.href)).toEqual(PROJECTS.map((project) => project.href));
    expect(cards.every((card) => card.aspect === WARP_CARD_ASPECT)).toBe(true);
  });

  it("plays the recording when there is one and paints a placeholder otherwise", () => {
    const [lumea, gallery] = cards;
    expect(lumea?.video).toBe("/videos/projects/lumea.mp4");
    expect(lumea?.paint).toBeUndefined();
    expect(gallery?.video).toBeUndefined();
    expect(gallery?.paint).toBeTypeOf("function");
  });

  it("cycles the glow colours", () => {
    const many = buildProjectCards("Inter", [...PROJECTS, ...PROJECTS]);
    expect(many.map((card) => card.glow)).toEqual([...PROJECT_GLOWS, ...PROJECT_GLOWS]);
  });
});
