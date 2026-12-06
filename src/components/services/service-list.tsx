import type { CSSProperties } from "react";

import { ContentCard, ContentCardCta, ContentCardTitle } from "@/components/content-card";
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

  return (
    <li className="relative pt-12 first:pt-0 sm:pt-16">
      {index > 0 ? <ServiceAccentLine from={from} to={to} /> : null}
      <Reveal>
        <ContentCard className="grid w-full grid-cols-1 gap-y-5 md:grid-cols-12 md:gap-x-10">
          <div className="md:col-span-5">
            <p className="relative z-10 mb-3 flex items-center gap-2.5 text-sm text-muted-foreground">
              <span
                aria-hidden="true"
                className="size-2 flex-none rounded-full bg-linear-to-br from-(--service-from) to-(--service-to)"
                style={{ "--service-from": from, "--service-to": to } as CSSProperties}
              />
              {service.tagline}
            </p>
            <ContentCardTitle href={serviceHref(service.slug)} className="text-2xl sm:text-3xl">
              <ServiceTitle title={service.title} from={from} to={to} />
            </ContentCardTitle>
          </div>
          <div className="md:col-span-7 md:pt-8">
            <p className="relative z-10 text-base text-pretty text-muted-foreground">{service.summary}</p>
            <div className="mt-5">
              <KeywordLine keywords={service.keywords} />
            </div>
            <ContentCardCta>Explore {service.title}</ContentCardCta>
          </div>
        </ContentCard>
      </Reveal>
    </li>
  );
}

export function ServiceList({ services }: { services: readonly Service[] }) {
  return (
    <ul role="list" aria-label="Services" className="[&>li+li]:mt-12 sm:[&>li+li]:mt-16">
      {services.map((service, index) => (
        <ServiceRow key={service.slug} service={service} index={index} />
      ))}
    </ul>
  );
}
