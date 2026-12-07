"use client";

import { motion, useReducedMotion } from "motion/react";

import { AppleHelloEnglishEffect } from "@/components/ui/apple-hello-effect";
import { loopingStops } from "@/lib/apple-spectrum";

/** Ancho del trazado «hello» (viewBox 0 0 638 200): el degradado se repite cada ancho. */
const HELLO_WIDTH = 638;
/** Velocidad del original en su demo (más alto es más lento). */
const HELLO_SPEED = 1.1;
/** Segundos que tarda el color en recorrer el trazo de punta a punta. */
const COLOR_CYCLE = 9;
const GRADIENT_ID = "services-hello-spectrum";
const STOPS = loopingStops();

/**
 * Saludo de Services: «hello» escrito a mano (Apple Hello Effect) con los colores de Apple fluyendo por el trazo,
 * como el saludo de macOS. Con movimiento reducido aparece completo y con el color quieto.
 */
export function ServicesHello({ className = "-ml-1 h-16 w-auto sm:h-24" }: { className?: string }) {
  const still = useReducedMotion() ?? false;

  return (
    <>
      {/* el degradado vive aparte: el trazo lo usa por su id */}
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          <motion.linearGradient
            id={GRADIENT_ID}
            gradientUnits="userSpaceOnUse"
            spreadMethod="repeat"
            y1="0"
            y2="0"
            initial={{ x1: 0, x2: HELLO_WIDTH }}
            animate={still ? undefined : { x1: [0, -HELLO_WIDTH], x2: [HELLO_WIDTH, 0] }}
            transition={{ duration: COLOR_CYCLE, ease: "linear", repeat: Infinity }}
          >
            {STOPS.map((stop) => (
              <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
            ))}
          </motion.linearGradient>
        </defs>
      </svg>
      <AppleHelloEnglishEffect
        role="img"
        aria-label="hello"
        speed={still ? 0 : HELLO_SPEED}
        stroke={`url(#${GRADIENT_ID})`}
        className={className}
      />
    </>
  );
}
