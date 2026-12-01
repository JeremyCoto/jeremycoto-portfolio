/** Geometría y reposo de la rueda de proyectos (components/ui/works-wheel.tsx). */

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

/** Giro mínimo para pasar de tarjeta: basta un paso de rueda, que en Retina mide la mitad. */
const MIN_TURN = 0.01;

/**
 * Posición en la que descansa la rueda al terminar un gesto que empezó en `from`.
 * Siempre es un entero (0 = anillo, 1 = primera tarjeta), para no quedar entre dos.
 */
export function restPosition(value: number, from: number): number {
  const delta = value - from;
  if (Math.abs(delta) < MIN_TURN) return Math.round(from);
  return delta > 0
    ? Math.max(Math.floor(from) + 1, Math.round(value))
    : Math.min(Math.ceil(from) - 1, Math.round(value));
}

/** Por debajo de este ancho la tarjeta ocupa casi todo el escenario. */
export const COMPACT_WIDTH = 640;

/** 16:9 (1,45 en el original): así las grabaciones de pantalla no se recortan. */
const CARD_RATIO = 16 / 9;
const CARD_HEIGHT = 0.38;
/** Mismo alto máximo que el original (0,34), con la nueva proporción. */
const CARD_MAX_WIDTH = 0.42;
const COMPACT_CARD_MAX_WIDTH = 0.74;
const RING_RADIUS = 1.14;
const RING_SCALE = 0.46;
const COMPACT_RING_SCALE = 0.34;
const RING_FILL = 0.82;
const MIN_RING_SCALE = 0.16;
/** Aire entre el anillo y los bordes del escenario. */
const RING_MARGIN = 14;
const DRUM_RADIUS = 2.22;
const BOW_RADIUS = 1.82;
const LENS = 2.7;
const TITLE_SIZE = 0.124;
const MIN_TITLE_SIZE = 18;

/** Medidas de la rueda en px: todo sale del tamaño de la tarjeta, como en el componente original. */
export function wheelMetrics(width: number, height: number, count: number) {
  const isCompact = width < COMPACT_WIDTH;
  const cardW = Math.min(
    height * CARD_HEIGHT * CARD_RATIO,
    width * (isCompact ? COMPACT_CARD_MAX_WIDTH : CARD_MAX_WIDTH),
  );
  const cardH = cardW / CARD_RATIO;
  const maxScale = isCompact ? COMPACT_RING_SCALE : RING_SCALE;
  const ringR = Math.max(
    0,
    Math.min(
      cardH * RING_RADIUS,
      height / 2 - (cardH * maxScale) / 2 - RING_MARGIN,
      width / 2 - (cardW * maxScale) / 2 - RING_MARGIN,
    ),
  );
  const spacing = (2 * Math.PI * ringR) / Math.max(count, 1);

  return {
    cardW,
    cardH,
    ringR,
    ringScale: clamp((spacing * RING_FILL) / (cardW || 1), MIN_RING_SCALE, maxScale),
    drumR: cardH * DRUM_RADIUS,
    bow: cardH * BOW_RADIUS,
    depth: cardH * LENS,
    title: Math.max(MIN_TITLE_SIZE, cardH * TITLE_SIZE),
  };
}
