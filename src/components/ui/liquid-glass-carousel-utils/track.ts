/*
 * Geometría de la fila infinita de Liquid Glass Carousel, en funciones puras.
 * Cada tarjeta ocupa `aspect × alto + hueco`; la fila se repite cada `total` px.
 */

import { LIQUID_PANEL_RATIO, WARP, WARP_CARD_ASPECT } from "@/components/ui/liquid-glass-carousel-utils/config";

/** Alto mínimo de tarjeta del original, en px. */
const MIN_CARD_HEIGHT = 120;
/** En pantallas estrechas, la tarjeta central ocupa como mucho este ancho de la fila. */
const NARROW_ROW_SHARE = 0.62;

export interface Track {
  /** Inicio de cada hueco dentro de una vuelta. */
  offsets: readonly number[];
  /** Ancho de cada hueco (tarjeta + separación). */
  widths: readonly number[];
  /** Largo de una vuelta completa. */
  total: number;
  gap: number;
}

/** Elemento `index` de la lista; falla en lugar de devolver `undefined`. */
export function at<T>(list: readonly T[], index: number): T {
  const item = list[index];
  if (item === undefined) throw new Error("Index out of range.");
  return item;
}

export function buildTrack(aspects: readonly number[], panelHeight: number, gap: number): Track {
  const widths = aspects.map((aspect) => aspect * panelHeight + gap);
  const offsets: number[] = [];
  let total = 0;
  for (const width of widths) {
    offsets.push(total);
    total += width;
  }
  return { offsets, widths, total, gap };
}

/** Centro de la tarjeta `index` dentro de la primera vuelta. */
export function slotCenter(track: Track, index: number): number {
  return at(track.offsets, index) + at(track.widths, index) / 2 - track.gap / 2;
}

/** Desplazamiento que deja centrada la tarjeta `index`; admite índices fuera de la primera vuelta. */
export function centerForIndex(track: Track, index: number): number {
  const count = track.widths.length;
  const loop = Math.floor(index / count);
  return slotCenter(track, ((index % count) + count) % count) + loop * track.total;
}

/** Tarjeta más cercana a `value` y la vuelta en la que está, como un índice continuo. */
function closest(track: Track, value: number): { index: number; loop: number } {
  let best = { index: 0, loop: 0 };
  if (!track.total) return best;
  let bestDist = Infinity;
  for (let i = 0; i < track.widths.length; i++) {
    const center = slotCenter(track, i);
    const loop = Math.round((value - center) / track.total);
    const dist = Math.abs(center + loop * track.total - value);
    if (dist < bestDist) {
      bestDist = dist;
      best = { index: i, loop };
    }
  }
  return best;
}

/** Índice continuo (con vueltas) de la tarjeta más cercana a `value`. */
export function nearestIndex(track: Track, value: number): number {
  const { index, loop } = closest(track, value);
  return index + loop * track.widths.length;
}

/** Tarjeta (0…n-1) más cercana a `value`. */
export function centerIndex(track: Track, value: number): number {
  return closest(track, value).index;
}

/** Distancia de la tarjeta `index` a `center` en una fila de `count`, por el camino más corto (con signo). */
export function wrappedDelta(index: number, center: number, count: number): number {
  let delta = index - center;
  if (delta > count / 2) delta -= count;
  if (delta < -count / 2) delta += count;
  return delta;
}

/**
 * Posición x de la tarjeta a `delta` puestos de `center` durante la entrada, cuando cada tarjeta crece a su ritmo:
 * se suman los medios anchos actuales de cada par vecino más la separación.
 */
export function entryOffset(
  delta: number,
  center: number,
  count: number,
  widthOf: (index: number) => number,
  gap: number,
): number {
  const wrap = (value: number) => ((value % count) + count) % count;
  const direction = Math.sign(delta);
  let offset = 0;
  for (let k = 0; k < Math.abs(delta); k++) {
    const from = wrap(center + direction * k);
    const to = wrap(center + direction * (k + 1));
    offset += direction * ((widthOf(from) + widthOf(to)) / 2 + gap);
  }
  return offset;
}

/**
 * Turno de cada tarjeta al caer o volver en el enfoque: las que están a la misma distancia (±1 px) comparten turno.
 * `list` llega ordenada; `growing` indica si las distancias crecen (enfocar) o decrecen (cerrar).
 */
export function rankByGaps(
  list: readonly { idx: number; dist: number }[],
  growing: boolean,
): { idx: number; rank: number }[] {
  let rank = 0;
  let prevDist = -1;
  return list.map((item) => {
    if (prevDist >= 0 && (growing ? item.dist - prevDist : prevDist - item.dist) > 1) rank += 1;
    prevDist = item.dist;
    return { idx: item.idx, rank };
  });
}

/** Unidad del escenario de Warp Carousel (720 × 440) que cabe en el contenedor, en px. */
export function stageUnit(width: number, height: number): number {
  return Math.min(width / WARP.stageW, height / WARP.stageH);
}

/** Alto de tarjeta: el de Warp Carousel; en pantallas estrechas, nunca menor que el del original. */
export function cardHeight(width: number, height: number): number {
  const warp = WARP.cardH * stageUnit(width, height);
  const liquid = Math.min(height * LIQUID_PANEL_RATIO, (width * NARROW_ROW_SHARE) / WARP_CARD_ASPECT);
  return Math.max(MIN_CARD_HEIGHT, Math.round(Math.max(warp, liquid)));
}

/**
 * Cuánto avanza la fila con un gesto de rueda o touchpad, según su eje dominante.
 * En horizontal va al revés que el gesto: deslizar a la izquierda mueve las tarjetas a la derecha.
 * En vertical, como en el original: hacia abajo avanza.
 */
export function wheelShift(deltaX: number, deltaY: number): number {
  return Math.abs(deltaX) > Math.abs(deltaY) ? -deltaX : deltaY;
}
