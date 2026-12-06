"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";

interface PendingNavigation {
  href: string;
  /** Ruta desde la que se pidió; al cambiar, la navegación terminó. */
  from: string;
}

/**
 * Ruta que muestran los menús: la elegida apenas se toca, sin esperar a que cargue la página.
 * Cuando la navegación termina, vuelve a ser la ruta real.
 */
export function useOptimisticPathname(): [pathname: string, select: (href: string) => void] {
  const pathname = usePathname();
  const [pending, setPending] = useState<PendingNavigation | null>(null);

  // la página nueva ya cargó (patrón de estado derivado de React)
  if (pending && pending.from !== pathname) setPending(null);

  const select = (href: string) => setPending(href === pathname ? null : { href, from: pathname });
  return [pending?.href ?? pathname, select];
}
