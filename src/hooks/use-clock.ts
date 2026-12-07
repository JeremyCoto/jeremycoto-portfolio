"use client";

import { useSyncExternalStore } from "react";

const SECOND_MS = 1000;

/** Un único reloj para toda la página: avisa a quien lo use al compás de los segundos. */
const listeners = new Set<() => void>();
let snapshot = 0;
let timer = 0;

function tick() {
  snapshot = Math.floor(Date.now() / SECOND_MS) * SECOND_MS;
  for (const listener of listeners) listener();
  timer = window.setTimeout(tick, SECOND_MS - (Date.now() % SECOND_MS));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) tick();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.clearTimeout(timer);
  };
}

function getSnapshot() {
  return snapshot || Math.floor(Date.now() / SECOND_MS) * SECOND_MS;
}

/** En el servidor no hay hora: devuelve null y el componente pinta su hueco sin desajuste de hidratación. */
function getServerSnapshot() {
  return 0;
}

/** Hora actual en milisegundos (redondeada al segundo), o null antes de montar en el navegador. */
export function useClock(): number | null {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return now || null;
}
