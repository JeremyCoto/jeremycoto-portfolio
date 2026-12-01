"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";

import { cn } from "@/lib/utils";

/*
 * Expandable Tabs, de starc007 (21st.dev, be-ui-expandable-tabs). Mismos resortes que el original.
 * Cambios: cada panel se monta una sola vez y solo mientras está abierto (el original los duplica
 * para medirlos), la cápsula toma el tamaño del panel activo y un elemento puede ser un enlace.
 */

interface BaseItem {
  id: string;
  label: string;
  icon: ReactNode;
}

interface LinkItem extends BaseItem {
  href: string;
  isCurrent?: boolean;
}

interface PanelItem extends BaseItem {
  content: ReactNode;
}

export type ExpandableTabsItem = LinkItem | PanelItem;

interface ExpandableTabsProps {
  items: readonly ExpandableTabsItem[];
  value: string | null;
  onValueChange: (id: string | null) => void;
  className?: string;
}

interface Size {
  width: number;
  height: number;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const SHELL_SPRING = { type: "spring", duration: 0.58, bounce: 0.06 } as const;
const TAB_CHANGE_SPRING = { type: "spring", duration: 0.46, bounce: 0.04 } as const;
const CONTENT_SPRING = { type: "spring", duration: 0.46, bounce: 0.08 } as const;
const LABEL_OPEN = { type: "spring", duration: 0.38, bounce: 0.03 } as const;
const LABEL_CLOSE = { duration: 0.16, ease: EASE_OUT } as const;
const CONTENT_EXIT = { duration: 0.08, ease: EASE_OUT } as const;
const INSTANT = { duration: 0 } as const;

/** Medidas del original, en px. */
const TAB_WIDTH = 32;
const TAB_HEIGHT = 36;
const BAR_PADDING = 8;
const BAR_HEIGHT = TAB_HEIGHT + BAR_PADDING * 2;
const BAR_GAP = 4;
const BORDER = 2;
const ICON_SIZE = 16;
const TAB_PADDING = (TAB_WIDTH - ICON_SIZE) / 2;
const ACTIVE_LEFT_PADDING = 10;
const ACTIVE_RIGHT_PADDING = 16;
const LABEL_GAP = 7;
const PANEL_PADDING = 8;
const PANEL_GAP = 4;

const CONTENT_VARIANTS: Variants = {
  enter: { y: -8, scale: 0.98, opacity: 0, filter: "blur(4px)" },
  center: { y: 0, scale: 1, opacity: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } },
  exit: { y: -6, scale: 0.98, opacity: 0, filter: "blur(4px)", transition: CONTENT_EXIT },
};

const REDUCED_CONTENT_VARIANTS: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0, transition: CONTENT_EXIT },
};

/** Mide un elemento (sin transformaciones) y avisa cuando cambia de tamaño. */
function Measured({
  id,
  onMeasure,
  className,
  children,
}: {
  id: string;
  onMeasure: (id: string, size: Size) => void;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    function measure() {
      if (element) onMeasure(id, { width: element.offsetWidth, height: element.offsetHeight });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [id, onMeasure]);

  return (
    <div ref={ref} className={cn("w-max", className)}>
      {children}
    </div>
  );
}

function useSizes() {
  const [sizes, setSizes] = useState<Readonly<Record<string, Size>>>({});
  const onMeasure = useCallback((id: string, size: Size) => {
    setSizes((current) => {
      const previous = current[id];
      if (previous?.width === size.width && previous.height === size.height) return current;
      return { ...current, [id]: size };
    });
  }, []);
  return [sizes, onMeasure] as const;
}

export function ExpandableTabs({ items, value, onValueChange, className }: ExpandableTabsProps) {
  const reduceMotion = useReducedMotion();
  const baseId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());
  const [panelSizes, measurePanel] = useSizes();
  const [labelSizes, measureLabel] = useSizes();

  const active = items.find((item): item is PanelItem => item.id === value && "content" in item) ?? null;
  const activeId = active?.id ?? null;

  useEffect(() => {
    if (!activeId) return;

    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) onValueChange(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      // El panel se desmonta: el foco vuelve al botón que lo abrió.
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

  const labelWidth = (id: string) => labelSizes[id]?.width ?? 0;
  const activeTabWidth = (id: string) =>
    ACTIVE_LEFT_PADDING + ICON_SIZE + LABEL_GAP + labelWidth(id) + ACTIVE_RIGHT_PADDING;

  const closedWidth = items.length * TAB_WIDTH + (items.length - 1) * BAR_GAP + BAR_PADDING * 2 + BORDER;
  const closedHeight = BAR_HEIGHT + BORDER;
  const panelSize = activeId ? panelSizes[activeId] : undefined;
  const openBarWidth = activeId ? closedWidth - TAB_WIDTH + activeTabWidth(activeId) : closedWidth;
  const width = panelSize ? Math.max(panelSize.width + PANEL_PADDING * 2 + BORDER, openBarWidth) : openBarWidth;
  const height = panelSize ? panelSize.height + PANEL_PADDING + PANEL_GAP + closedHeight : closedHeight;

  return (
    <>
      <motion.nav
        ref={rootRef}
        aria-label="Quick access"
        initial={false}
        animate={{ width, height }}
        transition={reduceMotion ? INSTANT : SHELL_SPRING}
        style={{ width: closedWidth, height: closedHeight }}
        className={cn("relative overflow-hidden rounded-[26px] border border-border", className)}
      >
        {/* La barra va antes en el DOM: desde ella el tabulador llega al panel. */}
        <ul
          role="list"
          className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between"
          style={{ height: BAR_HEIGHT, padding: BAR_PADDING, gap: BAR_GAP }}
        >
          {items.map((item) => {
            const isActive = item.id === activeId;
            const isHighlighted = isActive || ("href" in item && item.isCurrent);
            const tabClassName = cn(
              "relative flex size-full items-center overflow-hidden rounded-[18px] text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset",
              isHighlighted ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              isActive && "bg-foreground/10",
            );
            const tabStyle = { paddingLeft: isActive ? ACTIVE_LEFT_PADDING : TAB_PADDING };
            const icon = (
              <span className="grid shrink-0 place-items-center" style={{ width: ICON_SIZE, height: ICON_SIZE }}>
                {item.icon}
              </span>
            );

            return (
              <motion.li
                key={item.id}
                initial={false}
                layout={reduceMotion ? false : "position"}
                animate={{ width: isActive ? activeTabWidth(item.id) : TAB_WIDTH }}
                transition={reduceMotion ? INSTANT : TAB_CHANGE_SPRING}
                className="shrink-0"
                style={{ width: TAB_WIDTH, height: TAB_HEIGHT }}
              >
                {"href" in item ? (
                  <Link
                    href={item.href}
                    aria-label={item.label}
                    title={item.label}
                    aria-current={item.isCurrent ? "page" : undefined}
                    onClick={() => onValueChange(null)}
                    className={tabClassName}
                    style={tabStyle}
                  >
                    {icon}
                  </Link>
                ) : (
                  <button
                    ref={(node) => {
                      if (node) triggerRefs.current.set(item.id, node);
                      else triggerRefs.current.delete(item.id);
                    }}
                    type="button"
                    aria-label={item.label}
                    title={isActive ? undefined : item.label}
                    aria-expanded={isActive}
                    aria-controls={isActive ? `${baseId}-${item.id}` : undefined}
                    onClick={() => onValueChange(isActive ? null : item.id)}
                    className={tabClassName}
                    style={tabStyle}
                  >
                    {icon}
                    <motion.span
                      aria-hidden="true"
                      initial={false}
                      animate={{
                        width: isActive ? labelWidth(item.id) : 0,
                        opacity: isActive ? 1 : 0,
                        marginLeft: isActive ? LABEL_GAP : 0,
                        filter: isActive || reduceMotion ? "blur(0px)" : "blur(3px)",
                      }}
                      transition={reduceMotion ? INSTANT : isActive ? LABEL_OPEN : LABEL_CLOSE}
                      className="inline-block overflow-hidden text-left whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  </button>
                )}
              </motion.li>
            );
          })}
        </ul>

        <div
          ref={panelRef}
          className="absolute inset-x-0 top-0 z-10 flex [scrollbar-width:none] justify-center overflow-x-hidden overflow-y-auto overscroll-contain"
          style={{ bottom: BAR_HEIGHT + PANEL_GAP, paddingTop: active ? PANEL_PADDING : 0 }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {active ? (
              <motion.div
                key={active.id}
                id={`${baseId}-${active.id}`}
                role="region"
                aria-label={active.label}
                variants={reduceMotion ? REDUCED_CONTENT_VARIANTS : CONTENT_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={reduceMotion ? { duration: 0.15, ease: EASE_OUT } : CONTENT_SPRING}
                className="h-max w-max shrink-0 origin-top"
              >
                <Measured id={active.id} onMeasure={measurePanel}>
                  {active.content}
                </Measured>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </motion.nav>

      {/* Copia invisible de las etiquetas para conocer su ancho antes de abrirlas. */}
      <div aria-hidden="true" className="pointer-events-none invisible fixed top-0 left-0 -z-10 flex">
        {items.map((item) => (
          <Measured
            key={item.id}
            id={item.id}
            onMeasure={measureLabel}
            className="text-sm font-medium whitespace-nowrap"
          >
            {item.label}
          </Measured>
        ))}
      </div>
    </>
  );
}
