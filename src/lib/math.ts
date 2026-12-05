/** Interpolación lineal: `amount` 0 devuelve `from` y 1 devuelve `to`. */
export function lerp(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}
