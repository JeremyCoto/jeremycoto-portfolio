"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";

import { buildProjectCards } from "@/components/floating-nav/project-cards";
import { useThemeSurface } from "@/hooks/use-theme-surface";

// three y gsap solo se descargan al abrir el panel
const LiquidGlassCarousel = dynamic(
  () => import("@/components/ui/liquid-glass-carousel").then((module) => module.LiquidGlassCarousel),
  { ssr: false },
);

/** Cuarto icono de la barra inferior: los proyectos en el carrusel de cristal líquido. */
export function ProjectsPanel() {
  const surface = useThemeSurface();
  const font = surface?.font;
  // mismas tarjetas mientras no cambie la fuente: un arreglo nuevo reiniciaría el carrusel
  const cards = useMemo(() => (font ? buildProjectCards(font) : []), [font]);

  return (
    <div className="h-[min(36rem,calc(100svh-9rem))] w-[min(60rem,calc(100vw-2.5rem))] max-sm:h-[min(26rem,calc(100svh-9rem))]">
      {surface ? (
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
