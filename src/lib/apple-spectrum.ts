/**
 * Colores del sistema de Apple (azul, índigo, morado, rosa, naranja, amarillo, verde, cian),
 * los del saludo «hello» de macOS. Los comparten el «hello» de Services y el acento de cada servicio.
 */
export const APPLE_SPECTRUM = [
  "#0a84ff",
  "#5e5ce6",
  "#bf5af2",
  "#ff375f",
  "#ff9f0a",
  "#ffd60a",
  "#30d158",
  "#64d2ff",
] as const;

/** Color del espectro para la posición `index`; da la vuelta al llegar al final. */
export function spectrumColor(index: number): string {
  const count = APPLE_SPECTRUM.length;
  return APPLE_SPECTRUM[((index % count) + count) % count] ?? APPLE_SPECTRUM[0];
}

/** Paradas de un degradado que se repite sin costura: el último color vuelve al primero. */
export function loopingStops(colors: readonly string[] = APPLE_SPECTRUM): { offset: number; color: string }[] {
  const loop = [...colors, colors[0] ?? APPLE_SPECTRUM[0]];
  return loop.map((color, index) => ({ offset: index / (loop.length - 1), color }));
}
