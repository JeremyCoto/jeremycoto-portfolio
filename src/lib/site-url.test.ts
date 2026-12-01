import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

async function loadRoutes() {
  const [{ default: robots }, { default: sitemap }] = await Promise.all([
    import("@/app/robots"),
    import("@/app/sitemap"),
  ]);
  return { robots: robots(), sitemap: sitemap() };
}

describe("public URL in robots.txt and sitemap.xml", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("SITE_URL", undefined);
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses the Vercel production domain when SITE_URL is missing", async () => {
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "jeremycoto.vercel.app");

    const { robots, sitemap } = await loadRoutes();

    expect(robots.sitemap).toBe("https://jeremycoto.vercel.app/sitemap.xml");
    expect(sitemap.length).toBeGreaterThan(0);
    expect(sitemap.every(({ url }) => url.startsWith("https://jeremycoto.vercel.app/"))).toBe(true);
  });

  it("prefers SITE_URL over the Vercel domain", async () => {
    vi.stubEnv("SITE_URL", "https://example.com");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "jeremycoto.vercel.app");

    const { robots, sitemap } = await loadRoutes();

    expect(robots.sitemap).toBe("https://example.com/sitemap.xml");
    expect(sitemap[0]?.url).toBe("https://example.com/");
  });

  it("falls back to localhost outside Vercel", async () => {
    const { robots } = await loadRoutes();

    expect(robots.sitemap).toBe("http://localhost:3000/sitemap.xml");
  });
});
