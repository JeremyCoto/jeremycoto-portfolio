/**
 * Proyectos de /projects (cuarto botón de la barra inferior). Jeremy prepara cinco: los que aún no tienen
 * contenido se muestran como «Coming soon». Para publicar uno, completa sus datos y guarda su grabación
 * (MP4 sin audio) y su portada en public/videos/projects.
 */
export interface LiveProject {
  id: string;
  status: "live";
  title: string;
  /** Tipo de proyecto, sobre el título. */
  kind: string;
  /** Una frase que lo describe. */
  line: string;
  /** Tecnologías con las que está hecho. */
  tech: readonly string[];
  /** Sitio en vivo que abre «View project». */
  href: string;
  /** Grabación de pantalla que se repite en bucle. */
  video: string;
  /** Primer fotograma: se ve mientras carga el vídeo, con movimiento reducido y como luz de fondo. */
  poster: string;
}

export interface UpcomingProject {
  id: string;
  status: "soon";
}

export type Project = LiveProject | UpcomingProject;

export const COMING_SOON = "Coming soon";

export const PROJECTS: readonly Project[] = [
  {
    id: "lumea",
    status: "live",
    title: "LUMÉA",
    kind: "E-commerce",
    // descripción del propio sitio publicado
    line: "A shoppable skincare wall of twelve SVG products that turns into a full product page.",
    tech: ["Next.js", "React", "Tailwind CSS"],
    href: "https://component-skincare.vercel.app",
    video: "/videos/projects/lumea.mp4",
    poster: "/videos/projects/lumea.jpg",
  },
  { id: "project-2", status: "soon" },
  { id: "project-3", status: "soon" },
  { id: "project-4", status: "soon" },
  { id: "project-5", status: "soon" },
];

export const PROJECTS_PATH = "/projects";

export function isLive(project: Project): project is LiveProject {
  return project.status === "live";
}
