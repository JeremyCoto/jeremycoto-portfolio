import type { ReactNode } from "react";
import { ChevronDownIcon, EnvelopeIcon } from "@heroicons/react/24/outline";

import { PageEnter } from "@/components/page-enter";
import { ServicesHello } from "@/components/services/services-hello";
import { mailtoHref } from "@/content/site";

/**
 * Portada de Services, centrada como la de Elias: el «hello» se escribe detrás del título, grande y tenue,
 * y un halo con sus mismos colores respira alrededor, muy suave.
 */
export function ServicesHero({ title, intro }: { title: string; intro: ReactNode }) {
  return (
    <section className="relative isolate flex flex-col items-center px-4 pt-20 pb-8 text-center sm:pt-32">
      <div aria-hidden="true" className="services-halo" />
      {/* la opacidad va en el contenedor: el trazo anima la suya propia */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-10 -z-10 flex justify-center opacity-[0.16] sm:top-16 dark:opacity-[0.2]"
      >
        <ServicesHello className="h-40 w-auto sm:h-64" />
      </div>
      <PageEnter as="header" className="max-w-3xl">
        <p className="pg-eyebrow">Services</p>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-6xl sm:tracking-[-0.03em]">
          {title}
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg">{intro}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a
            href={mailtoHref()}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition hover:opacity-90 active:scale-[0.97]"
          >
            <EnvelopeIcon aria-hidden="true" className="size-4" />
            Start a project
          </a>
          <a
            href="#services-list"
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-foreground/[0.06] px-5 text-sm font-semibold text-foreground ring-1 ring-foreground/10 backdrop-blur transition ring-inset hover:bg-foreground/10 active:scale-[0.97]"
          >
            See services
            <ChevronDownIcon aria-hidden="true" className="size-4" />
          </a>
        </div>
      </PageEnter>
    </section>
  );
}
