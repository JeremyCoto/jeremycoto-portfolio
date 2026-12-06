"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import { motion, useReducedMotion, type Transition } from "motion/react";

import { isNavActive } from "@/components/header/current-page";
import { NAV_ITEMS } from "@/content/site";
import { cn } from "@/lib/utils";

/*
 * Navegación del móvil con la idea de Floating Action Button (21st.dev/@serafimcloud/components/floating-action-button):
 * un botón redondo con «+» que gira 45° y se vuelve ×, y el menú que pasa de desenfocado, inclinado y algo más pequeño
 * a nítido, con los tiempos del original (0,5 s el botón, 0,4 s el menú).
 * En lugar de iconos, las palabras About, Services, Stack y Gear dentro de la misma cápsula que la navegación de
 * escritorio, con la línea de acento bajo la página actual. El botón no se desplaza: en el encabezado del móvil no
 * hay sitio para que viaje sin tapar el avatar.
 */

const BUTTON_TURN: Transition = { duration: 0.5 };
const CAPSULE_REVEAL: Transition = { duration: 0.4 };
const WORD_REVEAL: Transition = { duration: 0.3 };
/** Retraso entre palabras: la más cercana al botón aparece primero. */
const WORD_STAGGER = 0.05;
/** Inclinación de la cápsula cerrada (45° en el original, con iconos; menos con una cápsula de palabras). */
const CAPSULE_TILT = 6;
/** Desplazamiento de la cápsula cerrada hacia el botón, en px. */
const CAPSULE_SHIFT = 16;

export function MobileNavigation({ className }: { className?: string }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion() ?? false;
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pathnameWhenOpen, setPathnameWhenOpen] = useState(pathname);

  // Cerrar al cambiar de ruta (patrón de estado derivado de React).
  if (pathnameWhenOpen !== pathname) {
    setPathnameWhenOpen(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    // el avatar de la izquierda se desvanece mientras el menú está abierto (ver tailwind.css)
    document.documentElement.dataset.mobileNav = "open";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      delete document.documentElement.dataset.mobileNav;
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const instant = { duration: 0 };
  const count = NAV_ITEMS.length;

  return (
    <div ref={rootRef} className={cn("relative flex items-center", className)}>
      <motion.nav
        id={menuId}
        aria-label="Mobile"
        inert={!open}
        initial={false}
        animate={
          open
            ? { opacity: 1, x: 0, scale: 1, rotate: 0, filter: "blur(0px)" }
            : { opacity: 0, x: CAPSULE_SHIFT, scale: 0.9, rotate: CAPSULE_TILT, filter: "blur(2px)" }
        }
        transition={reduceMotion ? instant : CAPSULE_REVEAL}
        style={{ transformOrigin: "right center" }}
        className={cn(
          "absolute top-1/2 right-full mr-1.5 -translate-y-1/2 min-[380px]:mr-2",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        {/* la misma cápsula que la navegación de escritorio */}
        <ul className="flex rounded-full bg-card/90 px-1 text-xs font-medium text-foreground shadow-lg ring-1 shadow-foreground/5 ring-border backdrop-blur-sm min-[400px]:text-[13px] dark:bg-muted/90">
          {NAV_ITEMS.map((item, index) => {
            // la palabra más cercana al botón aparece primero
            const distance = count - 1 - index;
            const isActive = isNavActive(pathname, item.href);
            return (
              <motion.li
                key={item.href}
                initial={false}
                animate={open ? { opacity: 1, filter: "blur(0px)" } : { opacity: 0, filter: "blur(2px)" }}
                transition={reduceMotion ? instant : { ...WORD_REVEAL, delay: open ? distance * WORD_STAGGER : 0 }}
              >
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "relative block px-1 py-2 whitespace-nowrap transition min-[340px]:px-2 min-[400px]:px-2.5",
                    isActive ? "text-accent" : "hover:text-accent",
                  )}
                >
                  {item.label}
                  {isActive ? (
                    <span className="absolute inset-x-1 -bottom-px h-px bg-linear-to-r from-accent/0 via-accent/50 to-accent/0" />
                  ) : null}
                </Link>
              </motion.li>
            );
          })}
        </ul>
      </motion.nav>

      <motion.button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? "Close navigation" : "Open navigation"}
        onClick={() => setOpen((value) => !value)}
        animate={{ rotate: open ? 45 : 0 }}
        transition={reduceMotion ? instant : BUTTON_TURN}
        className="pointer-events-auto flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-1 shadow-foreground/10 ring-foreground/10 transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent min-[380px]:size-10"
      >
        <PlusIcon aria-hidden="true" strokeWidth={2.5} className="size-5" />
      </motion.button>
    </div>
  );
}
