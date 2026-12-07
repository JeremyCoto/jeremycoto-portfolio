import Link from "next/link";
import type { ComponentType } from "react";
import { ChevronRightIcon } from "@heroicons/react/24/outline";

import { CalmFigure, type FigureProps } from "@/components/about/calm-figure";
import { Widget } from "@/components/home/widget";
import { HairlineLockers } from "@/components/ui/hairline-lockers";
import { HairlineSettle } from "@/components/ui/hairline-settle";
import { HairlineSlow } from "@/components/ui/hairline-slow";
import { Stack } from "@/components/ui/stack";
import { PROJECTS, PROJECTS_PATH, isLive } from "@/content/projects";
import { SERVICES } from "@/content/services";

interface Practice {
  eyebrow: string;
  title: string;
  text: string;
  /** Figura de hairline que lo ilustra; responde al puntero. */
  figure: ComponentType<FigureProps>;
  /** Descripción accesible de la figura. */
  label: string;
  link?: { href: string; label: string };
}

const summaryOf = (slug: string) => SERVICES.find((service) => service.slug === slug)?.summary ?? "";
const liveTitles = PROJECTS.filter(isLive).map((project) => project.title);

/** Textos tomados de Services y Projects: nada nuevo, solo contado con una figura. */
const PRACTICES: Practice[] = [
  {
    eyebrow: "Design",
    title: "Interfaces, layer by layer",
    text: "I define a design system first – colors, typography and spacing as tokens – so every page stays consistent.",
    figure: Stack,
    label: "An app window taken apart into four layers: shell, grid, cards and glass.",
  },
  {
    eyebrow: "Architecture",
    title: "Built to grow",
    text: summaryOf("scalability"),
    figure: HairlineSettle,
    label: "Crooked tiles that slide into a tree around a hub as the pointer nears.",
  },
  {
    eyebrow: "Automation",
    title: "Work that runs on its own",
    text: summaryOf("automation-systems"),
    figure: HairlineSlow,
    label: "Crates riding a belt through a gate.",
  },
  {
    eyebrow: "Projects",
    title: `${PROJECTS.length} projects in progress`,
    text: `${liveTitles.join(", ")} is live; the rest are coming soon.`,
    figure: HairlineLockers,
    label: "A bank of twelve lockers; the one under the pointer opens.",
    link: { href: PROJECTS_PATH, label: "See projects" },
  },
];

/** About: cómo trabaja Jeremy, en cuatro tarjetas con figuras de línea que responden al puntero. */
export function HowIWork() {
  return (
    <section aria-labelledby="how-i-work" className="mt-24 sm:mt-32">
      <h2 id="how-i-work" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        How I work
      </h2>
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {PRACTICES.map(({ eyebrow, title, text, figure: Figure, label, link }) => (
          <Widget key={eyebrow} className="flex flex-col">
            <div className="-mx-2 -mt-2 flex aspect-[4/3] items-center justify-center rounded-[1.25rem] bg-foreground/[0.025] ring-1 ring-foreground/5 ring-inset">
              <CalmFigure figure={Figure} className="w-full max-w-[19rem]" intensity={0.6} label={label} />
            </div>
            <p className="mt-6 text-xs font-medium text-muted-foreground">{eyebrow}</p>
            <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-foreground">{title}</h3>
            <p className="mt-2 text-sm text-pretty text-muted-foreground">{text}</p>
            {link ? (
              <Link
                href={link.href}
                className="group mt-4 inline-flex w-fit items-center gap-1 text-sm font-medium text-accent"
              >
                {link.label}
                <ChevronRightIcon className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
            ) : null}
          </Widget>
        ))}
      </div>
    </section>
  );
}
