import { gsap } from "gsap";

import { ENTRY, FOCUS } from "@/components/ui/liquid-glass-carousel-utils/config";

/*
 * Líneas de tiempo de Liquid Glass Carousel, con sus mismas duraciones y curvas:
 * enfocar (las demás tarjetas caen y la central crece), cerrar el enfoque y la entrada (subir y crecer).
 */

/** Fuerza de los efectos del borde de la lente (0–1), animada por las líneas de tiempo. */
export interface LensFx {
  lensFx: number;
}

interface FocusTimelineOptions {
  lens: LensFx;
  /** Escala de la tarjeta enfocada: se lee al empezar y se escribe en cada paso. */
  scale: { get: () => number; set: (value: number) => void };
  /** Caída (0–1) de cada tarjeta del grupo. */
  drop: number[];
  /** Turno de cada tarjeta que cae o vuelve. */
  ranked: readonly { idx: number; rank: number }[];
  onComplete?: () => void;
}

function scaleTween(timeline: gsap.core.Timeline, scale: FocusTimelineOptions["scale"], to: number, duration: number) {
  const proxy = { v: scale.get() };
  timeline.to(
    proxy,
    {
      v: to,
      duration,
      ease: FOCUS.focusEase,
      onUpdate() {
        scale.set(proxy.v);
      },
    },
    0,
  );
}

export function openFocusTimeline({ lens, scale, drop, ranked }: FocusTimelineOptions): gsap.core.Timeline {
  const timeline = gsap.timeline();
  timeline.to(lens, { lensFx: 0, duration: FOCUS.lensFade, ease: "power3.out" }, 0);
  scaleTween(timeline, scale, FOCUS.centerScale, FOCUS.focusDuration);
  for (const { idx, rank } of ranked) {
    timeline.to(drop, { [idx]: 1, duration: FOCUS.cardDuration, ease: FOCUS.cardEase }, rank * FOCUS.stagger);
  }
  return timeline;
}

export function closeFocusTimeline({
  lens,
  scale,
  drop,
  ranked,
  onComplete,
}: FocusTimelineOptions): gsap.core.Timeline {
  const timeline = gsap.timeline({ onComplete });
  timeline.to(lens, { lensFx: 1, duration: FOCUS.lensFade * 0.8, ease: "power3.inOut" }, 0);
  scaleTween(timeline, scale, 1, FOCUS.focusDuration * 0.85);
  for (const { idx, rank } of ranked) {
    timeline.to(
      drop,
      { [idx]: 0, duration: FOCUS.cardDuration * 0.85, ease: FOCUS.cardEase },
      rank * FOCUS.stagger * 0.7,
    );
  }
  return timeline;
}

interface EntryTimelineOptions {
  /** Tarjetas visibles, que suben en orden aleatorio. */
  visible: readonly number[];
  /** Tarjetas que crecen; `rank` 0 es la del centro. */
  growing: readonly { idx: number; rank: number }[];
  /** Subida (0–1) de cada tarjeta. */
  rise: number[];
  /** Crecimiento (0–1) de cada tarjeta. */
  grow: number[];
  lens: LensFx;
  /** Intensidad de las luces de arriba y abajo. */
  glow: { value: number };
  /** Todas las tarjetas ya subieron. */
  onRisen: () => void;
  /** Todas las tarjetas ya crecieron. */
  onDone: () => void;
}

export function entryTimeline({
  visible,
  growing,
  rise,
  grow,
  lens,
  glow,
  onRisen,
  onDone,
}: EntryTimelineOptions): gsap.core.Timeline {
  const timeline = gsap.timeline({ delay: ENTRY.delay });
  const spread = ENTRY.stagger * Math.max(visible.length - 1, 1);
  let risen = 0;
  for (const idx of visible) {
    const start = Math.random() * spread;
    risen = Math.max(risen, start + ENTRY.riseDuration);
    timeline.to(rise, { [idx]: 1, duration: ENTRY.riseDuration, ease: ENTRY.riseEase }, start);
  }
  timeline.call(onRisen, [], risen);

  const growStart = risen + ENTRY.growDelay;
  const maxRank = growing.reduce((max, { rank }) => Math.max(max, rank), 0);
  let done = growStart;
  timeline.to(lens, { lensFx: 1, duration: ENTRY.lensBloom, ease: ENTRY.lensBloomEase }, growStart);
  // las luces se encienden con la lente
  timeline.to(glow, { value: 1, duration: ENTRY.lensBloom, ease: ENTRY.lensBloomEase }, growStart);
  for (const { idx, rank } of growing) {
    // primero crecen las de los lados y al final la del centro
    const start = growStart + (maxRank - rank) * ENTRY.growStagger;
    done = Math.max(done, start + ENTRY.growDuration);
    timeline.to(grow, { [idx]: 1, duration: ENTRY.growDuration, ease: ENTRY.growEase }, start);
  }
  timeline.call(onDone, [], done);
  return timeline;
}
