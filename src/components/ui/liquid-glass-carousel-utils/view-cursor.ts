import { gsap } from "gsap";

export interface ViewCursor {
  move: (x: number, y: number) => void;
  show: (visible: boolean) => void;
  dispose: () => void;
}

/** Etiqueta "View" que sigue al ratón sobre las tarjetas (la del original). */
export function createViewCursor(element: HTMLElement | null): ViewCursor {
  if (!element) return { move: () => {}, show: () => {}, dispose: () => {} };
  gsap.set(element, { xPercent: 20, yPercent: 30, scale: 0, autoAlpha: 0 });
  const moveX = gsap.quickTo(element, "x", { duration: 0.5, ease: "power3.out" });
  const moveY = gsap.quickTo(element, "y", { duration: 0.5, ease: "power3.out" });

  return {
    move(x, y) {
      moveX(x);
      moveY(y);
    },
    show(visible) {
      gsap.killTweensOf(element, "scale,autoAlpha,opacity,visibility");
      gsap.to(element, {
        scale: visible ? 1 : 0,
        autoAlpha: visible ? 1 : 0,
        duration: visible ? 0.35 : 0.25,
        ease: visible ? "power3.out" : "power3.in",
      });
    },
    dispose() {
      gsap.killTweensOf(element);
    },
  };
}
