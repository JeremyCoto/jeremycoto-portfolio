"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { EnvelopeIcon } from "@heroicons/react/24/outline";

import { currentPageLabel, isNavActive } from "@/components/header/current-page";
import { GitHubIcon } from "@/components/social-icons";
import { NOW } from "@/content/now";
import { NAV_ITEMS, SITE, SOCIAL_LINKS, mailtoHref } from "@/content/site";
import { useClock } from "@/hooks/use-clock";
import { useOptimisticPathname } from "@/hooks/use-optimistic-pathname";
import avatarImage from "@/images/photos/avatar.jpg";

/*
 * Menú isla (Dynamic Island) del portafolio de Elias Coto, estudiado con REA: la píldora negra con la foto,
 * la sección actual y la hora en vivo, que se abre en una tarjeta con las secciones y dos botones.
 * Mismos tiempos y curvas que el original; los estilos están en styles/island.css.
 */

const LINKS = [{ href: "/", label: "Home" }, ...NAV_ITEMS];
const GITHUB_HREF = SOCIAL_LINKS.find((social) => social.name === "github")?.href ?? "https://github.com/JeremyCoto";

/** Retrasos del original al pasar el ratón: abrir y cerrar. */
const HOVER_OPEN_MS = 90;
const HOVER_CLOSE_MS = 260;
/** Por debajo de esta altura la isla siempre muestra la sección. */
const COMPACT_FROM_Y = 120;
/** Desplazamiento mínimo (px) para decidir si se baja o se sube. */
const SCROLL_STEP = 8;
/** Circunferencia del anillo de lectura (r = 16,5 en un viewBox de 36). */
const RING_LENGTH = 2 * Math.PI * 16.5;

const SHORT_TIME = new Intl.DateTimeFormat("en-US", { timeZone: NOW.timeZone, hour: "numeric", minute: "2-digit" });

function islandTime(now: number | null): { short: string; full: string } {
  if (now === null) return { short: "", full: "" };
  const parts = SHORT_TIME.formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return { short: `${read("hour")}:${read("minute")}`, full: `${read("hour")}:${read("minute")} ${read("dayPeriod")}` };
}

function LiveTime({ children }: { children: ReactNode }) {
  return (
    <span className="isl-live">
      <i aria-hidden="true" />
      {children}
    </span>
  );
}

/** Anillo de lectura alrededor de la foto, como un anillo de Actividad. */
function useReadingRing(ringRef: React.RefObject<SVGCircleElement | null>, onCompact: (compact: boolean) => void) {
  const compactRef = useRef(false);
  const onCompactRef = useRef(onCompact);
  useLayoutEffect(() => {
    onCompactRef.current = onCompact;
  });

  useEffect(() => {
    let frame = 0;
    let lastY = window.scrollY;
    function paint() {
      frame = 0;
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, y / max));
      if (ringRef.current) ringRef.current.style.strokeDashoffset = (RING_LENGTH * (1 - progress)).toFixed(2);
      // al bajar, la isla se recoge en foto + hora; al subir, vuelve la sección
      const delta = y - lastY;
      if (Math.abs(delta) > SCROLL_STEP || y < COMPACT_FROM_Y) {
        const compact =
          y > COMPACT_FROM_Y && delta > 0 ? true : y < COMPACT_FROM_Y || delta < 0 ? false : compactRef.current;
        if (compact !== compactRef.current) {
          compactRef.current = compact;
          onCompactRef.current(compact);
        }
        lastY = y;
      }
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ringRef]);
}

export function IslandNavigation() {
  const [pathname, selectPath] = useOptimisticPathname();
  const label = currentPageLabel(pathname);
  const time = islandTime(useClock());

  const navRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const miniRef = useRef<HTMLDivElement>(null);
  const fullRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const curRef = useRef<HTMLButtonElement>(null);
  const timers = useRef({ open: 0, close: 0 });
  const viaHover = useRef(false);

  const [open, setOpenState] = useState(false);
  const [compact, setCompact] = useState(false);
  const [routeShown, setRouteShown] = useState(pathname);

  // al cambiar de sección se cierra (patrón de estado derivado de React)
  if (routeShown !== pathname) {
    setRouteShown(pathname);
    setOpenState(false);
  }

  // y la isla da un pequeño golpe, como el original
  const firstRoute = useRef(true);
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }
    const body = bodyRef.current;
    if (!body || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    body.classList.remove("isl-pulse");
    void body.offsetWidth;
    body.classList.add("isl-pulse");
  }, [pathname]);

  function setOpen(next: boolean, hover = false) {
    window.clearTimeout(timers.current.open);
    window.clearTimeout(timers.current.close);
    viaHover.current = next && hover;
    if (next) setCompact(false);
    setOpenState(next);
  }

  useReadingRing(ringRef, (next) => {
    if (!open) setCompact(next);
  });

  /** La gota de cristal se desliza al enlace señalado y vuelve a la sección actual. */
  function lensTo(link: HTMLElement | null, instant = false) {
    const lens = lensRef.current;
    if (!lens) return;
    if (!link) {
      lens.style.opacity = "0";
      return;
    }
    if (instant) lens.style.transition = "none";
    lens.style.width = `${link.offsetWidth}px`;
    lens.style.transform = `translate3d(${link.offsetLeft}px,0,0)`;
    lens.style.opacity = "1";
    if (instant) {
      void lens.offsetWidth;
      lens.style.transition = "";
    }
  }
  const activeLink = () => linksRef.current?.querySelector<HTMLElement>('[aria-current="page"]') ?? null;

  // la isla toma el tamaño de su capa visible; el resorte del CSS hace el resto
  useLayoutEffect(() => {
    const body = bodyRef.current;
    const layer = open ? fullRef.current : miniRef.current;
    if (!body || !layer) return;
    function size() {
      if (!body || !layer) return;
      body.style.width = `${Math.ceil(layer.offsetWidth)}px`;
      body.style.height = `${Math.ceil(layer.offsetHeight)}px`;
    }
    size();
    const observer = new ResizeObserver(size);
    observer.observe(layer);
    return () => observer.disconnect();
  }, [open]);

  useLayoutEffect(() => {
    if (open) lensTo(activeLink(), true);
  }, [open, pathname]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      if (navRef.current?.contains(document.activeElement)) curRef.current?.focus();
    }
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      window.clearTimeout(pending.open);
      window.clearTimeout(pending.close);
    };
  }, []);

  const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      data-open={open}
      data-compact={compact}
      className="isl"
      onPointerEnter={() => {
        if (!finePointer()) return;
        window.clearTimeout(timers.current.close);
        if (!open) timers.current.open = window.setTimeout(() => setOpen(true, true), HOVER_OPEN_MS);
      }}
      onPointerLeave={() => {
        window.clearTimeout(timers.current.open);
        if (open && viaHover.current) timers.current.close = window.setTimeout(() => setOpen(false), HOVER_CLOSE_MS);
      }}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (open && !viaHover.current && next instanceof Node && !navRef.current?.contains(next)) setOpen(false);
      }}
    >
      <div ref={bodyRef} className="isl-body">
        <div
          ref={miniRef}
          className="isl-mini"
          inert={open}
          onClick={(event) => {
            // en pantallas táctiles toda la píldora abre el menú (menos la foto, que lleva al inicio)
            if (finePointer() || open) return;
            if (event.target instanceof Element && event.target.closest(".isl-av, .isl-cur")) return;
            setOpen(true);
          }}
        >
          <Link href="/" aria-label="Home" className="isl-av" onClick={() => selectPath("/")}>
            <svg className="isl-ring" viewBox="0 0 36 36" aria-hidden="true">
              <defs>
                <linearGradient id="isl-ring-gradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#0894ff" />
                  <stop offset=".45" stopColor="#c959dd" />
                  <stop offset=".75" stopColor="#ff2e54" />
                  <stop offset="1" stopColor="#ff9004" />
                </linearGradient>
              </defs>
              <circle className="isl-rt" cx="18" cy="18" r="16.5" />
              <circle
                ref={ringRef}
                className="isl-rp"
                cx="18"
                cy="18"
                r="16.5"
                stroke="url(#isl-ring-gradient)"
                style={{ strokeDasharray: RING_LENGTH.toFixed(2), strokeDashoffset: RING_LENGTH.toFixed(2) }}
              />
            </svg>
            <Image src={avatarImage} alt="" sizes="2rem" className="isl-photo" priority />
          </Link>
          <button
            ref={curRef}
            type="button"
            className="isl-cur"
            aria-expanded={open}
            aria-label={`Open menu (${label})`}
            onClick={(event) => {
              const wasHover = open && viaHover.current;
              setOpen(wasHover ? true : !open);
              if (!open && event.detail === 0) {
                window.setTimeout(() => activeLink()?.focus(), 60);
              }
            }}
          >
            <span className="isl-curt">{label}</span>
          </button>
          <span className="isl-live-mini" aria-hidden="true">
            <LiveTime>{time.short}</LiveTime>
          </span>
        </div>

        <div ref={fullRef} className="isl-full" inert={!open}>
          <div className="isl-top">
            <Link href="/" className="isl-av isl-av-l" tabIndex={-1} aria-hidden="true" onClick={() => selectPath("/")}>
              <Image src={avatarImage} alt="" sizes="2.75rem" className="isl-photo" />
            </Link>
            <div className="isl-id">
              <b>{SITE.name}</b>
              <span>
                {SITE.position} · {NOW.location}
              </span>
            </div>
            <LiveTime>{time.full}</LiveTime>
          </div>
          <div
            ref={linksRef}
            className="isl-links"
            onPointerOver={(event) => {
              if (event.target instanceof Element) lensTo(event.target.closest<HTMLElement>(".isl-link"));
            }}
            onFocus={(event) => lensTo(event.target.closest<HTMLElement>(".isl-link"))}
            onPointerLeave={() => lensTo(activeLink())}
          >
            <i ref={lensRef} className="isl-lens" aria-hidden="true" />
            {LINKS.map((link) => {
              const isCurrent = link.href === "/" ? pathname === "/" : isNavActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="isl-link"
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => {
                    selectPath(link.href);
                    setOpen(false);
                  }}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          <div className="isl-act">
            <a className="isl-btn isl-pri" href={mailtoHref()} onClick={() => setOpen(false)}>
              <EnvelopeIcon aria-hidden="true" />
              <span>Start a project</span>
            </a>
            <a
              className="isl-btn isl-sec"
              href={GITHUB_HREF}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
            >
              <GitHubIcon aria-hidden="true" className="fill-current" />
              <span>GitHub</span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}
