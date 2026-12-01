import { WorksWheel } from "@/components/ui/works-wheel";
import { buildProjectSlots } from "@/content/projects";

const PROJECT_SLOTS = buildProjectSlots();

export function ProjectsPanel() {
  return (
    <WorksWheel
      items={PROJECT_SLOTS}
      label="Projects"
      hint="Scroll or drag"
      action="Preview"
      className="h-[min(36rem,calc(100svh-9rem))] w-[min(60rem,calc(100vw-2.5rem))]"
    />
  );
}
