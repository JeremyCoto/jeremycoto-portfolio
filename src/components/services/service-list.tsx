import type { CSSProperties } from "react";

import Link from "next/link";
import { ChevronRightIcon } from "@heroicons/react/24/outline";

import { Widget } from "@/components/home/widget";
import { Reveal } from "@/components/reveal";
import { ServiceAccentLine } from "@/components/services/service-accent-line";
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

/** Título que, al pasar el ratón por la tarjeta, se tiñe con los dos colores del servicio. */
function ServiceTitle({ title, from, to }: { title: string; from: string; to: string }) {
  return (
    <span className="relative inline-block">
      {title}
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-r from-(--service-from) to-(--service-to) bg-clip-text text-transparent opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100 motion-reduce:transition-none"
        style={{ "--service-from": from, "--service-to": to } as CSSProperties}
      >
        {title}
      </span>
    </span>
  );
}

function ServiceRow({ service, index }: { service: Service; index: number }) {
  const from = spectrumColor(index);
  const to = spectrumColor(index + 1);
  const colors = { "--service-from": from, "--service-to": to } as CSSProperties;

  return (
    <li className="h-full">
      <Reveal className="h-full">
        <Widget className="group flex h-full flex-col overflow-hidden transition-[translate,box-shadow] duration-300 hover:-translate-y-0.5">
          {/* la línea de color del servicio corre por el borde superior al entrar en pantalla */}
          <div className="absolute inset-x-7 top-0">
            <ServiceAccentLine from={from} to={to} />
          </div>
          <p className="flex items-center gap-2.5 text-sm text-muted-foreground">
            <span
              aria-hidden="true"
              className="size-2 flex-none rounded-full bg-linear-to-br from-(--service-from) to-(--service-to)"
              style={colors}
            />
            {service.tagline}
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
            <Link
              href={serviceHref(service.slug)}
              className="outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:ring-2 focus-visible:after:ring-accent"
            >
              <ServiceTitle title={service.title} from={from} to={to} />
            </Link>
          </h2>
          <p className="mt-3 text-base text-pretty text-muted-foreground">{service.summary}</p>
          <div className="mt-5 mb-6">
            <KeywordLine keywords={service.keywords} />
          </div>
          <p aria-hidden="true" className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-accent">
            Explore {service.title}
            <ChevronRightIcon className="size-4 transition group-hover:translate-x-0.5" />
          </p>
        </Widget>
      </Reveal>
    </li>
  );
}

/** Los servicios como tarjetas de iOS, dos por fila, cada una con sus dos colores del espectro de Apple. */
export function ServiceList({ services }: { services: readonly Service[] }) {
  return (
    <ul role="list" aria-label="Services" className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {services.map((service, index) => (
        <ServiceRow key={service.slug} service={service} index={index} />
      ))}
    </ul>
  );
}
