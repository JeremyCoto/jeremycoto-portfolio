import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Superficie común de los widgets: esquinas amplias, borde fino y una sombra apenas perceptible, como en iOS. */
export function Widget({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "relative rounded-[1.75rem] bg-card p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] ring-1 ring-border sm:p-7 dark:bg-white/[0.04] dark:shadow-none",
        className,
      )}
    >
      {children}
    </div>
  );
}
