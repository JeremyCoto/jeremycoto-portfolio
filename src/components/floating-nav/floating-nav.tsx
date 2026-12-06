"use client";

import { usePathname } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

import { ContactPanel } from "@/components/floating-nav/contact-panel";
import { ChartSplineIcon, HouseIcon, InboxIcon, PackageOpenIcon } from "@/components/floating-nav/nav-icons";
import { NowPanel } from "@/components/floating-nav/now-panel";
import { ProjectsPanel, usePreloadProjectsCarousel } from "@/components/floating-nav/projects-panel";
import { SocialPanel } from "@/components/floating-nav/social-panel";
import { GitHubIcon } from "@/components/social-icons";
import { ExpandableTabs, type ExpandableTabsItem } from "@/components/ui/be-ui-expandable-tabs";
import { cn } from "@/lib/utils";

const HOME_PATH = "/";

/** Barra flotante inferior, visible en todas las páginas. */
export function FloatingNav() {
  const pathname = usePathname();
  const [openItem, setOpenItem] = useState<string | null>(null);
  const [pathnameWhenOpen, setPathnameWhenOpen] = useState(pathname);
  const close = useCallback(() => setOpenItem(null), []);
  usePreloadProjectsCarousel();

  // Cerrar al cambiar de ruta (patrón de estado derivado de React).
  if (pathnameWhenOpen !== pathname) {
    setPathnameWhenOpen(pathname);
    setOpenItem(null);
  }

  const items = useMemo<ExpandableTabsItem[]>(
    () => [
      {
        id: "home",
        label: "Home",
        icon: <HouseIcon className="size-4" />,
        href: HOME_PATH,
        isCurrent: pathname === HOME_PATH,
      },
      { id: "contact", label: "Contact", icon: <InboxIcon className="size-4" />, content: <ContactPanel /> },
      {
        id: "social",
        label: "Social",
        icon: <GitHubIcon className="size-4 fill-current" />,
        content: <SocialPanel />,
      },
      { id: "projects", label: "Projects", icon: <PackageOpenIcon className="size-4" />, content: <ProjectsPanel /> },
      {
        id: "now",
        label: "Now",
        icon: <ChartSplineIcon className="size-4" />,
        content: <NowPanel onNavigate={close} />,
      },
    ],
    [pathname, close],
  );

  return (
    <div
      // la barra y sus paneles tienen su propio scroll: el desplazamiento suave de la página no los toca
      data-lenis-prevent
      className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center"
    >
      <ExpandableTabs
        items={items}
        value={openItem}
        onValueChange={setOpenItem}
        className={cn(
          "pointer-events-auto max-h-[calc(100svh-2rem)] max-w-[calc(100vw-1rem)] shadow-lg shadow-foreground/5 backdrop-blur-xl transition-colors duration-300",
          // Abierta es casi opaca: el panel se lee bien aunque el navegador no aplique el desenfoque.
          openItem ? "bg-card/95" : "bg-card/80",
        )}
      />
    </div>
  );
}
