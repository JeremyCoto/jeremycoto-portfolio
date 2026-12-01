import { ToolDock, ToolDockTile, type ToolDockItem } from "@/components/ui/techstack";
import { STACK_ENTRIES } from "@/content/stack";
import { cn } from "@/lib/utils";

const DOCK_LABEL = "Tech stack";

/** Logos de una sola tinta: en blanco sobre ficha oscura. El resto: a color sobre ficha blanca. */
const ITEMS: ToolDockItem[] = STACK_ENTRIES.map((entry) => ({
  label: entry.name,
  icon: (
    <ToolDockTile className={entry.monochrome ? "bg-neutral-900" : "bg-white"}>
      {/* eslint-disable-next-line @next/next/no-img-element -- logo pequeño y local, sin optimización */}
      <img
        src={entry.logo}
        alt=""
        draggable={false}
        className={cn("size-[54%] object-contain", entry.monochrome && "brightness-0 invert")}
      />
    </ToolDockTile>
  ),
}));

/** Todo el stack del portafolio (content/stack.ts) en una línea en bucle; en móvil, de borde a borde. */
export function StackDock() {
  return <ToolDock items={ITEMS} label={DOCK_LABEL} className="max-sm:-mx-4 max-sm:-mt-2" />;
}
