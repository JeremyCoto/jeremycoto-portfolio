"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";

/** Tiempo sin scroll antes de que la figura vuelva a moverse sola, en ms. */
const SETTLE_MS = 350;

export interface FigureProps {
  className?: string;
  intensity?: number;
  play?: boolean;
  label?: string;
}

/**
 * Figura de hairline que se mueve sola (`play`) solo cuando está a la vista y la página está quieta:
 * mientras se desplaza no dibuja de más. Al pasar el puntero responde igual que siempre.
 */
export function CalmFigure({
  figure: Figure,
  ...props
}: Omit<FigureProps, "play"> & { figure: ComponentType<FigureProps> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [scrolling, setScrolling] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false));
    observer.observe(element);
    let timer = 0;
    function onScroll() {
      setScrolling(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setScrolling(false), SETTLE_MS);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={ref} className="flex w-full justify-center">
      <Figure {...props} play={visible && !scrolling} />
    </div>
  );
}
