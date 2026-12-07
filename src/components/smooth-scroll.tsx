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
  /** Fracción del camino que recorre en cada fotograma (la del portafolio de Elias): suave y sin sentirse lento. */
  lerp: 0.105,
  /** Distancia por paso de rueda respecto a la nativa (la de Elias). */
  wheelMultiplier: 0.95,
} as const;

/** Desplazamientos por código (p. ej. las pestañas de Projects): 1,3 s con salida suave, como en Elias. */
const SCROLL_TO_DURATION = 1.3;
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

/** La instancia activa, para desplazar la página por código con la misma suavidad. */
let activeLenis: Lenis | null = null;

/** Desliza la página hasta `top` (px desde arriba): con Lenis si está activo; si no, con el desplazamiento nativo. */
export function scrollPageTo(top: number, instant = false): void {
  if (activeLenis) {
    activeLenis.scrollTo(top, { immediate: instant, duration: SCROLL_TO_DURATION, easing: easeOutQuart });
    return;
  }
  window.scrollTo({ top, behavior: instant ? "auto" : "smooth" });
}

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
    activeLenis = lenis;
    // html y body tienen alto fijo (h-full) y Lenis no ve crecer la página al navegar: conservaría el límite
    // de la página anterior y no dejaría llegar al final de una más larga. Lo que crece es <main>: al cambiar,
    // se vuelven a medir las dimensiones (sin cortar un desplazamiento en curso, como haría lenis.resize()).
    const main = document.querySelector("main");
    const observer = new ResizeObserver(() => lenis.dimensions.resize());
    if (main) observer.observe(main);
    return () => {
      observer.disconnect();
      activeLenis = null;
      lenis.destroy();
    };
  }, []);

  return null;
}
