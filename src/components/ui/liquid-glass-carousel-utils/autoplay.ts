import { AUTOPLAY } from "@/components/ui/liquid-glass-carousel-utils/config";

/** Estado de la fila en un fotograma, para decidir si toca avanzar. */
export interface AutoplayFrame {
  now: number;
  /** Último gesto del visitante (arrastre, rueda, flechas). */
  lastInput: number;
  /** Ratón encima, arrastre, tarjeta enfocada, entrada o movimiento reducido. */
  paused: boolean;
  /** Distancia que le falta a la fila para detenerse y su inercia. */
  distance: number;
  velocity: number;
}

export interface Autoplay {
  /** `true` cuando la tarjeta del centro ya cumplió su tiempo quieta y hay que pasar a la siguiente. */
  due: (frame: AutoplayFrame) => boolean;
  /** Vuelve a contar desde cero (al avanzar o al regresar a la pestaña). */
  restart: (now: number) => void;
}

/**
 * Avance automático: espera a que la fila se detenga y, tras `AUTOPLAY.holdMs` quieta y sin gestos del
 * visitante, indica que toca avanzar. Mientras está en pausa o en movimiento, el tiempo no corre.
 */
export function createAutoplay(start: number): Autoplay {
  let settledAt = start;
  return {
    due({ now, lastInput, paused, distance, velocity }) {
      if (paused || Math.abs(distance) > AUTOPLAY.settleDistance || velocity !== 0) {
        settledAt = now;
        return false;
      }
      if (now - settledAt < AUTOPLAY.holdMs || now - lastInput < AUTOPLAY.holdMs) return false;
      settledAt = now;
      return true;
    },
    restart(now) {
      settledAt = now;
    },
  };
}
