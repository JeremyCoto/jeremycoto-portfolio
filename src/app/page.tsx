import { Fragment } from "react";

import { Container } from "@/components/container";
import { ClosingGlow } from "@/components/home/closing-glow";
import { HomeWidgets } from "@/components/home/home-widgets";
import { StackDock } from "@/components/home/stack-dock";
import { PageEnter } from "@/components/page-enter";
import { PhotoGallery } from "@/components/photo-gallery";
import { SocialIconRow } from "@/components/social-links";
import { HERO } from "@/content/site";

/** Especialidades bajo la descripción, como texto: tres en una línea y las otras tres debajo (en el móvil fluyen solas). */
const SPECIALTIES_PER_LINE = 3;

function Specialties() {
  return (
    <ul
      role="list"
      aria-label="Specialties"
      className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-foreground/70"
    >
      {HERO.specialties.map((specialty, index) => (
        <Fragment key={specialty}>
          {index > 0 && index % SPECIALTIES_PER_LINE === 0 ? (
            <li role="presentation" aria-hidden="true" className="hidden basis-full sm:block" />
          ) : null}
          <li>{specialty}</li>
        </Fragment>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <>
      {/* aire bajo la foto, el nombre y las frases */}
      <Container className="mt-12">
        <PageEnter className="max-w-2xl">
          <h1 className="text-4xl font-semibold tracking-tight text-pretty text-foreground sm:text-5xl">
            {HERO.title}
          </h1>
          <p className="mt-6 text-base text-pretty text-muted-foreground">{HERO.intro}</p>
          <Specialties />
          <SocialIconRow />
        </PageEnter>
      </Container>
      <Container className="mt-6">
        <StackDock />
      </Container>
      <PhotoGallery />
      <Container className="mt-24 md:mt-28">
        <PageEnter index={3}>
          <HomeWidgets />
        </PageEnter>
      </Container>
      <ClosingGlow />
    </>
  );
}
