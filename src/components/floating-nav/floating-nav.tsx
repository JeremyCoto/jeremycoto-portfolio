"use client";

import { usePathname } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

import { ContactPanel } from "@/components/floating-nav/contact-panel";
import { ChatGptIcon, CommandLineIcon, HouseIcon, InboxIcon } from "@/components/floating-nav/nav-icons";
import { NowPanel } from "@/components/floating-nav/now-panel";
import { SocialPanel } from "@/components/floating-nav/social-panel";
import { GitHubIcon } from "@/components/social-icons";
import { ExpandableTabs, type ExpandableTabsItem } from "@/components/ui/be-ui-expandable-tabs";
import { PROJECTS_PATH } from "@/content/projects";
import { cn } from "@/lib/utils";

const HOME_PATH = "/";

/** Borde y brillo de cada botón al pasar el ratón: los pares de Gradient Menu, con los colores de Apple. */
const GLOWS = {
  home: ["#0a84ff", "#64d2ff"],
  contact: ["#5e5ce6", "#bf5af2"],
  social: ["#30d158", "#64d2ff"],
  projects: ["#ff9f0a", "#ff375f"],
  now: ["#bf5af2", "#ff375f"],
} as const;

/** Barra flotante inferior, visible en todas las páginas. */
export function FloatingNav() {
  const pathname = usePathname();
  const [openItem, setOpenItem] = useState<string | null>(null);
  const [pathnameWhenOpen, setPathnameWhenOpen] = useState(pathname);
  const close = useCallback(() => setOpenItem(null), []);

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
        glow: GLOWS.home,
        href: HOME_PATH,
        isCurrent: pathname === HOME_PATH,
      },
      {
        id: "contact",
        label: "Contact",
        icon: <InboxIcon className="size-4" />,
        glow: GLOWS.contact,
        content: <ContactPanel />,
      },
      {
        id: "social",
        label: "Social",
        icon: <GitHubIcon className="size-4 fill-current" />,
        glow: GLOWS.social,
        content: <SocialPanel />,
      },
      {
        id: "projects",
        label: "Projects",
        icon: <CommandLineIcon className="size-4" />,
        glow: GLOWS.projects,
        href: PROJECTS_PATH,
        isCurrent: pathname === PROJECTS_PATH,
      },
      {
        id: "now",
        label: "Now",
        icon: <ChatGptIcon className="size-4" />,
        glow: GLOWS.now,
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
