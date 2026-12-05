"use client";

import { useSyncExternalStore } from "react";

export interface ThemeSurface {
  /** Color de las tarjetas del tema (`--card`), como lo escribe el CSS. */
  background: string;
  /** Fuente del cuerpo del portafolio. */
  font: string;
}

const SEPARATOR = "|";

/** Avisa cuando cambia la clase o el estilo de <html> (next-themes pone o quita "dark"). */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
  return () => observer.disconnect();
}

// texto, no objeto: useSyncExternalStore compara la instantánea por identidad
function readSnapshot(): string {
  const background = getComputedStyle(document.documentElement).getPropertyValue("--card").trim() || "#ffffff";
  return `${background}${SEPARATOR}${getComputedStyle(document.body).fontFamily}`;
}

/** Color de superficie y fuente del tema actual; `null` en el servidor. */
export function useThemeSurface(): ThemeSurface | null {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => null);
  if (!snapshot) return null;
  const [background, font] = snapshot.split(SEPARATOR);
  return { background, font };
}
