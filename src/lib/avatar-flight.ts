import { lerp } from "@/lib/works-wheel";

/** Posición y tamaño en la ventana (el avatar es cuadrado). */
export interface AvatarBox {
  left: number;
  top: number;
  width: number;
}

/** Si el avatar anterior había salido por arriba con el scroll, entra desde justo encima de la ventana. */
export function flightStart({ left, top, width }: AvatarBox): AvatarBox {
  return { left, top: Math.max(top, -width), width };
}

/**
 * Transformación (con origen arriba a la izquierda) que coloca el avatar entre `from` y `to`.
 * `parentScale` es la escala que ya aplica su contenedor: hay que descontarla del desplazamiento.
 */
export function flightTransform(from: AvatarBox, to: AvatarBox, progress: number, parentScale: number): string {
  const x = (lerp(from.left, to.left, progress) - to.left) / parentScale;
  const y = (lerp(from.top, to.top, progress) - to.top) / parentScale;
  const scale = lerp(from.width, to.width, progress) / to.width;
  return `translate(${x}px, ${y}px) scale(${scale})`;
}
