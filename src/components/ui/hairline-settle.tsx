"use client";

import type { ComponentProps } from "react";
import * as Hairline from "@lucasmarkes/hairline/react";

import { HAIRLINE_TOKENS } from "@/components/ui/hairline-tokens";

/**
 * La figura Settle de @lucasmarkes/hairline con el tema del portafolio (hello_54e122be, 21st.dev).
 * Twelve tiles lie crooked round a hub; as the pointer nears it they slide into a tree and the links draw in.
 */
export function HairlineSettle({ style, ...props }: ComponentProps<typeof Hairline.Settle>) {
  return <Hairline.Settle style={{ ...HAIRLINE_TOKENS, ...style }} {...props} />;
}

export default HairlineSettle;
