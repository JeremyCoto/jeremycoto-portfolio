"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { isNavActive } from "@/components/header/current-page";
import { LiquidNavbar, type LiquidNavItem } from "@/components/ui/liquid-glass-navbar";
import { useOptimisticPathname } from "@/hooks/use-optimistic-pathname";
import { NAV_ITEMS } from "@/content/site";
import { cn } from "@/lib/utils";

const noopSubscribe = () => () => {};

/** Las cuatro secciones de siempre, solo con palabras (sin icono no hay escena al tocar). */
const ITEMS: LiquidNavItem[] = NAV_ITEMS.map((item) => ({ label: item.label, href: item.href, fx: "none" }));

/** Tinte de colores de Apple dentro de la burbuja: muy sutil. */
const BUBBLE_TINT = 0.16;

/**
 * Menú de escritorio: la cápsula de siempre (About, Services, Stack, Gear) con la burbuja de agua de
 * Liquid Glass Navbar bajo la sección actual. En el inicio ninguna sección está activa y no hay burbuja.
 */
export function HeaderNavigation({ className }: { className?: string }) {
  // la burbuja salta a la sección tocada al instante, sin esperar a que cargue la página
  const [pathname, select] = useOptimisticPathname();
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
      active={ITEMS.findIndex((item) => item.href && isNavActive(pathname, item.href))}
      onChange={(_, item) => {
        if (item.href) select(item.href);
      }}
      tone={mounted && resolvedTheme === "dark" ? "dark" : "light"}
      variant="classic"
      compact={false}
      spectrum={1}
      bubbleTint={BUBBLE_TINT}
      label="Main"
      className={cn(
        "rounded-full bg-card/90 text-sm shadow-lg ring-1 shadow-foreground/5 ring-border backdrop-blur-sm dark:bg-muted/90",
        className,
      )}
    />
  );
}
