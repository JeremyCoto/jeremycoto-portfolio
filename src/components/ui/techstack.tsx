"use client";

import {
  memo,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";

import { cn } from "@/lib/utils";

/*
 * Tech Stack Dock, de carolina (21st.dev/@carolinaraulino/components/techstack).
 * Misma animación y mismos valores que el original, con los colores del portafolio.
 */

export interface ToolDockItem {
  /** Texto del tooltip y nombre para lectores de pantalla. */
  label: string;
  /** Decorativo: las imágenes llevan `alt=""`. */
  icon: ReactNode;
}

type ToolDockProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & {
  items: readonly ToolDockItem[];
  /** Tamaño máximo en px; la fila se encoge si no cabe. */
  size?: number;
  /** Cuánto se mete cada ficha bajo la anterior, en proporción a su ancho. */
  overlap?: number;
  /** Cuánto crece la ficha bajo el puntero (0,28 = 28 %). */
  magnification?: number;
  /** Nombre accesible de la lista. */
  label?: string;
};

/** Inclinación fija por posición: igual en cada render. */
const TILT = [-7, 5, -4, 8, -6, 4, -8, 6, -3, 7, -5, 6];
/** Anchos de ficha a cada lado del puntero que todavía crecen. */
const REACH = 1.2;
/** Cuánto sube una ficha ampliada, en altos de ficha. */
const LIFT = 0.19;
const SPRING = { stiffness: 520, damping: 40, mass: 0.5 };

/** Centro en reposo de cada hueco, medido sin transformaciones. */
interface DockLayout {
  centers: number[];
  width: number;
}

/** Ampliación (0–1) de la ficha `k` con el puntero en `x`. */
function swellAt({ centers, width }: DockLayout, k: number, x: number): number {
  const center = centers[k];
  if (!Number.isFinite(x) || center === undefined || !width) return 0;
  return Math.max(0, 1 - Math.abs(x - center) / width / REACH) ** 2;
}

/** Entrada: las fichas aparecen de izquierda a derecha la primera vez que se ven. */
const DEAL: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.94, filter: "blur(3px)" },
  shown: ({ index, still }: { index: number; still: boolean }) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: still ? { duration: 0 } : { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: index * 0.04 },
    transitionEnd: { filter: "none" },
  }),
};

interface DockTileProps {
  item: ToolDockItem;
  index: number;
  count: number;
  pointer: MotionValue<number>;
  layout: RefObject<DockLayout>;
  still: boolean;
  overlap: number;
  magnification: number;
}

/**
 * Todo se calcula con la posición del puntero frente al centro en reposo de la ficha,
 * nunca con lo que hay debajo: así no parpadea cuando las fichas crecen y se solapan.
 */
const DockTile = memo(function DockTile({
  item,
  index,
  count,
  pointer,
  layout,
  still,
  overlap,
  magnification,
}: DockTileProps) {
  const lean = TILT[index % TILT.length];
  // Lo que una ficha ampliada aparta a cada vecina, en anchos de ficha.
  const room = Math.max(0, overlap + magnification / 2);

  const near = useTransform(pointer, (x) => (still ? 0 : swellAt(layout.current, index, x)));
  const push = useTransform(pointer, (x) => {
    if (still) return 0;
    const { centers, width } = layout.current;
    const shift = centers.reduce(
      (total, _, k) => (k === index ? total : total + swellAt(layout.current, k, x) * (k < index ? 1 : -1)),
      0,
    );
    return shift * width * room;
  });

  const swell = useSpring(near, SPRING);
  const x = useSpring(push, SPRING);
  const scale = useTransform(swell, (value) => 1 + value * magnification);
  const y = useTransform(swell, (value) => -value * LIFT * layout.current.width);
  const rotate = useTransform(swell, (value) => lean * (1 - value));

  return (
    <motion.li
      custom={{ index, still }}
      variants={DEAL}
      className="pointer-events-none relative flex"
      style={{
        // En reposo cada ficha tapa a la siguiente.
        zIndex: count - index,
        marginLeft: index === 0 ? 0 : `calc(var(--tool-dock-size) * ${-overlap})`,
      }}
    >
      <motion.div
        role="img"
        aria-label={item.label}
        style={{ x, y, scale, rotate }}
        className="size-(--tool-dock-size) origin-bottom will-change-transform select-none"
      >
        {item.icon}
      </motion.div>
    </motion.li>
  );
});

/** Fila de fichas solapadas que crece alrededor del puntero, con un tooltip que se desliza. */
export function ToolDock({
  items,
  size = 56,
  overlap = 0.12,
  magnification = 0.28,
  label = "Tools",
  className,
  ...props
}: ToolDockProps) {
  const rail = useRef<HTMLUListElement>(null);
  const layout = useRef<DockLayout>({ centers: [], width: 0 });
  const still = useReducedMotion() ?? false;
  // Posición del puntero en la fila (px); Infinity cuando está fuera.
  const pointer = useMotionValue(Number.POSITIVE_INFINITY);
  const [isOpen, setIsOpen] = useState(false);
  // La leen los eventos del puntero, que pueden dispararse dos veces antes de un render.
  const current = useRef<number | null>(null);
  // El tooltip se desliza entre fichas, pero al abrirse aparece en su sitio.
  const [glide, setGlide] = useState(false);
  const [at, setAt] = useState(0);
  // Se conserva al salir para que el texto no desaparezca durante el fundido.
  const [text, setText] = useState(items[0]?.label ?? "");

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    function measure() {
      if (!element) return;
      const slots = Array.from(element.children).filter((child) => child instanceof HTMLElement);
      layout.current = {
        centers: slots.map((slot) => slot.offsetLeft + slot.offsetWidth / 2),
        width: slots[0]?.offsetWidth ?? 0,
      };
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [items.length]);

  function track(clientX: number) {
    const element = rail.current;
    if (!element) return;
    const x = clientX - element.getBoundingClientRect().left;
    pointer.set(x);
    const { centers } = layout.current;
    if (centers.length === 0) return;
    const nearest = centers.reduce(
      (best, center, index) => (Math.abs(x - center) < Math.abs(x - centers[best]) ? index : best),
      0,
    );
    if (nearest === current.current) return;
    setGlide(current.current !== null);
    current.current = nearest;
    setIsOpen(true);
    setText(items[nearest]?.label ?? "");
    setAt(centers[nearest]);
  }

  function release() {
    pointer.set(Number.POSITIVE_INFINITY);
    current.current = null;
    setIsOpen(false);
  }

  // La fila cabe en su contenedor, con sitio para abrirse a ambos lados.
  const span = 1 + (items.length - 1) * (1 - overlap) + 2 * Math.max(0, overlap + magnification / 2);
  // Lo que sube una ficha ampliada; el tooltip queda por encima.
  const rise = LIFT + magnification;

  return (
    <div className={cn("@container flex w-full justify-center", className)} {...props}>
      <div
        className="relative w-fit pt-[calc(var(--tool-dock-size)*var(--tool-dock-rise)+2.75rem)]"
        style={
          {
            "--tool-dock-size": `min(${size}px, calc((100cqw - 1rem) / ${span}))`,
            "--tool-dock-rise": rise,
          } as CSSProperties
        }
      >
        <span
          aria-hidden="true"
          data-state={isOpen ? "open" : "closed"}
          className={cn(
            "pointer-events-none absolute bottom-[calc(var(--tool-dock-size)*(1+var(--tool-dock-rise))+0.625rem)] left-0 z-30 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium whitespace-nowrap text-foreground opacity-0 shadow-sm ease-[cubic-bezier(0.22,1,0.36,1)] data-[state=open]:opacity-100 motion-reduce:transition-none",
            glide ? "transition-[translate,opacity] duration-300" : "transition-opacity duration-200",
          )}
          style={{ translate: `calc(${at}px - 50%) 0` }}
        >
          {text}
          <span className="absolute -bottom-[5px] left-1/2 -ml-[4.5px] size-[9px] rotate-45 rounded-br-[2px] border-r border-b border-border bg-card" />
        </span>

        <motion.ul
          ref={rail}
          role="list"
          aria-label={label}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.2 }}
          onPointerMove={(event) => track(event.clientX)}
          onPointerDown={(event) => track(event.clientX)}
          onPointerLeave={release}
          onPointerUp={(event) => {
            if (event.pointerType !== "mouse") release();
          }}
          onPointerCancel={release}
          className="relative flex w-fit touch-pan-y"
        >
          {items.map((item, index) => (
            <DockTile
              key={item.label}
              item={item}
              index={index}
              count={items.length}
              pointer={pointer}
              layout={layout}
              still={still}
              overlap={overlap}
              magnification={magnification}
            />
          ))}
        </motion.ul>
      </div>
    </div>
  );
}

/** Ficha tipo icono de app: se ve bien en tema claro y oscuro. El color va en `className`. */
export function ToolDockTile({ className, children, ...props }: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={cn(
        "relative grid size-full place-items-center overflow-hidden rounded-[23%] bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.08),0_1px_1.5px_rgb(0_0_0/0.16),0_0_0.5px_rgb(0_0_0/0.12)]",
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-linear-to-b after:from-white/15 after:to-transparent after:shadow-[inset_0_0_0_0.5px_rgb(255_255_255/0.14),inset_0_1px_0_rgb(255_255_255/0.3)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
