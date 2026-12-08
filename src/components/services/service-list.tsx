import Link from "next/link";
import { ChevronRightIcon } from "@heroicons/react/24/outline";

import { Widget } from "@/components/home/widget";
import { Reveal } from "@/components/reveal";
import { serviceHref, type Service } from "@/content/services";
import { spectrumColor } from "@/lib/apple-spectrum";

/**
 * Palabras clave como texto separado por puntos medios (sin iconos ni chips genéricos).
 * El punto va detrás de cada palabra: si la línea se corta, nunca empieza con un punto.
 */
function KeywordLine({ keywords }: { keywords: readonly string[] }) {
  return (
    <p className="relative z-10 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-foreground/70">
      {keywords.map((keyword, index) => (
        <span key={keyword} className="inline-flex items-center gap-x-2.5">
          {keyword}
          {index < keywords.length - 1 ? (
            <span aria-hidden className="size-0.75 rounded-full bg-foreground/25" />
          ) : null}
        </span>
      ))}
    </p>
  );
}

function ServiceRow({ service, index }: { service: Service; index: number }) {
  return (
    <li className="h-full">
      <Reveal className="h-full">
        <Widget className="group flex h-full flex-col transition-[translate,box-shadow] duration-300 hover:-translate-y-0.5">
          <p className="flex items-center gap-2.5 text-sm text-muted-foreground">
            {/* el único color de la tarjeta: una bolita con el tono del espectro de Apple de cada servicio */}
            <span
              aria-hidden="true"
              className="size-2 flex-none rounded-full"
              style={{ backgroundColor: spectrumColor(index) }}
            />
            {service.tagline}
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
            <Link
              href={serviceHref(service.slug)}
              className="outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:ring-2 focus-visible:after:ring-accent"
            >
              {service.title}
            </Link>
          </h2>
          <p className="mt-3 text-base text-pretty text-muted-foreground">{service.summary}</p>
          <div className="mt-5 mb-6">
            <KeywordLine keywords={service.keywords} />
          </div>
          <p aria-hidden="true" className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-foreground">
            Explore {service.title}
            <ChevronRightIcon className="size-4 text-muted-foreground transition group-hover:translate-x-0.5" />
          </p>
        </Widget>
      </Reveal>
    </li>
  );
}

/** Los servicios como tarjetas limpias, dos por fila: solo la bolita de cada subtítulo lleva color. */
export function ServiceList({ services }: { services: readonly Service[] }) {
  return (
    <ul role="list" aria-label="Services" className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {services.map((service, index) => (
        <ServiceRow key={service.slug} service={service} index={index} />
      ))}
    </ul>
  );
}
