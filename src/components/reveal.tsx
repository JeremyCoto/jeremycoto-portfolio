"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { smooth } from "@/lib/transitions";

/** Mismo movimiento que la entrada de página (page-enter): sube 18 px y pasa de desenfocado a nítido. */
const HIDDEN = { opacity: 0, y: 18, filter: "blur(2px)" };
const SHOWN = { opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } };
/** Parte del bloque que debe verse para que aparezca. */
const VIEW_AMOUNT = 0.25;

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Segundos de espera, para escalonar bloques vecinos. */
  delay?: number;
}

/** Aparece una sola vez al entrar en pantalla. Con movimiento reducido se muestra tal cual. */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const still = useReducedMotion() ?? false;
  if (still) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={HIDDEN}
      whileInView={SHOWN}
      viewport={{ once: true, amount: VIEW_AMOUNT }}
      transition={{ ...smooth({ duration: 0.6 }), delay }}
    >
      {children}
    </motion.div>
  );
}
