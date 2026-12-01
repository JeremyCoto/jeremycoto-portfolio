import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import { ChevronRightIcon } from "@heroicons/react/24/outline";

import { cn } from "@/lib/utils";

interface PanelRowProps {
  icon: ComponentType<{ className?: string }>;
  children: ReactNode;
  /** Icono de marca: se pinta con relleno, no con trazo. */
  isBrandIcon?: boolean;
  /** Las rutas internas usan next/link; https se abre en otra pestaña; mailto, en la app de correo. */
  href?: string;
  onClick?: () => void;
}

const ROW_CLASS =
  "group flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none focus-visible:ring-inset";

/** Ancho común de los paneles pequeños: el del original, sin salirse en móviles estrechos. */
export const PANEL_WIDTH_CLASS = "w-[min(17.125rem,calc(100vw-2.5rem))]";

/** Fila del componente original: icono, texto y flecha. */
export function PanelRow({ icon: Icon, children, href, onClick, isBrandIcon = false }: PanelRowProps) {
  const content = (
    <>
      <Icon className={cn("size-4 flex-none text-muted-foreground", isBrandIcon && "fill-current")} />
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <ChevronRightIcon className="size-4 flex-none text-muted-foreground transition group-hover:translate-x-0.5" />
    </>
  );

  if (!href) {
    return (
      <button type="button" onClick={onClick} className={ROW_CLASS}>
        {content}
      </button>
    );
  }
  if (href.startsWith("/")) {
    return (
      <Link href={href} onClick={onClick} className={ROW_CLASS}>
        {content}
      </Link>
    );
  }
  if (href.startsWith("mailto:")) {
    return (
      <a href={href} className={ROW_CLASS}>
        {content}
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={ROW_CLASS}>
      {content}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
