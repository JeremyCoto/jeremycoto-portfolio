"use client";

import { useLayoutEffect, type RefObject } from "react";
import { animate } from "motion/react";

import { flightStart, flightTransform, type AvatarBox } from "@/lib/avatar-flight";
import { smooth } from "@/lib/transitions";

const FLIGHT = smooth({ duration: 0.7 });
const FRAME_FADE_MS = 400;

/** Solo hay un avatar a la vez y estos valores solo se usan en el navegador. */
let currentImage: HTMLImageElement | null = null;
/** Dónde estaba el avatar anterior justo antes de cambiar de página. */
let previousBox: AvatarBox | null = null;

/** Guarda la posición visible del avatar, también si está a mitad de camino (ver AvatarRecorder). */
export function recordAvatarBox(): void {
  const box = currentImage?.getBoundingClientRect();
  previousBox = box?.width ? { left: box.left, top: box.top, width: box.width } : null;
}

/**
 * Inicio y el resto de páginas usan avatares distintos. Al cambiar de uno a otro, el nuevo sale
 * desde el lugar y el tamaño del anterior, y se desliza hasta su sitio.
 * El destino se mide en cada fotograma porque la página puede desplazarse durante la navegación.
 */
export function useAvatarFlight(
  linkRef: RefObject<HTMLAnchorElement | null>,
  imageRef: RefObject<HTMLImageElement | null>,
): void {
  useLayoutEffect(() => {
    const link = linkRef.current;
    const image = imageRef.current;
    if (!link || !image) return;

    currentImage = image;
    const start = previousBox && flightStart(previousBox);
    let stop = () => {};

    if (start && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const render = (progress: number) => {
        const target = link.getBoundingClientRect();
        if (!target.width) return;
        image.style.transform = flightTransform(start, target, progress, target.width / link.offsetWidth);
      };
      image.style.transformOrigin = "0 0";
      render(0);

      // El borde del avatar pequeño aparece poco a poco, sin quedar vacío mientras llega la foto.
      const frame = link
        .closest("[data-avatar-frame]")
        ?.animate([{ backgroundColor: "transparent", boxShadow: "none", offset: 0 }], {
          duration: FRAME_FADE_MS,
          easing: "ease-in",
        });
      const flight = animate(0, 1, {
        ...FLIGHT,
        onUpdate: render,
        onComplete: () => {
          image.style.transform = "";
          previousBox = null;
        },
      });
      stop = () => {
        flight.stop();
        frame?.cancel();
        image.style.transform = "";
      };
    }

    return () => {
      if (currentImage === image) currentImage = null;
      stop();
    };
  }, [linkRef, imageRef]);
}
