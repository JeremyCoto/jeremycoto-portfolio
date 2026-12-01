"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { ArrowUpRightIcon, PauseIcon, PlayIcon } from "@heroicons/react/24/outline";
import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";
import { clamp, lerp, restPosition, wheelMetrics } from "@/lib/works-wheel";

/*
 * Works Wheel, de crafterui (21st.dev/@crafterui/components/works-wheel).
 * En reposo las tarjetas forman un anillo alrededor del título; al girar, el anillo se abre en un
 * tambor vertical con una tarjeta al frente. Todo depende de un número, `turn`: 0 es el anillo,
 * 1 el tambor con la primera tarjeta al frente y cada entero siguiente, una tarjeta más.
 *
 * Cambios sobre el original: vídeo en bucle, tarjetas "Coming soon", botón Preview visible,
 * versión para móvil, clics que funcionan junto al arrastre y animación que se detiene en reposo.
 */

export interface WorksWheelItem {
  id: string;
  title: string;
  /** Sitio en vivo. Sin él, la tarjeta no muestra el botón. */
  href?: string;
  /** Sin vídeo, la tarjeta es un espacio reservado con su título. */
  video?: string;
  poster?: string;
}

interface WorksWheelProps extends Omit<ComponentPropsWithoutRef<"section">, "children"> {
  items: readonly WorksWheelItem[];
  /** Texto del centro del anillo y nombre accesible. */
  label: string;
  hint: string;
  action: string;
}

/** Grados entre tarjetas del tambor. */
const STEP = 40;
/** Tarjetas a cada lado del frente que se dibujan. */
const CULL = 1.6;
const WHEEL_UNITS = 900;
const DRAG_UNITS = 420;
/** Movimiento mínimo (px) para que un toque sea un arrastre y no un clic. */
const DRAG_THRESHOLD = 5;
/** Alto de línea para navegadores que miden la rueda en líneas. */
const WHEEL_LINE = 16;
/** Pausa (ms) tras el último evento de rueda antes de encajar en una tarjeta. */
const SETTLE = 140;
/** Parte de la distancia que se recorre en cada fotograma de 60 Hz. */
const EASE = 0.12;
const FRAME_MS = 1000 / 60;
const MAX_FRAMES = 3;
const AT_REST = 0.0005;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const toIndex = (index: number) => String(index + 1).padStart(2, "0");

/** Los dos estados en una sola cadena: el anillo se apaga a medida que `m` llega al tambor. */
function place(ringDeg: number, drumDeg: number, ringR: number, drumR: number, bow: number, m: number): string {
  // El tambor se curva hacia la izquierda: la tarjeta del frente queda centrada.
  const bowX = -bow * (1 - Math.cos(toRadians(drumDeg)));
  return (
    `translateX(${m * bowX}px)` +
    ` rotateZ(${(1 - m) * ringDeg}deg) translateY(${-(1 - m) * ringR}px)` +
    ` rotateX(${m * drumDeg}deg) translateZ(${m * drumR}px)`
  );
}

const CARD_BUTTON =
  "absolute bottom-2.5 flex h-8 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm ring-1 ring-foreground/10 backdrop-blur-sm transition hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

interface CardMediaProps {
  item: WorksWheelItem & { video: string };
  action: string;
  /** Es la tarjeta seleccionada: solo ella reproduce el vídeo. */
  isActive: boolean;
  /** Está desplegada al frente: solo entonces muestra sus botones. */
  isFront: boolean;
}

function CardMedia({ item, action, isActive, isFront }: CardMediaProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  // null = el visitante no ha decidido: manda la preferencia de movimiento.
  const [pausedByUser, setPausedByUser] = useState<boolean | null>(null);
  const isPaused = pausedByUser ?? reduceMotion;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!isActive || isPaused) {
      video.pause();
      return;
    }
    video.play().catch((error: unknown) => {
      // El navegador bloqueó la reproducción automática (p. ej., ahorro de batería): se ofrece el botón.
      if (error instanceof DOMException && error.name === "NotAllowedError") setPausedByUser(true);
    });
  }, [isActive, isPaused]);

  return (
    <>
      <video
        ref={videoRef}
        src={item.video}
        poster={item.poster}
        aria-label={`${item.title} screen recording`}
        muted
        loop
        playsInline
        disablePictureInPicture
        preload="none"
        className="size-full object-cover"
      />
      <div
        inert={!isFront}
        className={cn("transition-opacity duration-300 motion-reduce:transition-none", !isFront && "opacity-0")}
      >
        <button
          type="button"
          aria-label={isPaused ? "Play video" : "Pause video"}
          onClick={() => setPausedByUser(!isPaused)}
          className={cn(CARD_BUTTON, "left-2.5 w-8")}
        >
          {isPaused ? <PlayIcon className="size-4" /> : <PauseIcon className="size-4" />}
        </button>
        {item.href ? (
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            draggable={false}
            className={cn(CARD_BUTTON, "right-2.5 gap-1 px-3 text-xs font-medium")}
          >
            {action}
            <span className="sr-only">{item.title} (opens in a new tab)</span>
            <ArrowUpRightIcon className="size-3.5" />
          </a>
        ) : null}
      </div>
    </>
  );
}

function CardPlaceholder({ title, index }: { title: string; index: number }) {
  return (
    <span className="flex size-full flex-col items-center justify-center gap-1 bg-linear-to-br from-muted to-card text-center">
      <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">{toIndex(index)}</span>
      <span className="text-sm text-muted-foreground">{title}</span>
    </span>
  );
}

export function WorksWheel({ items, label, hint, action, className, ...props }: WorksWheelProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const faceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const labelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);

  // Posición de la rueda y su destino. Se escriben directo en el DOM: girar no provoca renders.
  const turn = useRef(0);
  const target = useRef(0);
  const requestDraw = useRef<() => void>(() => undefined);
  const settleTimer = useRef<number | undefined>(undefined);
  const drag = useRef<{ startY: number; lastY: number; from: number; isDragging: boolean } | null>(null);
  const skipClick = useRef(false);

  const [active, setActive] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [stage, setStage] = useState({ width: 0, height: 0 });
  const reduceMotion = useReducedMotion() ?? false;

  const count = items.length;
  const last = Math.max(count - 1, 0);
  const metrics = useMemo(() => wheelMetrics(stage.width, stage.height, count), [stage, count]);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    function measure() {
      if (element) setStage({ width: element.clientWidth, height: element.clientHeight });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Un pase por fotograma hasta llegar al destino; después se detiene.
  useEffect(() => {
    if (!stage.height) return;
    const { ringR, ringScale, drumR, bow } = metrics;
    let frame = 0;
    let previous = 0;

    function draw(now: number) {
      const frames = previous ? Math.min((now - previous) / FRAME_MS, MAX_FRAMES) : 1;
      previous = now;
      const gap = target.current - turn.current;
      const isAtRest = reduceMotion || Math.abs(gap) < AT_REST;
      turn.current = isAtRest ? target.current : turn.current + gap * (1 - (1 - EASE) ** frames);

      const m = clamp(turn.current, 0, 1);
      const position = Math.max(0, turn.current - 1);

      // El tambor retrocede para que su cara frontal quede en el plano de la imagen.
      if (wheelRef.current) wheelRef.current.style.transform = `translateZ(${-m * drumR}px)`;

      for (let i = 0; i < count; i++) {
        const distance = i - position;
        const card = cardRefs.current[i];
        const face = faceRefs.current[i];
        if (card) {
          const isCulled = m > 0.5 && Math.abs(distance) > CULL;
          card.style.transform = place(distance * (360 / count), distance * STEP, ringR, drumR, bow, m);
          card.style.visibility = isCulled ? "hidden" : "visible";
          card.style.zIndex = String(Math.round(100 - Math.abs(distance) * 2));
        }
        if (face) face.style.transform = `scale(${lerp(ringScale, 1, m)})`;
      }

      if (labelRef.current) labelRef.current.style.opacity = String(1 - m);
      if (titleRef.current) titleRef.current.style.opacity = String(m);
      setActive(clamp(Math.round(position), 0, last));
      setIsExpanded(m > 0.5);

      frame = isAtRest ? 0 : requestAnimationFrame(draw);
    }

    requestDraw.current = () => {
      if (frame) return;
      previous = 0;
      frame = requestAnimationFrame(draw);
    };
    requestDraw.current();

    return () => {
      cancelAnimationFrame(frame);
      requestDraw.current = () => undefined;
    };
  }, [metrics, stage.height, count, last, reduceMotion]);

  const turnTo = useCallback(
    (next: number) => {
      target.current = clamp(next, 0, count === 0 ? 0 : last + 1);
      requestDraw.current();
    },
    [count, last],
  );

  // Evento nativo porque hay que poder cancelarlo: la página no se mueve bajo el panel.
  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    let from: number | null = null;

    function onWheel(event: WheelEvent) {
      // Con Ctrl es un zoom del navegador.
      if (event.ctrlKey || !element) return;
      event.preventDefault();
      from ??= target.current;
      const unit =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? WHEEL_LINE
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? element.clientHeight
            : 1;
      turnTo(target.current + (event.deltaY * unit) / WHEEL_UNITS);
      window.clearTimeout(settleTimer.current);
      settleTimer.current = window.setTimeout(() => {
        turnTo(restPosition(target.current, from ?? target.current));
        from = null;
      }, SETTLE);
    }

    element.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      element.removeEventListener("wheel", onWheel);
      window.clearTimeout(settleTimer.current);
    };
  }, [turnTo]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    skipClick.current = false;
    drag.current = { startY: event.clientY, lastY: event.clientY, from: target.current, isDragging: false };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || !event.isPrimary) return;
    // El botón se soltó fuera del escenario antes de empezar a arrastrar.
    if (event.buttons === 0) {
      drag.current = null;
      return;
    }
    if (!current.isDragging) {
      if (Math.abs(event.clientY - current.startY) < DRAG_THRESHOLD) return;
      // Se captura solo al arrastrar: capturar al pulsar anularía los clics en los botones.
      event.currentTarget.setPointerCapture(event.pointerId);
      skipClick.current = true;
    }
    turnTo(target.current + (current.lastY - event.clientY) / DRAG_UNITS);
    drag.current = { ...current, lastY: event.clientY, isDragging: true };
  }

  function endDrag() {
    const current = drag.current;
    drag.current = null;
    if (current?.isDragging) turnTo(restPosition(target.current, current.from));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const position = Math.round(target.current);
    const destinations: Partial<Record<string, number>> = {
      ArrowDown: position + 1,
      ArrowRight: position + 1,
      ArrowUp: position - 1,
      ArrowLeft: position - 1,
      Home: 0,
      End: last + 1,
    };
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    turnTo(next);
  }

  return (
    <section
      aria-label={label}
      className={cn("@container relative flex flex-col overflow-hidden text-foreground select-none", className)}
      {...props}
    >
      <div
        ref={stageRef}
        tabIndex={0}
        role="group"
        aria-label={`${label}. Use the arrow keys to browse.`}
        className="relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden rounded-[20px] outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset active:cursor-grabbing"
        style={{ perspective: `${metrics.depth}px` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(event) => {
          if (!skipClick.current) return;
          skipClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        onKeyDown={onKeyDown}
      >
        <div
          ref={labelRef}
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
        >
          <span className="tracking-tight" style={{ fontSize: metrics.title }}>
            {label}
          </span>
          <span className="text-xs text-muted-foreground">{hint}</span>
        </div>

        <div ref={wheelRef} className="absolute top-1/2 left-1/2 transform-3d">
          {items.map((item, index) => {
            const { video } = item;
            return (
              <div
                key={item.id}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                className="absolute backface-hidden"
                style={{
                  width: metrics.cardW,
                  height: metrics.cardH,
                  marginLeft: -metrics.cardW / 2,
                  marginTop: -metrics.cardH / 2,
                }}
                // Atajo del puntero; con teclado se usa el índice o las flechas.
                onClick={() => {
                  if (!isExpanded || index !== active) turnTo(index + 1);
                }}
              >
                <div
                  ref={(node) => {
                    faceRefs.current[index] = node;
                  }}
                  className="relative size-full overflow-hidden rounded-lg bg-muted shadow-[0_18px_40px_-18px_var(--tw-shadow-color)] ring-1 shadow-foreground/12 ring-border"
                >
                  {video ? (
                    <CardMedia
                      item={{ ...item, video }}
                      action={action}
                      isActive={index === active}
                      isFront={isExpanded && index === active}
                    />
                  ) : (
                    <CardPlaceholder title={item.title} index={index} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Móvil: título e índice bajo la rueda. Escritorio: a los lados, como el original. */}
      <div className="pointer-events-none flex h-12 flex-none items-center justify-between gap-3 pr-1 pl-3 @min-[640px]:contents">
        <p
          ref={titleRef}
          aria-live="polite"
          className="min-w-0 truncate tracking-tight opacity-0 @min-[640px]:absolute @min-[640px]:top-1/2 @min-[640px]:left-[8%] @min-[640px]:-translate-y-1/2"
          style={{ fontSize: metrics.title }}
        >
          {isExpanded ? items[active]?.title : ""}
        </p>
        <ol
          role="list"
          className="pointer-events-auto flex flex-none text-xs text-muted-foreground @min-[640px]:absolute @min-[640px]:top-[7.5%] @min-[640px]:right-[2.5%] @min-[640px]:flex-col"
        >
          {items.map((item, index) => {
            const isCurrent = isExpanded && index === active;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-label={`${toIndex(index)} ${item.title}`}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => turnTo(index + 1)}
                  className={cn(
                    "flex h-9 min-w-8 cursor-pointer items-center justify-center gap-2 rounded-md px-1.5 tabular-nums transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none focus-visible:ring-inset @min-[640px]:h-7 @min-[640px]:w-full @min-[640px]:justify-end",
                    isCurrent && "font-medium text-foreground",
                  )}
                >
                  <span className="hidden @min-[640px]:inline">{item.title}</span>
                  <span className="@min-[640px]:hidden">{toIndex(index)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
