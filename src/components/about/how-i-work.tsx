import type { ComponentType } from "react";

import { CalmFigure, type FigureProps } from "@/components/about/calm-figure";
import { Reveal } from "@/components/reveal";
import { HairlineSettle } from "@/components/ui/hairline-settle";
import { HairlineSlow } from "@/components/ui/hairline-slow";
import { Stack } from "@/components/ui/stack";
import { SERVICES, type ServiceSlug } from "@/content/services";
import { cn } from "@/lib/utils";

type Placement = "left" | "right" | "center";

interface Practice {
  eyebrow: string;
  title: string;
  /** Texto de Services (introducción y primer párrafo del enfoque): nada inventado. */
  service: ServiceSlug;
  /** Figura de hairline que lo ilustra; responde al puntero. */
  figure: ComponentType<FigureProps>;
  /** Descripción accesible de la figura. */
  label: string;
  /** Dónde va la figura: a la izquierda, a la derecha o centrada sobre el texto. */
  placement: Placement;
}

const PRACTICES: Practice[] = [
  {
    eyebrow: "Design",
    title: "Interfaces, layer by layer",
    service: "websites",
    figure: Stack,
    label: "An app window taken apart into four layers: shell, grid, cards and glass.",
    placement: "left",
  },
  {
    eyebrow: "Automation",
    title: "Work that runs on its own",
    service: "automation-systems",
    figure: HairlineSlow,
    label: "Crates riding a belt through a gate.",
    placement: "right",
  },
  {
    eyebrow: "Architecture",
    title: "Built to grow",
    service: "scalability",
    figure: HairlineSettle,
    label: "Crooked tiles that slide into a tree around a hub as the pointer nears.",
    placement: "center",
  },
];

function describe(slug: ServiceSlug): [string, string] {
  const service = SERVICES.find((item) => item.slug === slug);
  return [service?.intro ?? "", service?.approach[0] ?? ""];
}

function PracticeRow({ practice }: { practice: Practice }) {
  const { eyebrow, title, service, figure, label, placement } = practice;
  const [intro, approach] = describe(service);
  const centered = placement === "center";

  return (
    <Reveal>
      <article
        className={cn(
          "grid items-center gap-y-8 md:gap-x-16",
          centered ? "mx-auto max-w-2xl text-center" : "md:grid-cols-2",
        )}
      >
        {/* la figura va suelta sobre el fondo, sin caja */}
        <div className={cn("flex justify-center", placement === "right" && "md:order-last")}>
          <CalmFigure
            figure={figure}
            className={cn("w-full", centered ? "max-w-[24rem]" : "max-w-[22rem]")}
            intensity={0.6}
            label={label}
          />
        </div>
        <div>
          <p className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">{eyebrow}</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{title}</h3>
          <p className="mt-4 text-base text-pretty text-muted-foreground">{intro}</p>
          <p className="mt-3 text-sm text-pretty text-muted-foreground">{approach}</p>
        </div>
      </article>
    </Reveal>
  );
}

/** About: cómo trabaja Jeremy, con figuras de línea que responden al puntero, alternadas y sin cajas. */
export function HowIWork() {
  return (
    <section aria-labelledby="how-i-work" className="mt-24 sm:mt-32">
      <h2 id="how-i-work" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        How I work
      </h2>
      <div className="mt-14 space-y-20 sm:mt-16 sm:space-y-28">
        {PRACTICES.map((practice) => (
          <PracticeRow key={practice.eyebrow} practice={practice} />
        ))}
      </div>
    </section>
  );
}
