import { WORK } from "@/content/site";

/** Tarjeta "Now": solo datos que ya figuran en el portafolio (About, FAQ y experiencia). */
export const NOW = {
  location: "Costa Rica",
  timeZone: "America/Costa_Rica",
  facts: [
    { label: "Work", value: "Remote" },
    { label: "Languages", value: "English & Spanish" },
    { label: WORK[0].company, value: `Since ${WORK[0].start}` },
  ],
} as const;
