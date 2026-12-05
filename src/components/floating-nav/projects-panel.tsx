"use client";

import { useEffect, useMemo, useState } from "react";

import { buildProjectCards } from "@/components/floating-nav/project-cards";
import { useThemeSurface } from "@/hooks/use-theme-surface";

type CarouselComponent = typeof import("@/components/ui/liquid-glass-carousel").LiquidGlassCarousel;

// three y gsap van en su propio archivo: no pesan en la carga inicial
let loadedCarousel: CarouselComponent | null = null;
const loadCarousel = () =>
  import("@/components/ui/liquid-glass-carousel").then((module) => (loadedCarousel = module.LiquidGlassCarousel));

/**
 * El carrusel, sin Suspense: si ya se precargó aparece en el mismo render
 * (React retrasa ~300 ms lo que sale de un Suspense); si no, en cuanto llega.
 */
function useCarouselComponent(): CarouselComponent | null {
  const [component, setComponent] = useState<CarouselComponent | null>(() => loadedCarousel);
  useEffect(() => {
    if (component) return;
    let active = true;
    loadCarousel()
      .then((loaded) => {
        if (active) setComponent(() => loaded);
      })
      .catch((error: unknown) => console.error("Projects carousel failed to load", error));
    return () => {
      active = false;
    };
  }, [component]);
  return component;
}

/** Espera máxima a que el navegador quede libre antes de precargar, en ms. */
const PRELOAD_TIMEOUT = 4000;

/**
 * Descarga el carrusel cuando la página ya cargó y el navegador está libre, para que Projects abra al instante.
 * Se omite si el visitante pidió ahorrar datos.
 */
export function usePreloadProjectsCarousel() {
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    const preload = () => {
      // si falla, el panel lo vuelve a pedir al abrirse
      loadCarousel().catch(() => {});
    };
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(preload, { timeout: PRELOAD_TIMEOUT });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(preload, PRELOAD_TIMEOUT / 2);
    return () => clearTimeout(id);
  }, []);
}

/** Cuarto icono de la barra inferior: los proyectos en el carrusel de cristal líquido. */
export function ProjectsPanel() {
  const surface = useThemeSurface();
  const LiquidGlassCarousel = useCarouselComponent();
  const font = surface?.font;
  // mismas tarjetas mientras no cambie la fuente: un arreglo nuevo reiniciaría el carrusel
  const cards = useMemo(() => (font ? buildProjectCards(font) : []), [font]);

  return (
    <div className="h-[min(36rem,calc(100svh-9rem))] w-[min(60rem,calc(100vw-2.5rem))] max-sm:h-[min(26rem,calc(100svh-9rem))]">
      {surface && LiquidGlassCarousel ? (
        // eslint-disable-next-line react-hooks/static-components -- viene de un módulo que se carga una sola vez: siempre es el mismo componente
        <LiquidGlassCarousel
          items={cards}
          background={surface.background}
          label="Projects"
          className="rounded-[18px]"
          style={{ minHeight: 0 }}
        />
      ) : null}
    </div>
  );
}
