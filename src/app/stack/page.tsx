import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRightIcon } from "@heroicons/react/24/outline";

import { PageEnter } from "@/components/page-enter";
import { SimpleLayout } from "@/components/simple-layout";
import { StackOrbit } from "@/components/stack/stack-orbit";
import { StackLogo } from "@/components/stack-logo";
import { STACK_GROUPS, STACK_INTRO, getStackEntry, stackHref, stackSlug, summarize } from "@/content/stack";
import type { StackItem } from "@/content/stack";
import { ICON_CHROME_CLASS } from "@/lib/icon-chrome";
import { cn } from "@/lib/utils";

const HERO_TITLE = "Technologies and tools I use to build and ship.";

export const metadata: Metadata = {
  title: "Stack",
  description: STACK_INTRO,
};

/** Una fila de la lista agrupada, como en Ajustes de iOS: icono de app, nombre, categoría, resumen y flecha. */
function StackRow({ item }: { item: StackItem }) {
  const slug = stackSlug(item.name);
  const entry = getStackEntry(slug);
  return (
    <li className="relative">
      <Link
        href={stackHref(slug)}
        className="group flex items-start gap-4 px-4 py-4 transition-colors outline-none hover:bg-foreground/[0.03] focus-visible:bg-foreground/[0.05] sm:gap-5 sm:px-6 sm:py-5"
      >
        <span className={cn("flex size-12 flex-none items-center justify-center rounded-[0.9rem]", ICON_CHROME_CLASS)}>
          <StackLogo item={item} size={30} className="rounded-md" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-base font-semibold tracking-tight text-foreground">{item.name}</span>
            {entry ? <span className="text-xs text-muted-foreground">{entry.category}</span> : null}
          </span>
          <span className="mt-1 line-clamp-2 block text-sm text-pretty text-muted-foreground">
            {summarize(item.description)}
          </span>
        </span>
        <ChevronRightIcon
          aria-hidden="true"
          className="mt-3.5 size-4 flex-none text-muted-foreground/60 transition group-hover:translate-x-0.5 group-hover:text-foreground"
        />
      </Link>
    </li>
  );
}

export default function Stack() {
  return (
    <SimpleLayout title={HERO_TITLE} intro={STACK_INTRO} animateChildren={false}>
      <PageEnter index={1}>
        <StackOrbit />
      </PageEnter>
      <div className="mt-20 space-y-14 sm:mt-24">
        {STACK_GROUPS.map((group, index) => (
          <PageEnter key={group.title} index={index + 2}>
            <section aria-labelledby={`stack-${index}`} className="mx-auto max-w-3xl">
              <h2
                id={`stack-${index}`}
                className="px-4 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase sm:px-6"
              >
                {group.title}
              </h2>
              <ul
                role="list"
                className="mt-3 divide-y divide-border overflow-hidden rounded-[1.75rem] bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] ring-1 ring-border dark:bg-white/[0.04] dark:shadow-none"
              >
                {group.items.map((item) => (
                  <StackRow key={`${group.title}-${item.name}`} item={item} />
                ))}
              </ul>
            </section>
          </PageEnter>
        ))}
      </div>
    </SimpleLayout>
  );
}
