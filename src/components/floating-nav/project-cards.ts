import type { LiquidGlassCarouselItem } from "@/components/ui/liquid-glass-carousel";
import { WARP_CARD_ASPECT } from "@/components/ui/liquid-glass-carousel-utils/config";
import {
  paintPlaceholderCard,
  type PlaceholderLook,
} from "@/components/ui/liquid-glass-carousel-utils/placeholder-card";
import { PROJECTS, type Project } from "@/content/projects";

/** Luz de cada proyecto, por orden: los colores de las dos primeras tarjetas de Warp Carousel. */
export const PROJECT_GLOWS = ["#12b0e8", "#62bce8"] as const;

/** Tarjeta morada de Warp Carousel, para un proyecto que aún no tiene grabación. */
const PLACEHOLDER_LOOK: PlaceholderLook = {
  numeral: ["#e2a6ff", "#fff6ff"],
  accent: "#d9a8ff",
  mesh: [
    "#4c2d5f",
    "#3b2245",
    "#3e285b",
    "#33204f",
    "#381844",
    "#572571",
    "#644096",
    "#4f3688",
    "#8358f6",
    "#8d54f3",
    "#5e20ac",
    "#6e24b7",
    "#482e6d",
    "#261b48",
    "#825bf6",
    "#d48cff",
    "#d07bff",
    "#b359ff",
    "#2d1837",
    "#140a1b",
    "#2c1d66",
    "#3a2383",
    "#693bca",
    "#8b42ef",
    "#411c5b",
    "#300753",
    "#3b006e",
    "#500f79",
    "#7e31c1",
    "#9541f3",
    "#44245a",
    "#3f0c69",
    "#6f15b9",
    "#d17cff",
    "#e2a3ff",
    "#a668ff",
    "#4b2f60",
    "#4d2172",
    "#6819aa",
    "#9b48dc",
    "#965dc9",
    "#7745c4",
  ],
};

function hasRecording(project: Project): boolean {
  return Boolean(project.video || project.poster);
}

/** Tarjetas del carrusel: con grabación muestran el vídeo; sin ella, la tarjeta de degradado con su número. */
export function buildProjectCards(font: string, projects: readonly Project[] = PROJECTS): LiquidGlassCarouselItem[] {
  return projects.map((project, index) => ({
    title: project.title,
    href: project.href,
    aspect: WARP_CARD_ASPECT,
    src: project.poster,
    video: project.video,
    glow: PROJECT_GLOWS[index % PROJECT_GLOWS.length],
    paint: hasRecording(project)
      ? undefined
      : (width: number) =>
          paintPlaceholderCard(width, WARP_CARD_ASPECT, PLACEHOLDER_LOOK, String(index + 1).padStart(2, "0"), font),
  }));
}
