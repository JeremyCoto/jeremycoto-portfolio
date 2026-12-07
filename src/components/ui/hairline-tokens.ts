import type { CSSProperties } from "react";

/**
 * hairline con el tema del portafolio: la paleta de @lucasmarkes/hairline apunta a los tokens de shadcn,
 * así sigue al modo claro y oscuro. Un `style` propio tiene prioridad sobre este mapeo.
 * Docs: https://hairline.lucasmarkes.com
 */
export const HAIRLINE_TOKENS = {
  "--hairline-plate": "var(--background)",
  "--hairline-hi": "var(--foreground)",
  "--hairline-edge": "var(--muted-foreground)",
  "--hairline-mid": "color-mix(in oklab, var(--muted-foreground) 55%, var(--background))",
  "--hairline-lo": "var(--border)",
} as CSSProperties;
