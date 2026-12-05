/**
 * Proyectos del carrusel (cuarto icono de la barra inferior, components/ui/liquid-glass-carousel.tsx).
 * Para añadir uno: guarda el vídeo (MP4 sin audio) y su portada en public/videos/projects y agrega un elemento
 * a PROJECTS. Un proyecto sin vídeo se muestra con una tarjeta de degradado y su número.
 */
export interface Project {
  id: string;
  title: string;
  /** Sitio en vivo que abre el enlace Preview. */
  href: string;
  /** Grabación de pantalla que se repite en bucle. */
  video?: string;
  /** Primer fotograma: se ve mientras carga el vídeo y con movimiento reducido. */
  poster?: string;
}

export const PROJECTS: readonly Project[] = [
  {
    id: "lumea",
    title: "LUMÉA",
    href: "https://component-skincare.vercel.app",
    video: "/videos/projects/lumea.mp4",
    poster: "/videos/projects/lumea.jpg",
  },
  {
    id: "picture-rail-gallery",
    title: "Picture Rail Gallery",
    href: "https://picture-rail-gallery.vercel.app",
  },
];
