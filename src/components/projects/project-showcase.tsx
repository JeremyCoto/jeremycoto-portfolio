"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";
import { useReducedMotion } from "motion/react";

import { scrollPageTo } from "@/components/smooth-scroll";
import { COMING_SOON, PROJECTS, isLive, type Project } from "@/content/projects";

/*
 * Escaparate de proyectos del portafolio de Elias Coto, estudiado con REA: un escenario fijo mientras se
 * desplaza la página; cada tramo de scroll muestra un proyecto, con su pantalla, su luz y su ficha.
 * Mismo comportamiento que el original (pestañas con gota y barra de lectura, vídeo solo del proyecto visible,
 * brillo al cambiar). Mejoras: proyectos «Coming soon» con su propia pantalla y el desplazamiento de Lenis.
 * Los estilos están en styles/showcase.css.
 */

type Slot = "true" | "past" | "next";
const slot = (index: number, active: number): Slot => (index === active ? "true" : index < active ? "past" : "next");
const number = (index: number) => String(index + 1).padStart(2, "0");
const TOTAL = number(PROJECTS.length - 1);
/** Dónde cae cada pestaña dentro de su tramo (el original entra un 8 % para no quedar en el borde). */
const TAB_ENTRY = 0.08;

function ProjectScreen({
  project,
  index,
  active,
  playing,
}: {
  project: Project;
  index: number;
  active: number;
  playing: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const state = slot(index, active);
  // el vídeo se pide al llegar a su proyecto o al anterior, para que ya esté listo
  const shouldLoad = index <= active + 1;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing && state === "true") {
      video.play().catch(() => {});
    } else if (!video.paused) {
      video.pause();
    }
  }, [playing, state]);

  if (!isLive(project)) {
    return (
      <div className="pxs-vid pxs-soon" data-on={state} aria-hidden="true">
        <span className="pxs-soon-n">{number(index)}</span>
        <span className="pxs-soon-t">{COMING_SOON}</span>
      </div>
    );
  }
  return (
    <video
      ref={videoRef}
      className="pxs-vid"
      data-on={state}
      src={shouldLoad ? project.video : undefined}
      poster={project.poster}
      muted
      loop
      playsInline
      preload={shouldLoad ? "auto" : "none"}
      aria-hidden="true"
    />
  );
}

function ProjectCard({ project, index, active }: { project: Project; index: number; active: number }) {
  const isActive = index === active;
  return (
    <article className="pxs-card" data-on={slot(index, active)} aria-hidden={!isActive}>
      <p className="pxs-n">
        <span>{number(index)}</span> / {TOTAL}
      </p>
      {isLive(project) ? (
        <>
          <p className="pxs-kind">{project.kind}</p>
          <h2 className="pxs-title">{project.title}</h2>
          <p className="pxs-line">{project.line}</p>
          <ul className="pxs-chips" aria-label="Built with">
            {project.tech.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
          <a
            className="pxs-go"
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={isActive ? 0 : -1}
          >
            View project
            <ArrowUpRightIcon className="ic" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </>
      ) : (
        <>
          <p className="pxs-kind">In progress</p>
          <h2 className="pxs-title">{COMING_SOON}</h2>
          <p className="pxs-line">A new project is on the way.</p>
        </>
      )}
    </article>
  );
}

export function ProjectShowcase() {
  const hostRef = useRef<HTMLElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const dropRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const barRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const reduced = useReducedMotion() ?? false;
  const count = PROJECTS.length;

  // la lectura del scroll: qué proyecto toca y cuánto se ha leído de cada uno (barras sin re-render)
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let frame = 0;
    const last: number[] = [];
    function read() {
      frame = 0;
      if (!host) return;
      const total = Math.max(1, host.offsetHeight - window.innerHeight);
      const progress = Math.min(Math.max(-host.getBoundingClientRect().top / total, 0), 0.99999) * count;
      const index = Math.floor(progress);
      const fraction = progress - index;
      for (let j = 0; j < count; j++) {
        const value = j < index ? 1 : j === index ? fraction : 0;
        const bar = barRefs.current[j];
        if (bar && (last[j] === undefined || Math.abs(last[j] - value) > 0.002)) {
          last[j] = value;
          bar.style.transform = `scaleX(${value.toFixed(3)})`;
        }
      }
      setActive(index);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(read);
    }
    read();
    const observer = new IntersectionObserver((entries) =>
      setVisible(entries[entries.length - 1]?.isIntersecting ?? true),
    );
    observer.observe(host);
    const onVisibility = () => setVisible(document.visibilityState !== "hidden");
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("visibilitychange", onVisibility);
    const raf = requestAnimationFrame(() => setReady(true));
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [count]);

  // la gota se coloca bajo la pestaña activa; en pantallas estrechas la pestaña se centra
  useLayoutEffect(() => {
    function place() {
      const tab = tabRefs.current[active];
      const drop = dropRef.current;
      if (!tab || !drop) return;
      drop.style.width = `${tab.offsetWidth}px`;
      drop.style.transform = `translateX(${tab.offsetLeft}px)`;
      const segment = tab.parentElement;
      if (segment && segment.scrollWidth > segment.clientWidth + 2) {
        segment.scrollTo({
          left: Math.max(0, tab.offsetLeft - (segment.clientWidth - tab.offsetWidth) / 2),
          behavior: reduced ? "auto" : "smooth",
        });
      }
    }
    place();
    window.addEventListener("resize", place);
    void document.fonts?.ready.then(place);
    return () => window.removeEventListener("resize", place);
  }, [active, reduced]);

  // destello de cristal sobre la pantalla al cambiar de proyecto
  const firstActive = useRef(true);
  useEffect(() => {
    if (firstActive.current) {
      firstActive.current = false;
      return;
    }
    const screen = screenRef.current;
    if (!screen || reduced) return;
    screen.classList.remove("pxs-swap");
    void screen.offsetWidth;
    screen.classList.add("pxs-swap");
  }, [active, reduced]);

  function go(index: number) {
    const host = hostRef.current;
    if (!host) return;
    const total = Math.max(1, host.offsetHeight - window.innerHeight);
    const top = host.getBoundingClientRect().top + window.scrollY + ((index + TAB_ENTRY) / count) * total;
    scrollPageTo(top, reduced);
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next =
      event.key === "ArrowRight"
        ? Math.min(count - 1, index + 1)
        : event.key === "ArrowLeft"
          ? Math.max(0, index - 1)
          : -1;
    if (next < 0) return;
    event.preventDefault();
    tabRefs.current[next]?.focus();
    go(next);
  }

  return (
    <section
      ref={hostRef}
      className={ready ? "pxs pxs-ready" : "pxs"}
      style={{ "--n": count } as CSSProperties}
      aria-label="Projects"
    >
      <div className="pxs-pin">
        <div className="pxs-amb" aria-hidden="true">
          {PROJECTS.map((project, index) =>
            isLive(project) ? (
              // eslint-disable-next-line @next/next/no-img-element -- luz de fondo muy desenfocada: no necesita next/image
              <img
                key={project.id}
                className="pxs-glow"
                src={project.poster}
                alt=""
                loading="lazy"
                data-on={slot(index, active)}
              />
            ) : (
              <span key={project.id} className="pxs-glow pxs-glow-soon" data-on={slot(index, active)} />
            ),
          )}
        </div>

        <div className="pxs-seg" role="tablist" aria-label="Projects">
          <span ref={dropRef} className="pxs-drop" aria-hidden="true" />
          {PROJECTS.map((project, index) => (
            <button
              key={project.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              className="pxs-tab"
              aria-selected={index === active}
              aria-label={isLive(project) ? project.title : `Project ${index + 1}, ${COMING_SOON.toLowerCase()}`}
              tabIndex={index === active ? 0 : -1}
              onClick={() => go(index)}
              onKeyDown={(event) => onTabKey(event, index)}
            >
              <span className="pxs-tl">{isLive(project) ? project.title : COMING_SOON}</span>
              <i className="pxs-bar" aria-hidden="true">
                <b
                  ref={(node) => {
                    barRefs.current[index] = node;
                  }}
                />
              </i>
            </button>
          ))}
        </div>

        <div className="pxs-grid">
          <div className="pxs-dev">
            <div ref={screenRef} className="pxs-screen">
              {PROJECTS.map((project, index) => (
                <ProjectScreen
                  key={project.id}
                  project={project}
                  index={index}
                  active={active}
                  playing={visible && !reduced}
                />
              ))}
              <span className="pxs-sheen" aria-hidden="true" />
            </div>
          </div>
          <div className="pxs-info">
            {PROJECTS.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} active={active} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
