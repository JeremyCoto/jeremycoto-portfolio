/*
 * Valores del carrusel de proyectos. LENS, FOCUS y ENTRY son los de Liquid Glass Carousel
 * (21st.dev/@harshjadhavconnect) sin cambios; WARP y GLOW, los de Warp Carousel (21st.dev/@louisstudios).
 */

export const PORTRAIT_ASPECT = 3 / 4;
/** Proporción de las tarjetas de Warp Carousel (256 × 320). */
export const WARP_CARD_ASPECT = 256 / 320;

export const LENS = {
  sizeX: 0.565,
  sizeY: 1,
  posX: 0.5,
  posY: 0.5,
  rotation: 65,
  spin: 0,
  zoom: 0,
  dispersion: 11,
  blur: 0,
  glow: 4.2,
  whiteGlow: 0.24,
  novaSize: 12,
  blueRing: 6,
  ringRadius: 0.49,
  ringWidth: 0.014,
  shimmer: true,
  shimmerFreq: 12,
  shimmerSpeed: 3.5,
  shimmerDepth: 0.12,
  rimStart: 0.578,
  rimTangential: 0.6,
  rimInward: 0,
  rimFreq1: 2,
  rimFreq2: 1,
  blueColor: "#009dff",
  rimLine: 1.4,
  rimLinePos: 0.488,
  rimLineWidth: 0.003,
  vignette: 0,
  vignetteSize: 0.3,
  samples: 16,
};

export const FOCUS = {
  cardDuration: 0.7,
  focusDuration: 0.9,
  cardEase: "power4.out",
  focusEase: "power3.out",
  stagger: 0.06,
  dropDist: 1.4,
  centerScale: 1.18,
  lensFade: 0.85,
};

export const ENTRY = {
  delay: 0.5,
  startH: 80,
  riseDuration: 1.0,
  stagger: 0.07,
  riseEase: "power3.out",
  fromBelow: 0.9,
  growDelay: 0.25,
  growDuration: 2.15,
  growEase: "expo.inOut",
  growStagger: 0.085,
  lensBloom: 1.4,
  lensBloomEase: "power2.inOut",
};

/** Escenario y tarjeta de Warp Carousel, en sus unidades. */
export const WARP = { stageW: 720, stageH: 440, cardH: 320, radius: 10 / 256 };
/** Alto de tarjeta del original (52 % del contenedor): la lente se escala con la tarjeta. */
export const LIQUID_PANEL_RATIO = 0.52;
/** Cuánto sigue la luz a la tarjeta y su ancho, en proporción a la tarjeta. */
export const GLOW_FOLLOW = 0.5;
export const GLOW_WIDTH = 0.58;
export const GLOW_REACH = 0.55;
/** Intensidad de la luz con la tarjeta justo al centro. */
export const GLOW_PEAK = 0.85;

export const LENS_FX_KEYS = [
  "uDispersion",
  "uBlueRing",
  "uRimLine",
  "uVignette",
  "uZoom",
  "uRimTangential",
  "uRimInward",
] as const;

export const REPEATS = 4;
export const CLICK_SLOP = 6;
export const TOUCH_CLICK_SLOP = 12;
export const FLICK_IDLE_MS = 90;

/** Arrastre, inercia, ajuste y encogimiento al desplazar (los del original). */
export const MOTION = {
  ease: 0.09,
  easeReduced: 0.28,
  snapEase: 0.05,
  snapEaseReduced: 0.22,
  wheel: 1.4,
  drag: 1.6,
  touchDrag: 1,
  touchEase: 0.22,
  friction: 0.865,
  snapIdleMs: 120,
  shrinkMax: 60,
  shrinkAttack: 0.25,
  shrinkDecay: 0.06,
};

/** Avance automático: cada tarjeta se queda quieta este tiempo al llegar al centro antes de pasar a la siguiente. */
export const AUTOPLAY = {
  holdMs: 2500,
  /**
   * Distancia (px) a la que la tarjeta ya se ve detenida: el ajuste suave recorre el último tramo muy despacio,
   * y esperar a que llegue a 0 alargaría la pausa sin que se note.
   */
  settleDistance: 4,
};
