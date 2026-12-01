"use client";

import { useEffect, useState } from "react";
import { WrenchScrewdriverIcon } from "@heroicons/react/24/outline";

import { PANEL_WIDTH_CLASS, PanelRow } from "@/components/floating-nav/panel-row";
import { NOW } from "@/content/now";
import { SERVICES_PATH } from "@/content/services";
import { formatTimeDifference, getDayProgress, getUtcOffset } from "@/lib/local-time";
import { cn } from "@/lib/utils";

const SECOND_MS = 1000;
const DAY_LABELS = ["12 AM", "6 AM", "12 PM", "6 PM", "12 AM"];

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

/** Hora actual, al compás de los segundos. El panel solo existe en el navegador: no hay desajuste de hidratación. */
function useNow(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer: number;
    function schedule() {
      timer = window.setTimeout(
        () => {
          setNow(new Date());
          schedule();
        },
        SECOND_MS - (Date.now() % SECOND_MS),
      );
    }
    schedule();
    return () => window.clearTimeout(timer);
  }, []);

  return now;
}

/** El día completo en Costa Rica, de medianoche a medianoche, con la hora actual marcada. */
function DayTrack({ progress }: { progress: number }) {
  return (
    <div aria-hidden="true" className="px-3">
      <div className="relative h-3 rounded-full bg-linear-to-r from-indigo-950 via-sky-400 to-indigo-950 ring-1 ring-foreground/10 ring-inset">
        {/* El marcador queda siempre dentro de la barra, también a medianoche. */}
        <div className="absolute inset-y-0 right-2.5 left-2.5">
          <span
            className="absolute top-1/2 size-5 -translate-1/2 rounded-full border-4 border-white bg-accent shadow-md"
            style={{ left: `${progress * 100}%` }}
          />
        </div>
      </div>
      <div className="mt-1.5 flex justify-between text-[0.6875rem] leading-4 text-muted-foreground tabular-nums">
        {DAY_LABELS.map((label, index) => (
          <span key={`${label}-${index}`}>{label}</span>
        ))}
      </div>
    </div>
  );
}

/** Tarjeta "Now": hora en vivo, diferencia con el visitante y datos para trabajar en remoto. */
export function NowPanel({ onNavigate }: { onNavigate: () => void }) {
  const now = useNow();
  const difference = getUtcOffset(now, NOW.timeZone) - getUtcOffset(now);
  const parts = TIME_FORMAT.formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;

  return (
    <div className={cn(PANEL_WIDTH_CLASS, "flex flex-col gap-3")}>
      <div className="px-3 pt-2">
        <p className="flex justify-between gap-3 text-xs text-muted-foreground">
          <span>{NOW.location}</span>
          <span>{formatTimeDifference(difference)}</span>
        </p>
        <time dateTime={now.toISOString()} className="mt-1 flex items-baseline gap-1.5 text-foreground tabular-nums">
          <span className="text-4xl font-semibold tracking-tight">
            {read("hour")}:{read("minute")}
          </span>
          <span className="text-sm text-muted-foreground">
            :{read("second")} {read("dayPeriod")}
          </span>
        </time>
        <p className="text-sm text-muted-foreground">{DATE_FORMAT.format(now)}</p>
      </div>

      <DayTrack progress={getDayProgress(now, NOW.timeZone)} />

      <dl className="mx-3 divide-y divide-border border-y border-border text-sm">
        {NOW.facts.map((fact) => (
          <div key={fact.label} className="flex justify-between gap-3 py-2">
            <dt className="text-muted-foreground">{fact.label}</dt>
            <dd className="font-medium text-foreground">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <PanelRow icon={WrenchScrewdriverIcon} href={SERVICES_PATH} onClick={onNavigate}>
        See what I build
      </PanelRow>
    </div>
  );
}
