"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext, useEffect, useRef, type ComponentPropsWithoutRef, type CSSProperties } from "react";

import { AppContext } from "@/app/providers";
import { Container } from "@/components/container";
import { AvatarRecorder } from "@/components/header/avatar-recorder";
import { IslandNavigation } from "@/components/header/island-navigation";
import { ThemeToggle } from "@/components/header/theme-toggle";
import { PageEnter } from "@/components/page-enter";
import { HERO, SITE } from "@/content/site";
import { useAvatarFlight } from "@/hooks/use-avatar-flight";
import avatarImage from "@/images/photos/avatar.jpg";
import { cn } from "@/lib/utils";

/** Píxeles de scroll hacia arriba antes de volver a mostrar la cabecera. */
const UP_DELAY = 64;

function clamp(value: number, a: number, b: number): number {
  return Math.min(Math.max(value, Math.min(a, b)), Math.max(a, b));
}

/** Las posiciones se controlan con variables CSS que actualiza el scroll. */
function cssPosition(variable: string): CSSProperties["position"] {
  return `var(${variable})` as CSSProperties["position"];
}

function AvatarContainer({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={cn(
        className,
        "h-10 w-10 rounded-full bg-card/90 p-0.5 shadow-lg ring-1 shadow-foreground/5 ring-border backdrop-blur-sm dark:bg-muted/90",
      )}
      {...props}
    />
  );
}

function Avatar({
  large = false,
  className,
  ...props
}: Omit<ComponentPropsWithoutRef<typeof Link>, "href"> & { large?: boolean }) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  useAvatarFlight(linkRef, imageRef);

  return (
    <Link
      ref={linkRef}
      href="/"
      aria-label="Home"
      className={cn("block rounded-full", className, "pointer-events-auto")}
      {...props}
    >
      <Image
        ref={imageRef}
        src={avatarImage}
        alt={SITE.name}
        // Mismo archivo en los dos tamaños y sin esperar a decodificarlo: la foto no parpadea al cambiar.
        sizes="4rem"
        decoding="sync"
        className={cn("rounded-full bg-muted object-cover", large ? "size-19" : "h-9 w-9")}
        priority
      />
    </Link>
  );
}

/** Nombre y frases que rotan junto a la foto del inicio, como en el portafolio de Elias (sin aro de color). */
function HeroIdentity() {
  return (
    <div className="pointer-events-none absolute top-0 left-[6.125rem] flex h-19 flex-col justify-center">
      <p className="text-[1.3125rem] leading-tight font-medium tracking-[-0.02em] text-foreground">{SITE.name}</p>
      <p className="hero-role mt-0.5 text-[0.96875rem] text-muted-foreground" aria-label={HERO.roles.join(", ")}>
        <span className="hero-roll" aria-hidden="true">
          {/* la primera se repite al final: el bucle vuelve al inicio sin salto */}
          {[...HERO.roles, HERO.roles[0]].map((role, index) => (
            <span key={`${role}-${index}`}>{role}</span>
          ))}
        </span>
      </p>
    </div>
  );
}

function useHeaderScroll() {
  const headerRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);
  const isInitial = useRef(true);

  useEffect(() => {
    const root = document.documentElement.style;
    const downDelay = avatarRef.current?.offsetTop ?? 0;

    function updateHeader() {
      const header = headerRef.current;
      if (!header) return;
      const { top, height } = header.getBoundingClientRect();
      const scrollY = clamp(window.scrollY, 0, document.body.scrollHeight - window.innerHeight);

      if (isInitial.current) root.setProperty("--header-position", "sticky");
      root.setProperty("--content-offset", `${downDelay}px`);

      if (isInitial.current || scrollY < downDelay) {
        root.setProperty("--header-height", `${downDelay + height}px`);
        root.setProperty("--header-mb", `${-downDelay}px`);
      } else if (top + height < -UP_DELAY) {
        const offset = Math.max(height, scrollY - UP_DELAY);
        root.setProperty("--header-height", `${offset}px`);
        root.setProperty("--header-mb", `${height - offset}px`);
      } else if (top === 0) {
        root.setProperty("--header-height", `${scrollY + height}px`);
        root.setProperty("--header-mb", `${-scrollY}px`);
      }

      if (top === 0 && scrollY > 0 && scrollY >= downDelay) {
        root.setProperty("--header-inner-position", "fixed");
        root.removeProperty("--header-top");
      } else {
        root.removeProperty("--header-inner-position");
        root.setProperty("--header-top", "0px");
      }
    }

    function update() {
      updateHeader();
      isInitial.current = false;
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return { headerRef, avatarRef };
}

export function Header() {
  const isHomePage = usePathname() === "/";
  const { headerRef, avatarRef } = useHeaderScroll();
  const { previousPathname } = useContext(AppContext);

  return (
    <>
      <AvatarRecorder isHomePage={isHomePage} />
      <header
        className="pointer-events-none relative z-50 flex flex-none flex-col"
        style={{ height: "var(--header-height)", marginBottom: "var(--header-mb)" }}
      >
        {isHomePage ? (
          <>
            <div ref={avatarRef} className="order-last mt-[calc(--spacing(16)-(--spacing(3)))]" />
            {/*
             * La foto del inicio se queda en su sitio: al hacer scroll se va con la página, sin encogerse ni moverse.
             * Va fuera del flujo de la cabecera (cuyo alto cambia con el scroll), a 116 px de su borde superior:
             * justo donde empieza el espacio que reserva el divisor de arriba.
             */}
            <Container className="absolute inset-x-0 top-29 pt-3">
              <div className="w-full">
                {/* Al llegar desde otra página, la foto se desliza: la entrada es solo para la primera carga. */}
                <PageEnter className={cn("relative", previousPathname && "animate-none!")}>
                  <span aria-hidden="true" className="hero-photo-ring size-19" />
                  <Avatar large className="block size-19" />
                  <HeroIdentity />
                </PageEnter>
              </div>
            </Container>
          </>
        ) : null}
        <div ref={headerRef} className="top-0 z-10 h-16 pt-6" style={{ position: cssPosition("--header-position") }}>
          <Container
            className="top-(--header-top,--spacing(6)) w-full"
            style={{ position: cssPosition("--header-inner-position") }}
          >
            <div className="relative flex gap-4">
              <div className="flex flex-1">
                {!isHomePage ? (
                  <AvatarContainer data-avatar-frame="">
                    <Avatar />
                  </AvatarContainer>
                ) : null}
              </div>
              {/* el centro queda libre: ahí flota el menú isla */}
              <div className="flex flex-1 justify-end">
                <div className="pointer-events-auto">
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </Container>
        </div>
      </header>
      {/* la isla siempre está a la vista, también mientras la cabecera se oculta al bajar */}
      <div className="isl-wrap">
        <IslandNavigation />
      </div>
      {isHomePage ? <div className="flex-none" style={{ height: "var(--content-offset)" }} /> : null}
    </>
  );
}
