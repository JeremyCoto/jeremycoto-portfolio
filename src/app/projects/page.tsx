import type { Metadata } from "next";
import type { CSSProperties } from "react";

import { Container } from "@/components/container";
import { ProjectShowcase } from "@/components/projects/project-showcase";
import { PROJECTS } from "@/content/projects";

const TITLE = "Projects I’m building.";
const LEAD = `${PROJECTS.length} projects in progress. LUMÉA is live and the rest are coming soon – scroll through them and open the live one.`;

export const metadata: Metadata = {
  title: "Projects",
  description: LEAD,
};

export default function Projects() {
  return (
    <>
      <Container className="mt-16 sm:mt-32">
        <header className="max-w-2xl">
          <p className="pg-eyebrow">Projects</p>
          <h1
            aria-label={TITLE}
            className="pg-split mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-6xl sm:tracking-[-0.03em]"
          >
            {TITLE.split(" ").map((word, index) => (
              <span key={`${word}-${index}`} aria-hidden="true">
                <span className="w">
                  <span style={{ "--i": index } as CSSProperties}>{word}</span>
                </span>{" "}
              </span>
            ))}
          </h1>
          <p className="page-enter mt-6 text-base text-pretty text-muted-foreground sm:text-lg">{LEAD}</p>
        </header>
      </Container>
      <ProjectShowcase />
    </>
  );
}
