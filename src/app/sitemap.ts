import type { MetadataRoute } from "next";

import { PROJECTS_PATH } from "@/content/projects";
import { SERVICES, serviceHref } from "@/content/services";
import { NAV_ITEMS } from "@/content/site";
import { STACK_ENTRIES, stackHref } from "@/content/stack";
import { SITE_URL } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...NAV_ITEMS.map((item) => item.href),
    PROJECTS_PATH,
    ...SERVICES.map((service) => serviceHref(service.slug)),
    ...STACK_ENTRIES.map((entry) => stackHref(entry.slug)),
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
