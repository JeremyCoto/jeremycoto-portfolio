/**
 * Proyectos de la rueda (cuarto icono de la barra inferior).
 * Para añadir uno: guarda el vídeo (16:9, MP4 sin audio) y su portada en public/videos/projects
 * y agrega un elemento a PROJECTS. Cada proyecto nuevo ocupa el lugar de una tarjeta "Coming soon".
 */
export interface Project {
  id: string;
  title: string;
  /** Sitio en vivo que abre el botón Preview. */
  href: string;
  /** Grabación de pantalla que se repite en bucle. */
  video: string;
  /** Primer fotograma: se ve mientras carga el vídeo. */
  poster: string;
}

export const PROJECTS: readonly Project[] = [
  {
    id: "lumea",
    title: "LUMÉA",
    href: "https://component-skincare.vercel.app",
    video: "/videos/projects/lumea.mp4",
    poster: "/videos/projects/lumea.jpg",
  },
];

/** Tarjetas de la rueda: las que aún no tienen proyecto se muestran como "Coming soon". */
export const PROJECT_SLOTS = 5;

export const COMING_SOON_TITLE = "Coming soon";

export type ProjectSlot = Project | { id: string; title: string };

export function buildProjectSlots(
  projects: readonly Project[] = PROJECTS,
  slots: number = PROJECT_SLOTS,
): ProjectSlot[] {
  const missing = Math.max(0, slots - projects.length);
  return [
    ...projects,
    ...Array.from({ length: missing }, (_, index) => ({
      id: `coming-soon-${projects.length + index + 1}`,
      title: COMING_SOON_TITLE,
    })),
  ];
}
