"use client";

import type { ComponentProps } from "react";
import * as Hairline from "@lucasmarkes/hairline/react";

import { HAIRLINE_TOKENS } from "@/components/ui/hairline-tokens";

/**
 * Stack (abhishek-mallick, 21st.dev): una ventana de aplicación separada en cuatro capas – el marco, la retícula,
 * las tarjetas y el cristal. Al cruzar la figura se abre el espacio entre ellas; al bajar se elige una capa,
 * que toma el acento. `intensity` las separa más.
 * Es la figura Exploded de @lucasmarkes/hairline (la misma que el original arma con sus stack-utils).
 */
export function Stack({ style, ...props }: ComponentProps<typeof Hairline.Exploded>) {
  return <Hairline.Exploded style={{ ...HAIRLINE_TOKENS, ...style }} {...props} />;
}

export default Stack;
