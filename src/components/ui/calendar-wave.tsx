"use client";

import { useCallback, useMemo, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

/*
 * Calendar Wave, de ruixen (calendar-wave): los días suben hacia el cursor como la superficie del agua
 * y el día elegido queda arriba con un rebote. Mismos resortes, ola y sonido que el original.
 * Cambios: el tamaño de la celda es configurable (cabe en teléfonos estrechos), «hoy» puede venir de fuera
 * (la hora de Costa Rica) y usa la tipografía del portafolio.
 */

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const DOW = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const GAP = 2;
const MAX_LIFT = 8;
/** Radio de la ola en celdas (110 px con la celda original de 40 px). */
const RADIUS_IN_CELLS = 2.75;

/* ── fechas ── */
function daysInMonth(y: number, m: number) {
  return new Date(y, m + 1, 0).getDate();
}
function startOffset(y: number, m: number) {
  return (new Date(y, m, 1).getDay() + 6) % 7;
}
function pad(n: number) {
  return String(n).padStart(2, "0");
}
export function toDateKey(y: number, m: number, d: number): string {
  return `${y}-${pad(m + 1)}-${pad(d)}`;
}
function parseKey(k: string) {
  const [y, m, d] = k.split("-").map(Number);
  return { y, m: m - 1, d };
}

/* ── ola ── */
function waveLift(mx: number, my: number, col: number, row: number, cell: number): number {
  const step = cell + GAP;
  const radius = cell * RADIUS_IN_CELLS;
  const dist = Math.hypot(mx - (col * step + cell / 2), my - (row * step + cell / 2));
  if (dist >= radius) return 0;
  return (MAX_LIFT * (1 + Math.cos(Math.PI * (dist / radius)))) / 2;
}

/* ── sonido: un clic corto de ruido, creado solo al primer toque ── */
let audioContext: AudioContext | null = null;
let clickBuffer: AudioBuffer | null = null;
let lastTick = 0;
const TICK_GAP_MS = 60;

function initSound() {
  if (audioContext) return;
  audioContext = new AudioContext();
  const length = Math.ceil(audioContext.sampleRate * 0.003);
  clickBuffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const channel = clickBuffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    channel[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 4) * 0.12;
  }
}

function playTick() {
  const now = Date.now();
  if (now - lastTick < TICK_GAP_MS || !audioContext || !clickBuffer) return;
  lastTick = now;
  const source = audioContext.createBufferSource();
  source.buffer = clickBuffer;
  source.connect(audioContext.destination);
  source.start();
}

export interface CalendarWaveProps {
  /** Día elegido, "YYYY-MM-DD". */
  value?: string;
  /** Avisa con "YYYY-MM-DD" al elegir un día. */
  onChange?: (date: string) => void;
  /** Sonido al tocar. Por defecto, sí. */
  sound?: boolean;
  /** Hoy, "YYYY-MM-DD". Por defecto, la fecha del visitante. */
  today?: string;
  /** Lado de cada día en px. Por defecto 40, como el original. */
  cell?: number;
  className?: string;
}

const SPRING = { type: "spring", damping: 24, stiffness: 300 } as const;

export function CalendarWave({ value, onChange, sound = true, today, cell = 40, className }: CalendarWaveProps) {
  const todayKey = useMemo(() => {
    if (today) return today;
    const now = new Date();
    return toDateKey(now.getFullYear(), now.getMonth(), now.getDate());
  }, [today]);
  const start = parseKey(value ?? todayKey);

  const [month, setMonth] = useState(start.m);
  const [year, setYear] = useState(start.y);
  const [selected, setSelected] = useState<string | null>(value ?? null);
  const [mousePos, setMousePos] = useState({ x: -9999, y: -9999 });
  const [hovering, setHovering] = useState(false);
  const [dir, setDir] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);
  const step = cell + GAP;

  const tick = useCallback(() => {
    if (!sound) return;
    initSound();
    playTick();
  }, [sound]);

  const days = daysInMonth(year, month);
  const offset = startOffset(year, month);

  const cells = useMemo(() => {
    const result: { day: number | null; col: number; row: number }[] = [];
    for (let idx = 0; idx < offset + days; idx++) {
      result.push({ day: idx < offset ? null : idx - offset + 1, col: idx % 7, row: Math.floor(idx / 7) });
    }
    return result;
  }, [days, offset]);

  const handleMouseMove = useCallback((event: MouseEvent) => {
    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMousePos({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  }, []);

  function nav(delta: number) {
    tick();
    setDir(delta);
    const next = new Date(year, month + delta, 1);
    setMonth(next.getMonth());
    setYear(next.getFullYear());
  }

  function pick(day: number) {
    tick();
    const key = toDateKey(year, month, day);
    setSelected(key);
    onChange?.(key);
  }

  const selectedLabel = selected
    ? (() => {
        const { y, m, d } = parseKey(selected);
        return new Date(y, m, d).toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      })()
    : null;

  const arrowClass =
    "cursor-pointer px-2.5 py-1 text-base text-neutral-400 transition-colors hover:text-neutral-600 dark:text-neutral-600 dark:hover:text-neutral-400";

  return (
    <div className={cn("select-none", className)} style={{ width: 7 * step - GAP }}>
      <div className="mb-5 flex items-center justify-between">
        <motion.button
          type="button"
          aria-label="Previous month"
          onClick={() => nav(-1)}
          whileTap={{ scale: 0.85 }}
          className={arrowClass}
        >
          ‹
        </motion.button>

        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={`${year}-${month}`}
            aria-live="polite"
            initial={{ y: dir > 0 ? 8 : -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: dir > 0 ? -8 : 8, opacity: 0 }}
            transition={SPRING}
            className="text-[15px] font-semibold tracking-[-0.02em] text-neutral-900 dark:text-neutral-100"
          >
            {MONTHS[month]} {year}
          </motion.span>
        </AnimatePresence>

        <motion.button
          type="button"
          aria-label="Next month"
          onClick={() => nav(1)}
          whileTap={{ scale: 0.85 }}
          className={arrowClass}
        >
          ›
        </motion.button>
      </div>

      <div className="mb-1.5 grid" style={{ gridTemplateColumns: `repeat(7, ${cell}px)`, gap: GAP }}>
        {DOW.map((d) => (
          <div
            key={d}
            className="text-center text-[10px] font-medium tracking-[0.06em] text-neutral-300 uppercase dark:text-neutral-700"
          >
            {d}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${year}-${month}`}
          initial={{ opacity: 0, x: dir > 0 ? 16 : -16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: dir > 0 ? -16 : 16 }}
          transition={{ type: "spring", damping: 26, stiffness: 300 }}
        >
          <div
            ref={gridRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => {
              setHovering(false);
              setMousePos({ x: -9999, y: -9999 });
            }}
            className="grid"
            style={{ gridTemplateColumns: `repeat(7, ${cell}px)`, gap: GAP }}
          >
            {cells.map((entry, i) => {
              if (entry.day === null) return <div key={`empty-${i}`} style={{ width: cell, height: cell }} />;
              const day = entry.day;
              const key = toDateKey(year, month, day);
              const isSelected = key === selected;
              const isToday = key === todayKey;
              const lift = hovering ? waveLift(mousePos.x, mousePos.y, entry.col, entry.row, cell) : 0;
              const effectiveLift = isSelected ? MAX_LIFT : lift;
              const shadow =
                effectiveLift > 0.5
                  ? `0 ${Math.round(effectiveLift * 1.5)}px ${Math.round(effectiveLift * 3)}px rgba(0,0,0,${(0.03 + effectiveLift * 0.008).toFixed(3)})`
                  : "none";

              return (
                <motion.button
                  key={day}
                  type="button"
                  aria-label={new Date(year, month, day).toDateString()}
                  aria-pressed={isSelected}
                  aria-current={isToday ? "date" : undefined}
                  onClick={() => pick(day)}
                  animate={{ y: -effectiveLift, scale: 1 + effectiveLift * 0.005 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: "spring", damping: 20, stiffness: 300, mass: 0.4 }}
                  className={cn(
                    "relative flex cursor-pointer items-center justify-center rounded-[10px] text-[13px] leading-none tabular-nums transition-colors duration-150",
                    isSelected
                      ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950"
                      : isToday
                        ? "bg-transparent text-neutral-900 dark:text-neutral-100"
                        : lift > 3
                          ? "bg-neutral-50 text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                          : lift > 1
                            ? "bg-transparent text-neutral-600 dark:text-neutral-400"
                            : "bg-transparent text-neutral-400 dark:text-neutral-600",
                  )}
                  style={{
                    width: cell,
                    height: cell,
                    fontWeight: isSelected || isToday ? 600 : lift > 2 ? 500 : 400,
                    boxShadow: shadow,
                  }}
                >
                  {day}
                  {isToday && !isSelected ? (
                    <span className="absolute bottom-1 left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-neutral-400 dark:bg-neutral-600" />
                  ) : null}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {selectedLabel ? (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={SPRING}
            className="mt-4 text-center text-xs tracking-[-0.005em] text-neutral-500"
          >
            {selectedLabel}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default CalendarWave;
