"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/**
 * Desplazamiento suave en todo el portafolio (Lenis).
 * - Con rueda y touchpad la página se desliza y frena con suavidad, algo más despacio que el nativo.
 * - En pantallas táctiles se mantiene el desplazamiento nativo del sistema.
 * - Con movimiento reducido Lenis no se activa (`respectReducedMotion`).
 * - Los elementos con `data-lenis-prevent` (la barra inferior y sus paneles) conservan su propio scroll.
 */
const SMOOTH_SCROLL = {
  /** Fracción del camino que recorre en cada fotograma: menos es más suave (por defecto 0,1). */
  lerp: 0.08,
  /** Distancia por paso de rueda respecto a la nativa. */
  wheelMultiplier: 0.8,
} as const;

export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      ...SMOOTH_SCROLL,
      autoRaf: true,
      // los enlaces con # se deslizan hasta su sección y respetan su scroll-margin
      anchors: true,
      // contenedores con scroll propio dentro de la página
      allowNestedScroll: true,
      // al pulsar un enlace se corta la inercia: la página nueva empieza quieta
      stopInertiaOnNavigate: true,
    });
    return () => lenis.destroy();
  }, []);

  return null;
}
