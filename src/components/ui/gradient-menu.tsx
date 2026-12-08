"use client";

import Link from "next/link";
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/*
 * Gradient Menu, de minhxthanh (21st.dev): botones redondos que, al pasar el ratón, se alargan, encogen el icono
 * y muestran su nombre, con un brillo de dos colores debajo.
 * Adaptado al portafolio: el fondo sigue siendo el del tema (negro en oscuro) y solo el borde y el brillo toman
 * los colores; los iconos son los del portafolio (sin react-icons) y un botón puede abrir un panel encima.
 */

interface BaseItem {
  id: string;
  label: string;
  icon: ReactNode;
  /** Los dos colores del borde y del brillo (de → a, a 45°). */
  glow: readonly [from: string, to: string];
}

interface LinkItem extends BaseItem {
  href: string;
  isCurrent?: boolean;
}

interface PanelItem extends BaseItem {
  content: ReactNode;
}

export type GradientMenuItem = LinkItem | PanelItem;

interface GradientMenuProps {
  items: readonly GradientMenuItem[];
  /** Panel abierto (id) o null. */
  value: string | null;
  onValueChange: (id: string | null) => void;
  className?: string;
}

const PANEL_SPRING = { type: "spring", duration: 0.46, bounce: 0.08 } as const;
const PANEL_EXIT = { duration: 0.12, ease: [0.16, 1, 0.3, 1] } as const;

function ItemFace({ item, expanded }: { item: GradientMenuItem; expanded: boolean }) {
  return (
    <>
      <span aria-hidden="true" className="gm-glow" />
      <span aria-hidden="true" className="gm-surface" />
      <span aria-hidden="true" className="gm-ring" />
      <span aria-hidden="true" className="gm-icon">
        {item.icon}
      </span>
      <span aria-hidden="true" className="gm-title" data-on={expanded}>
        {item.label}
      </span>
    </>
  );
}

export function GradientMenu({ items, value, onValueChange, className }: GradientMenuProps) {
  const reduceMotion = useReducedMotion();
  const baseId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());
  const active = items.find((item): item is PanelItem => item.id === value && "content" in item) ?? null;
  const activeId = active?.id ?? null;

  useEffect(() => {
    if (!activeId) return;
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) onValueChange(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      // el panel se cierra: el foco vuelve al botón que lo abrió
      if (activeId && panelRef.current?.contains(document.activeElement)) triggerRefs.current.get(activeId)?.focus();
      onValueChange(null);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [activeId, onValueChange]);

  return (
    <nav ref={rootRef} aria-label="Quick access" className={cn("relative flex flex-col items-center", className)}>
      <AnimatePresence initial={false}>
        {active ? (
          <motion.div
            key={active.id}
            ref={panelRef}
            id={`${baseId}-${active.id}`}
            role="region"
            aria-label={active.label}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98, transition: PANEL_EXIT }}
            transition={reduceMotion ? { duration: 0.15 } : PANEL_SPRING}
            className="absolute bottom-full mb-3 max-h-[calc(100svh-7rem)] origin-bottom [scrollbar-width:none] overflow-y-auto overscroll-contain rounded-[26px] bg-card/95 p-2 shadow-lg ring-1 shadow-foreground/5 ring-border backdrop-blur-xl"
          >
            {active.content}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <ul role="list" className="flex items-center gap-2.5 sm:gap-3">
        {items.map((item) => {
          const isOpen = item.id === activeId;
          const isCurrent = "href" in item && item.isCurrent;
          const style = { "--gm-from": item.glow[0], "--gm-to": item.glow[1] } as CSSProperties;
          return (
            <li key={item.id} className="gm-item" data-open={isOpen} data-current={isCurrent} style={style}>
              {"href" in item ? (
                <Link
                  href={item.href}
                  aria-label={item.label}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => onValueChange(null)}
                  className="gm-button"
                >
                  <ItemFace item={item} expanded={false} />
                </Link>
              ) : (
                <button
                  ref={(node) => {
                    if (node) triggerRefs.current.set(item.id, node);
                    else triggerRefs.current.delete(item.id);
                  }}
                  type="button"
                  aria-label={item.label}
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? `${baseId}-${item.id}` : undefined}
                  onClick={() => onValueChange(isOpen ? null : item.id)}
                  className="gm-button"
                >
                  <ItemFace item={item} expanded={isOpen} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
