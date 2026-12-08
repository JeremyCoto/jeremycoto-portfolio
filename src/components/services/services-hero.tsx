import type { ReactNode } from "react";
import { ChevronDownIcon, EnvelopeIcon } from "@heroicons/react/24/outline";

import { Reveal } from "@/components/reveal";
import { ServicesHello } from "@/components/services/services-hello";
import { mailtoHref } from "@/content/site";

/**
 * Portada de Services: primero el «hello» solo, grande y nítido, escribiéndose con los colores de Apple;
 * al bajar aparecen el título, el texto y los botones, centrados y sin color.
 */
export function ServicesHero({ title, intro }: { title: string; intro: ReactNode }) {
  return (
    <>
      <section
        aria-label="hello"
        className="flex min-h-[calc(100svh-9rem)] flex-col items-center justify-center px-4 sm:min-h-[calc(100svh-10rem)]"
      >
        <ServicesHello className="h-24 w-auto sm:h-40" />
        <a
          href="#services-intro"
          aria-label="Scroll to services"
          className="mt-16 grid size-9 place-items-center rounded-full text-muted-foreground transition hover:text-foreground"
        >
          <ChevronDownIcon aria-hidden="true" className="size-5 motion-safe:animate-bounce" />
        </a>
      </section>
      <Reveal>
        <header id="services-intro" className="mx-auto max-w-3xl scroll-mt-28 px-4 text-center">
          <p className="text-sm font-medium text-muted-foreground">Services</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-6xl sm:tracking-[-0.03em]">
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
              className="inline-flex h-11 items-center gap-1.5 rounded-full bg-foreground/[0.06] px-5 text-sm font-semibold text-foreground ring-1 ring-foreground/10 transition ring-inset hover:bg-foreground/10 active:scale-[0.97]"
            >
              See services
              <ChevronDownIcon aria-hidden="true" className="size-4" />
            </a>
          </div>
        </header>
      </Reveal>
    </>
  );
}
