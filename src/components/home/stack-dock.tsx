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

/** En móvil la fila se parte en dos para que los logos se vean y se puedan tocar. */
const HALF = Math.ceil(ITEMS.length / 2);
const MOBILE_ROWS = [ITEMS.slice(0, HALF), ITEMS.slice(HALF)];

/** Todo el stack del portafolio (content/stack.ts), como decoración animada de la home. */
export function StackDock() {
  return (
    <>
      <ToolDock items={ITEMS} label={DOCK_LABEL} className="max-sm:hidden" />
      <div className="sm:hidden">
        {MOBILE_ROWS.map((items, index) => (
          <ToolDock
            key={items[0]?.label}
            items={items}
            label={`${DOCK_LABEL}, row ${index + 1}`}
            className={cn("pointer-events-none [&_ul]:pointer-events-auto", index > 0 && "-mt-13")}
          />
        ))}
      </div>
    </>
  );
}
