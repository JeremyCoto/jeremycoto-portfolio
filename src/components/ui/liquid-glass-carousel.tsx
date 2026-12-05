"use client";

import { gsap } from "gsap";
import {
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  createCarousel,
  prefersReducedMotion,
  type CarouselSlide,
  type LiquidGlassCarouselHandle,
} from "@/components/ui/liquid-glass-carousel-utils/engine";
import { WebGLErrorBoundary, WebGLFallback } from "@/components/ui/liquid-glass-carousel-utils/webgl-error-boundary";
import { cn } from "@/lib/utils";

/*
 * Liquid Glass Carousel (21st.dev/@harshjadhavconnect), combinado con Warp Carousel (21st.dev/@louisstudios):
 * movimiento, lente, enfoque y entrada del primero; tamaño de tarjeta y luces de arriba y abajo del segundo.
 * Para el portafolio: colores del tema, vídeo en las tarjetas y un enlace "Preview" al enfocar un proyecto.
 */

export interface LiquidGlassCarouselItem extends CarouselSlide {
  /** Sitio en vivo que abre "Preview" mientras la tarjeta está enfocada. */
  href?: string;
}

export interface LiquidGlassCarouselProps {
  items: LiquidGlassCarouselItem[];
  gap?: number;
  /** Color de fondo (cualquier color CSS). */
  background?: string;
  /** Entrada: las tarjetas suben y crecen. Se omite con movimiento reducido. */
  entry?: boolean;
  /** Nombre accesible del carrusel. */
  label?: string;
  previewLabel?: string;
  className?: string;
  style?: CSSProperties;
  onActiveChange?: (index: number) => void;
  onFocusChange?: (focused: boolean) => void;
}

/** Con pocos proyectos se repiten para que la fila llene los lados también durante la entrada. */
const MIN_SLIDES = 6;
/** Cuánto sube el título al enfocar, en proporción al alto del carrusel. */
const FOCUS_TITLE_LIFT = 0.025;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

const DEFAULT_BACKGROUND = "#ffffff";
const WEBGL_MESSAGE = "This carousel needs WebGL, which is unavailable in this browser.";

function CarouselView({
  items,
  gap = 12,
  background = DEFAULT_BACKGROUND,
  entry = true,
  label = "Projects",
  previewLabel = "Preview",
  className,
  style,
  onActiveChange,
  onFocusChange,
}: LiquidGlassCarouselProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<LiquidGlassCarouselHandle | null>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const counterRef = useRef<HTMLParagraphElement>(null);
  const revealPlayedRef = useRef(false);
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const [entryDone, setEntryDone] = useState(!entry);
  const labelId = useId();
  const count = items.length;
  const slides = useMemo(() => {
    const out: LiquidGlassCarouselItem[] = [];
    while (count > 0 && out.length < MIN_SLIDES) out.push(...items);
    return out;
  }, [items, count]);
  const index = count ? active % count : 0;
  const current = items[index];
  const onActiveChangeRef = useRef(onActiveChange);
  const onFocusChangeRef = useRef(onFocusChange);
  useLayoutEffect(() => {
    onActiveChangeRef.current = onActiveChange;
    onFocusChangeRef.current = onFocusChange;
  });

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || slides.length === 0) return;

    const engine = createCarousel(mount, cursorRef.current, {
      items: slides,
      gap,
      background,
      entry,
      onActiveChange: (next) => {
        setActive(next);
        onActiveChangeRef.current?.(next % count);
      },
      onFocusChange: (open) => {
        setFocused(open);
        onFocusChangeRef.current?.(open);
      },
      onEntryDone: setEntryDone,
    });
    // sin WebGL: el error lo recoge WebGLErrorBoundary, que muestra el aviso
    if (!engine) throw new Error(WEBGL_MESSAGE);
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [slides, count, gap, background, entry]);

  useEffect(() => {
    const title = titleRef.current;
    const counter = counterRef.current;
    if (!title || !counter) return;
    const reduced = prefersReducedMotion();
    gsap.set(title, { xPercent: -50 });
    gsap.set(counter, { xPercent: -50 });

    if (!entryDone && entry && !reduced) {
      gsap.set([title, counter], { autoAlpha: 0 });
      revealPlayedRef.current = false;
      return;
    }

    // el original sube el título un 5 % de la ventana (ocupa la pantalla); aquí, del alto del panel
    const y = focused ? -(title.parentElement?.clientHeight ?? window.innerHeight) * FOCUS_TITLE_LIFT : 0;
    if (entryDone && !focused && !revealPlayedRef.current) {
      revealPlayedRef.current = true;
      gsap.fromTo(title, { autoAlpha: 0 }, { autoAlpha: 1, duration: reduced ? 0 : 1.6, ease: "power2.out" });
      gsap.fromTo(
        counter,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: reduced ? 0 : 1.6, ease: "power2.out", delay: reduced ? 0 : 0.18 },
      );
      return;
    }

    gsap.to(title, { y, autoAlpha: 1, duration: reduced ? 0 : 0.4, ease: "power3.out" });
    gsap.to(counter, { autoAlpha: focused ? 0 : 1, duration: reduced ? 0 : 0.4, ease: "power3.out" });
  }, [focused, entryDone, entry]);

  useEffect(() => {
    const title = titleRef.current;
    const counter = counterRef.current;
    return () => {
      gsap.killTweensOf([title, counter]);
    };
  }, []);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      engineRef.current?.next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      engineRef.current?.previous();
    } else if (event.key === "Escape" && focused) {
      // cierra el enfoque sin cerrar el panel
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopImmediatePropagation();
      engineRef.current?.closeFocus();
    }
  };

  const title = current?.title ?? "";
  const preview = focused && current?.href ? current.href : null;

  return (
    <div
      className={cn(
        "relative h-full min-h-[420px] w-full overflow-hidden text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset",
        className,
      )}
      style={{ background, ...style }}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-labelledby={labelId}
      onKeyDown={onKeyDown}
    >
      <p id={labelId} className="sr-only">
        {label}
      </p>
      <p className="sr-only" aria-live="polite">
        {title}, {pad(index + 1)} of {pad(count)}
        {focused ? ", focused" : ""}
      </p>

      <div ref={mountRef} className="absolute inset-0" />

      <p
        ref={titleRef}
        className="pointer-events-none absolute top-[4.5%] left-1/2 z-10 m-0 text-center text-[15px] font-medium tracking-[-0.02em] whitespace-nowrap opacity-0 sm:text-[17px]"
      >
        {title}
      </p>
      <p
        ref={counterRef}
        className="pointer-events-none absolute bottom-[6%] left-1/2 z-10 m-0 text-center text-[13px] font-medium tracking-[-0.02em] tabular-nums opacity-0 sm:text-[15px]"
      >
        {pad(index + 1)}/{pad(count)}
      </p>

      <div
        ref={cursorRef}
        className="pointer-events-none absolute top-0 left-0 z-20 text-[13px] font-medium text-white mix-blend-difference"
      >
        View
      </div>

      <button
        type="button"
        onClick={() => engineRef.current?.closeFocus()}
        aria-label="Close focused project"
        tabIndex={focused ? 0 : -1}
        className="absolute top-[4.5%] right-[4%] z-20 text-[13px] font-medium text-white mix-blend-difference transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        style={{ opacity: focused ? 1 : 0, pointerEvents: focused ? "auto" : "none" }}
      >
        Close
      </button>

      <a
        href={preview ?? undefined}
        target="_blank"
        rel="noopener noreferrer"
        draggable={false}
        aria-hidden={!preview}
        tabIndex={preview ? 0 : -1}
        className={cn(
          "absolute bottom-[5%] left-1/2 z-20 flex h-8 -translate-x-1/2 items-center justify-center gap-1 rounded-full bg-background/90 px-3 text-xs font-medium text-foreground shadow-sm ring-1 ring-foreground/10 backdrop-blur-sm transition duration-300 hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none",
          preview ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
        )}
      >
        {previewLabel}
        <span className="sr-only">{title} (opens in a new tab)</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="size-3.5">
          <path
            fillRule="evenodd"
            d="M5.22 14.78a.75.75 0 0 0 1.06 0l7.22-7.22v5.69a.75.75 0 0 0 1.5 0v-7.5a.75.75 0 0 0-.75-.75h-7.5a.75.75 0 0 0 0 1.5h5.69l-7.22 7.22a.75.75 0 0 0 0 1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </a>
    </div>
  );
}

/** Fila infinita de proyectos con lente de cristal líquido y luces. El contenedor necesita alto. */
export function LiquidGlassCarousel(props: LiquidGlassCarouselProps) {
  const { background = DEFAULT_BACKGROUND, className, style } = props;
  return (
    <WebGLErrorBoundary
      fallback={
        <WebGLFallback
          className={cn("h-full min-h-[420px] w-full", className)}
          style={{ background, ...style }}
          message={WEBGL_MESSAGE}
        />
      }
    >
      <CarouselView {...props} />
    </WebGLErrorBoundary>
  );
}

export default LiquidGlassCarousel;
