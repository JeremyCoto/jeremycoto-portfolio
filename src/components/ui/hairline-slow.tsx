"use client";

import type { ComponentProps } from "react";
import * as Hairline from "@lucasmarkes/hairline/react";

import { HAIRLINE_TOKENS } from "@/components/ui/hairline-tokens";

/**
 * La figura Slow de @lucasmarkes/hairline con el tema del portafolio (hello_54e122be, 21st.dev).
 * Crates riding a belt through a gate. Hovering slows the clock without stopping it.
 */
export function HairlineSlow({ style, ...props }: ComponentProps<typeof Hairline.Slow>) {
  return <Hairline.Slow style={{ ...HAIRLINE_TOKENS, ...style }} {...props} />;
}

export default HairlineSlow;
