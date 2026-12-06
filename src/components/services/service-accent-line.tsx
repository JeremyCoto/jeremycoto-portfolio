"use client";

import { motion, useReducedMotion } from "motion/react";
import type { CSSProperties } from "react";

/** Segundos que tarda la línea en cruzar la fila. */
const DRAW_DURATION = 1.1;

/**
 * Separador entre servicios: la línea gris de siempre y, encima, una línea con los colores del servicio
 * que se dibuja de izquierda a derecha al entrar en pantalla y se desvanece hacia la derecha.
 */
export function ServiceAccentLine({ from, to }: { from: string; to: string }) {
  const still = useReducedMotion() ?? false;
  const style = { "--service-from": from, "--service-to": to } as CSSProperties;

  return (
    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-border">
      <motion.div
        className="h-px origin-left bg-linear-to-r from-(--service-from) via-(--service-to) to-transparent"
        style={style}
        initial={{ scaleX: still ? 1 : 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 1 }}
        transition={{ duration: still ? 0 : DRAW_DURATION, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
