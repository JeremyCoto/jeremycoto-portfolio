import { describe, expect, it } from "vitest";

import { HERO, NAV_ITEMS, SOCIAL_LINKS } from "@/content/site";

describe("site", () => {
  it("shows Instagram, X, GitHub and LinkedIn (no YouTube)", () => {
    expect(SOCIAL_LINKS.map((social) => social.name)).toEqual(["instagram", "x", "github", "linkedin"]);
  });

  it("only links accounts that exist (others stay as icons without a link)", () => {
    const linked = SOCIAL_LINKS.filter((social) => social.href).map((social) => social.name);
    expect(linked).toEqual(["instagram", "x", "github", "linkedin"]);
    for (const social of SOCIAL_LINKS) {
      if (social.href) expect(social.href).toMatch(/^https:\/\//);
    }
  });

  it("has exactly the four final sections: About, Services, Stack and Gear", () => {
    expect(NAV_ITEMS.map((item) => item.label)).toEqual(["About", "Services", "Stack", "Gear"]);
    expect(NAV_ITEMS.map((item) => item.href)).toEqual(["/about", "/services", "/stack", "/gear"]);
  });
});

describe("hero", () => {
  it("leads with scalable software and AI", () => {
    expect(HERO.title).toBe("Building Scalable Software & AI Solutions.");
    // texto indicado por Jeremy, tal cual
    expect(HERO.intro).toBe(
      "I’m Jeremy Coto, a software developer working across AI-powered solutions, web development, system architecture, and UI/UX, connecting technologies to build scalable and refined digital products.",
    );
    expect(HERO.specialties).toEqual([
      "Web Design & UX/UI",
      "Frontend Development",
      "AI Engineering",
      "API Integrations",
      "Scalable Architecture",
      "AI-Powered Solutions",
    ]);
  });

  it("rolls the five roles Jeremy chose under his name", () => {
    expect(HERO.roles).toEqual([
      "Software Developer",
      "AI Designer",
      "UI/UX Designer",
      "AI Engineer",
      "Frontend Developer",
    ]);
  });
});
