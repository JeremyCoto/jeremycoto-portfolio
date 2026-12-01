const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;
const MS_PER_MINUTE = 60_000;

/** Minutos de diferencia entre una zona horaria y UTC en un instante dado. */
export function getUtcOffset(date: Date, timeZone?: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
  const local = Date.UTC(read("year"), read("month") - 1, read("day"), read("hour"), read("minute"));
  const minute = Math.floor(date.getTime() / MS_PER_MINUTE) * MS_PER_MINUTE;
  return Math.round((local - minute) / MS_PER_MINUTE);
}

/** Parte del día transcurrida en la zona horaria, de 0 (medianoche) a 1. */
export function getDayProgress(date: Date, timeZone: string): number {
  const minutes = date.getTime() / MS_PER_MINUTE + getUtcOffset(date, timeZone);
  return (((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY) / MINUTES_PER_DAY;
}

/** Diferencia con la hora del visitante, en texto ("2 h behind you"). */
export function formatTimeDifference(differenceInMinutes: number): string {
  if (differenceInMinutes === 0) return "Same time as you";
  const total = Math.abs(differenceInMinutes);
  const hours = Math.floor(total / MINUTES_PER_HOUR);
  const minutes = total % MINUTES_PER_HOUR;
  const amount = [hours ? `${hours} h` : "", minutes ? `${minutes} min` : ""].filter(Boolean).join(" ");
  return `${amount} ${differenceInMinutes > 0 ? "ahead of" : "behind"} you`;
}
