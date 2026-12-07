import type { Metadata } from "next";

import { Container } from "@/components/container";
import { PageEnter } from "@/components/page-enter";
import { ServiceList } from "@/components/services/service-list";
import { ServicesFaq } from "@/components/services/services-faq";
import { ServicesHero } from "@/components/services/services-hero";
import { SERVICES, SERVICES_INTRO } from "@/content/services";

const HERO_TITLE = "What I build, and how I approach it.";

export const metadata: Metadata = {
  title: "Services",
  description: SERVICES_INTRO,
};

export default function Services() {
  return (
    <>
      <div className="overflow-x-clip">
        <ServicesHero title={HERO_TITLE} intro={SERVICES_INTRO} />
      </div>
      <Container className="mt-16 sm:mt-24">
        <PageEnter index={1}>
          <div id="services-list" className="scroll-mt-28">
            <ServiceList services={SERVICES} />
          </div>
          <ServicesFaq />
        </PageEnter>
      </Container>
    </>
  );
}
