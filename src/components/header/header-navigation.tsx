"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

import { isNavActive } from "@/components/header/current-page";
import { LiquidNavbar, NimbusIcons, type LiquidNavItem } from "@/components/ui/liquid-glass-navbar";
import { NAV_ITEMS } from "@/content/site";

const HOME_PATH = "/";

const noopSubscribe = () => () => {};

/** Icono y escena de cada sección (la misma familia de iconos que la barra original). */
const NAV_LOOK: Record<string, Pick<LiquidNavItem, "icon" | "fx">> = {
  "/about": { icon: NimbusIcons.user, fx: "wave" },
  "/services": { icon: NimbusIcons.briefcase, fx: "pop" },
  "/stack": { icon: NimbusIcons.layers, fx: "spin" },
  "/gear": { icon: NimbusIcons.wrench, fx: "drop" },
};

const ITEMS: LiquidNavItem[] = [
  { label: "Home", href: HOME_PATH, icon: NimbusIcons.home, fx: "glow" },
  ...NAV_ITEMS.map((item) => ({ label: item.label, href: item.href, ...NAV_LOOK[item.href] })),
];

/** La sección actual; en una página fuera del menú (p. ej. 404) la gota se queda en Home. */
function activeIndex(pathname: string): number {
  if (pathname === HOME_PATH) return 0;
  const index = ITEMS.findIndex((item) => item.href !== HOME_PATH && item.href && isNavActive(pathname, item.href));
  return index === -1 ? 0 : index;
}

/**
 * Navegación del encabezado: Liquid Glass Navbar con Home, About, Services, Stack y Gear.
 * En pantallas estrechas muestra solo los iconos (como el original); el agua brilla con los colores de Apple.
 */
export function HeaderNavigation({ className }: { className?: string }) {
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();
  // el servidor no conoce el tema: el tono oscuro se aplica ya montado (como en ThemeToggle)
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  return (
    <LiquidNavbar
      items={ITEMS}
      active={activeIndex(pathname)}
      tone={mounted && resolvedTheme === "dark" ? "dark" : "light"}
      spectrum={1}
      label="Main"
      className={className}
    />
  );
}
