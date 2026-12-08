import type { ComponentType } from "react";

import { CalmFigure, type FigureProps } from "@/components/about/calm-figure";
import { Reveal } from "@/components/reveal";
import { HairlineSettle } from "@/components/ui/hairline-settle";
import { HairlineSlow } from "@/components/ui/hairline-slow";
import { Stack } from "@/components/ui/stack";
import { SERVICES, type ServiceSlug } from "@/content/services";
import { cn } from "@/lib/utils";

/*
 * «How I work» con la esencia de Linear: títulos en su tipografía (Inter a 510, -0,022 em y tamaño óptico,
 * verificada en linear.app), la frase clave en blanco y el resto en gris, y la figura suelta y grande
 * entre el texto y su contexto. Los textos de cada práctica salen de Services.
 */

interface Practice {
  label: string;
  /** Frase clave: va resaltada antes de la introducción del servicio. */
  title: string;
  service: ServiceSlug;
  /** Figura de hairline que lo ilustra; responde al puntero. */
  figure: ComponentType<FigureProps>;
  /** Descripción accesible de la figura. */
  figureLabel: string;
  /**
   * Recorte del aire vacío del lienzo (márgenes negativos en % del ancho, medidos sobre el dibujo real):
   * cada figura deja un espacio distinto arriba y abajo.
   */
  trim: string;
  /** En escritorio: figura a la izquierda, a la derecha o centrada bajo el texto. */
  placement: Placement;
}

type Placement = "left" | "right" | "center";

/*
 * Escritorio (desde 1024 px): con la figura a un lado, el texto (rótulo y frase) y su contexto se centran en vertical junto a ella;
 * centrada, todo va en una columna. En el teléfono siempre es texto, figura y contexto.
 */
const LAYOUT: Record<Placement, string> = {
  left: "lg:grid lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-14 lg:[grid-template-areas:'fig_top'_'fig_head'_'fig_ctx'_'fig_end']",
  right:
    "lg:grid lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-14 lg:[grid-template-areas:'top_fig'_'head_fig'_'ctx_fig'_'end_fig']",
  center: "mx-auto max-w-2xl md:text-center",
};

const PRACTICES: Practice[] = [
  {
    label: "Design",
    title: "Interfaces, layer by layer.",
    service: "websites",
    figure: Stack,
    figureLabel: "An app window taken apart into four layers: shell, grid, cards and glass.",
    // el dibujo ocupa 54–89 % del alto: arriba queda el sitio donde se abren las capas
    trim: "-mt-[22%] -mb-[4%]",
    placement: "left",
  },
  {
    label: "Automation",
    title: "Work that runs on its own.",
    service: "automation-systems",
    figure: HairlineSlow,
    figureLabel: "Crates riding a belt through a gate.",
    // dibujo en 33–84 % del alto
    trim: "-mt-[16%] -mb-[7%]",
    placement: "right",
  },
  {
    label: "Architecture",
    title: "Built to grow.",
    service: "scalability",
    figure: HairlineSettle,
    figureLabel: "Crooked tiles that slide into a tree around a hub as the pointer nears.",
    // dibujo en 23–79 % del alto
    trim: "-mt-[12%] -mb-[10%]",
    placement: "center",
  },
];

/** Entrada corta de la sección: las tres prácticas, sin repetir el texto de arriba. */
const LEAD = "Design, automation and architecture.";

function describe(slug: ServiceSlug): [intro: string, context: string] {
  const service = SERVICES.find((item) => item.slug === slug);
  return [service?.intro ?? "", service?.approach[0] ?? ""];
}

function PracticeBlock({ practice, index }: { practice: Practice; index: number }) {
  const { label, title, service, figure, figureLabel, trim, placement } = practice;
  const side = placement !== "center";
  const [intro, context] = describe(service);

  return (
    <Reveal blur={false}>
      <article className={LAYOUT[placement]}>
        <div className="lg:[grid-area:head]">
          <p className="font-mono text-xs tracking-[0.12em] text-muted-foreground uppercase">
            {String(index + 1).padStart(2, "0")} · {label}
          </p>
          <h3
            className={cn(
              "type-linear mt-4 text-xl text-pretty sm:text-[1.625rem] sm:leading-[1.3]",
              side ? "max-w-2xl lg:text-2xl" : "mx-auto",
            )}
          >
            <span className="text-foreground">{title}</span> <span className="text-muted-foreground">{intro}</span>
          </h3>
        </div>
        {/* la figura va suelta y grande, sin caja; el contenedor mide lo mismo que la figura (recorte en %) */}
        <div
          className={cn(
            "mx-auto my-8 w-full max-w-[32rem] sm:my-10 lg:[grid-area:fig]",
            side && "lg:my-0 lg:self-center",
          )}
        >
          <div className={trim}>
            <CalmFigure figure={figure} className="w-full" intensity={0.6} label={figureLabel} />
          </div>
        </div>
        <p
          className={cn(
            "max-w-2xl text-base text-pretty text-muted-foreground lg:[grid-area:ctx]",
            side ? "lg:mt-6" : "mx-auto",
          )}
        >
          {context}
        </p>
      </article>
    </Reveal>
  );
}

/** About: cómo trabaja Jeremy, al estilo de Linear. */
export function HowIWork() {
  return (
    <section aria-labelledby="how-i-work" className="mt-24 sm:mt-32">
      <h2 id="how-i-work" className="type-linear max-w-3xl text-3xl text-pretty sm:text-[2.5rem] sm:leading-[1.15]">
        <span className="text-foreground">How I work.</span> <span className="text-muted-foreground">{LEAD}</span>
      </h2>
      <div className="mt-14 space-y-20 sm:mt-16 sm:space-y-24">
        {PRACTICES.map((practice, index) => (
          <PracticeBlock key={practice.label} practice={practice} index={index} />
        ))}
      </div>
    </section>
  );
}
