"use client";

import { WrenchScrewdriverIcon } from "@heroicons/react/24/outline";

import { PanelRow } from "@/components/floating-nav/panel-row";
import { CalendarWave, toDateKey } from "@/components/ui/calendar-wave";
import { NOW } from "@/content/now";
import { SERVICES_PATH } from "@/content/services";
import { useClock } from "@/hooks/use-clock";
import { useMediaQuery } from "@/hooks/use-media-query";
import { formatTimeDifference, getUtcOffset } from "@/lib/local-time";

/** Celdas del calendario: las del original algo más compactas; más aún en teléfonos estrechos. */
const CELL = 38;
const CELL_NARROW = 32;
const NARROW_QUERY = "(max-width: 379px)";

const TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  timeZone: NOW.timeZone,
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});
const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  timeZone: NOW.timeZone,
  weekday: "long",
  month: "long",
  day: "numeric",
});
const DAY_PARTS = new Intl.DateTimeFormat("en-US", {
  timeZone: NOW.timeZone,
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

/** Fecha de hoy en Costa Rica, "YYYY-MM-DD": el calendario marca el día de Jeremy, no el del visitante. */
function costaRicaToday(now: number): string {
  const parts = DAY_PARTS.formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
  return toDateKey(read("year"), read("month") - 1, read("day"));
}

/** Último botón de la barra: la hora de Costa Rica en vivo y un calendario que sigue el día real. */
export function NowPanel({ onNavigate }: { onNavigate: () => void }) {
  const clock = useClock();
  const isNarrow = useMediaQuery(NARROW_QUERY);
  // el panel solo se abre en el navegador, donde el reloj siempre tiene hora
  if (clock === null) return null;
  const now = clock;
  const difference = getUtcOffset(new Date(now), NOW.timeZone) - getUtcOffset(new Date(now));
  const parts = TIME_FORMAT.formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
  const today = costaRicaToday(now);

  return (
    <div className="flex w-min flex-col gap-4 pt-1">
      <div className="px-3">
        <p className="flex justify-between gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#bf5af2]" />
            {NOW.location}
          </span>
          <span>{formatTimeDifference(difference)}</span>
        </p>
        <time
          dateTime={new Date(now).toISOString()}
          className="mt-1 flex items-baseline gap-1.5 text-foreground tabular-nums"
        >
          <span className="text-4xl font-semibold tracking-tight">
            {read("hour")}:{read("minute")}
          </span>
          <span className="text-sm text-muted-foreground">
            :{read("second")} {read("dayPeriod")}
          </span>
        </time>
        <p className="text-sm text-muted-foreground">{DATE_FORMAT.format(now)}</p>
      </div>

      <div className="mx-1 rounded-2xl bg-foreground/[0.03] px-2 pt-4 pb-3 ring-1 ring-foreground/5 ring-inset">
        {/* al cambiar el día en Costa Rica, el calendario vuelve a empezar en el mes de hoy */}
        <CalendarWave key={today} today={today} cell={isNarrow ? CELL_NARROW : CELL} className="mx-auto" />
      </div>

      {/* el punto va detrás de cada dato: si la línea se corta, nunca empieza con un punto */}
      <dl className="mx-3 flex flex-wrap justify-center gap-x-1.5 gap-y-0.5 text-center text-xs">
        {NOW.facts.map((fact, index) => (
          <div key={fact.label} className="flex gap-1.5">
            <dt className="sr-only">{fact.label}</dt>
            <dd className="text-foreground/80">{fact.value}</dd>
            {index < NOW.facts.length - 1 ? (
              <span aria-hidden="true" className="text-muted-foreground">
                ·
              </span>
            ) : null}
          </div>
        ))}
      </dl>

      <PanelRow icon={WrenchScrewdriverIcon} href={SERVICES_PATH} onClick={onNavigate}>
        See what I build
      </PanelRow>
    </div>
  );
}
