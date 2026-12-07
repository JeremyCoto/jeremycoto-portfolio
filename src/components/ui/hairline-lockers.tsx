"use client";

import type { ComponentProps } from "react";
import * as Hairline from "@lucasmarkes/hairline/react";

import { HAIRLINE_TOKENS } from "@/components/ui/hairline-tokens";

/**
 * La figura Lockers de @lucasmarkes/hairline con el tema del portafolio (hello_54e122be, 21st.dev).
 * A bank of twelve lockers, one ajar at rest: the locker under the pointer opens, and the one open before it swings shut.
 */
export function HairlineLockers({ style, ...props }: ComponentProps<typeof Hairline.Lockers>) {
  return <Hairline.Lockers style={{ ...HAIRLINE_TOKENS, ...style }} {...props} />;
}

export default HairlineLockers;
