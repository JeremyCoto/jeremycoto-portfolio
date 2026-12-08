import Link from "next/link";
import { ChevronRightIcon } from "@heroicons/react/24/outline";

import { ContactCard } from "@/components/home/contact-card";
import { Widget } from "@/components/home/widget";
import { WorkCard } from "@/components/home/work-card";
import { StackLogo } from "@/components/stack-logo";
import { SERVICES, SERVICES_INTRO, SERVICES_PATH, serviceHref, type Service } from "@/content/services";
import { TECH_STACK, TOOLS, type StackItem } from "@/content/stack";
import { ICON_CHROME_CLASS } from "@/lib/icon-chrome";
import { cn } from "@/lib/utils";

/** Servicios destacados en la home (el resto está en /services). */
const FEATURED_SERVICES = 3;
/** Logos por widget: los primeros de cada servicio. */
const LOGOS_PER_WIDGET = 4;

const STACK_BY_NAME = new Map([...TECH_STACK, ...TOOLS].map((item) => [item.name, item]));

function serviceLogos(service: Service): StackItem[] {
  return service.technologies
    .map((technology) => STACK_BY_NAME.get(technology.name))
    .filter((item): item is StackItem => Boolean(item))
    .slice(0, LOGOS_PER_WIDGET);
}

function ServiceWidget({ service, wide = false }: { service: Service; wide?: boolean }) {
  const logos = serviceLogos(service);
  return (
    <Widget
      className={cn(
        "group flex flex-col transition-[box-shadow,translate] duration-300 hover:-translate-y-0.5",
        wide && "md:col-span-2 md:flex-row md:items-center md:gap-10",
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-muted-foreground">{service.tagline}</p>
        <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
          <Link
            href={serviceHref(service.slug)}
            className="outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:ring-2 focus-visible:after:ring-accent"
          >
            {service.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-pretty text-muted-foreground">{service.summary}</p>
        <p aria-hidden="true" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent">
          Learn more
          <ChevronRightIcon className="size-4 transition group-hover:translate-x-0.5" />
        </p>
      </div>
      {logos.length ? (
        <ul
          role="list"
          aria-label={`Built with ${logos.map((logo) => logo.name).join(", ")}`}
          className={cn("mt-6 flex gap-2.5", wide && "md:mt-0 md:grid md:grid-cols-2 md:gap-3")}
        >
          {logos.map((logo) => (
            <li
              key={logo.name}
              className={cn(
                "flex size-11 items-center justify-center rounded-[0.8rem]",
                wide && "md:size-16 md:rounded-[1.15rem]",
                ICON_CHROME_CLASS,
              )}
            >
              <StackLogo item={logo} size={wide ? 30 : 24} className="rounded-md" />
            </li>
          ))}
        </ul>
      ) : null}
    </Widget>
  );
}

/** Lo que va debajo de las fotos del inicio: servicios, trabajo y contacto como widgets de iOS. */
export function HomeWidgets() {
  const [first, ...rest] = SERVICES.slice(0, FEATURED_SERVICES);
  return (
    <section aria-labelledby="home-widgets-title">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="max-w-xl">
          <h2 id="home-widgets-title" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            What I build
          </h2>
          <p className="mt-3 text-sm text-pretty text-muted-foreground">{SERVICES_INTRO}</p>
        </div>
        <Link
          href={SERVICES_PATH}
          className="group inline-flex items-center gap-1 text-sm font-medium text-foreground transition hover:text-accent"
        >
          View all services
          <ChevronRightIcon className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-accent" />
        </Link>
      </div>
      {/* en el teléfono van primero los tres servicios y después Work y Start a project, juntos */}
      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
        {first ? <ServiceWidget service={first} wide /> : null}
        <div className="grid max-md:order-1">
          <WorkCard />
        </div>
        {rest.map((service) => (
          <ServiceWidget key={service.slug} service={service} />
        ))}
        <div className="grid max-md:order-1">
          <ContactCard />
        </div>
      </div>
    </section>
  );
}
