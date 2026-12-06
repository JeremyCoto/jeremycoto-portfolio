import { gsap } from "gsap";
import * as THREE from "three";

import { createAutoplay } from "@/components/ui/liquid-glass-carousel-utils/autoplay";
import {
  CLICK_SLOP,
  ENTRY,
  FLICK_IDLE_MS,
  FOCUS,
  LIQUID_PANEL_RATIO,
  MOTION,
  REPEATS,
  TOUCH_CLICK_SLOP,
  WARP,
  WARP_CARD_ASPECT,
} from "@/components/ui/liquid-glass-carousel-utils/config";
import {
  createSource,
  cssColor,
  disposeSources,
  playVideos,
  type CarouselSlide,
  type Source,
} from "@/components/ui/liquid-glass-carousel-utils/media";
import { paintRoundedMask } from "@/components/ui/liquid-glass-carousel-utils/placeholder-card";
import { createGlowLayer } from "@/components/ui/liquid-glass-carousel-utils/glow-layer";
import { createLensPass } from "@/components/ui/liquid-glass-carousel-utils/lens-pass";
import {
  createCardPool,
  createPixelCamera,
  createRenderer,
  disposeCardPool,
  resizePixelCamera,
} from "@/components/ui/liquid-glass-carousel-utils/scene";
import {
  closeFocusTimeline,
  entryTimeline,
  openFocusTimeline,
} from "@/components/ui/liquid-glass-carousel-utils/timelines";
import {
  at,
  buildTrack,
  cardHeight,
  centerForIndex as trackCenterFor,
  centerIndex as trackCenterIndex,
  entryOffset,
  nearestIndex as trackNearest,
  rankByGaps,
  slotCenter,
  stageUnit,
  wheelShift,
  wrappedDelta,
} from "@/components/ui/liquid-glass-carousel-utils/track";
import { createViewCursor } from "@/components/ui/liquid-glass-carousel-utils/view-cursor";

/*
 * Motor de Liquid Glass Carousel (21st.dev/@harshjadhavconnect): fila infinita, lente, arrastre con inercia,
 * enfoque y entrada, con los mismos valores. Cambios para el portafolio:
 * - Tamaño de tarjeta de Warp Carousel (320 de alto en un escenario de 720 × 440) y esquinas redondeadas.
 * - Luces de Warp arriba y abajo, que siguen a la tarjeta del centro con el color de cada proyecto.
 * - Una tarjeta puede ser vídeo en bucle (con portada mientras carga) o un lienzo pintado.
 * - Fondo con el color del tema y color real en pantalla.
 */

export type { CarouselSlide } from "@/components/ui/liquid-glass-carousel-utils/media";

export interface CarouselOptions {
  items: CarouselSlide[];
  gap: number;
  background: string;
  entry: boolean;
  onActiveChange: (index: number) => void;
  onFocusChange: (open: boolean) => void;
  onEntryDone: (done: boolean) => void;
}

export type LiquidGlassCarouselHandle = {
  closeFocus: () => void;
  next: () => void;
  previous: () => void;
  destroy: () => void;
};

type PanelRect = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  poolIdx: number;
  srcIndex: number;
  centerX: number;
  width: number;
};

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function createCarousel(
  mount: HTMLElement,
  cursorElement: HTMLElement | null,
  options: CarouselOptions,
): LiquidGlassCarouselHandle | null {
  const reduced = prefersReducedMotion();
  const entryOn = options.entry && !reduced;
  const items = options.items;
  if (items.length === 0) return null;

  let W = Math.max(1, mount.clientWidth);
  let H = Math.max(1, mount.clientHeight);
  const unitFor = () => stageUnit(W, H);
  let PANEL_H = cardHeight(W, H);
  const GAP = options.gap;
  const EASE = reduced ? MOTION.easeReduced : MOTION.ease;
  const SNAP_EASE = reduced ? MOTION.snapEaseReduced : MOTION.snapEase;

  const background = cssColor(options.background);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const created = createRenderer(mount, W, H, background, dpr);
  if (!created) return null;
  const renderer = created;
  const scene = new THREE.Scene();
  const camera = createPixelCamera(W, H);

  // luces de arriba y abajo, detrás de todo
  const glow = createGlowLayer(background, new THREE.Vector2(W, H), unitFor(), entryOn ? 0 : 1);
  scene.add(glow.mesh);

  const roundTex = new THREE.CanvasTexture(paintRoundedMask(512, WARP_CARD_ASPECT, WARP.radius));

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin("anonymous");
  // las tarjetas repetidas (mismo objeto) comparten vídeo y textura: un solo decodificado por proyecto
  const unique = new Map<CarouselSlide, Source>();
  const sources: Source[] = items.map((slide) => {
    const shared = unique.get(slide);
    if (shared) return shared;
    const source = createSource(slide, {
      renderer,
      loader,
      reduced,
      paintWidth: (aspect) => Math.round(Math.min(1024, PANEL_H * aspect * dpr)),
      isDisposed: () => disposed,
      onReady: () => {
        recomputeTotal();
        if (!userInteracted) {
          scroll = centerForIndex(0);
          target = scroll;
        }
      },
    });
    unique.set(slide, source);
    return source;
  });
  const uniqueSources = [...unique.values()];

  let track = buildTrack([], 0, GAP);
  function recomputeTotal() {
    track = buildTrack(
      sources.map((s) => s.aspect),
      PANEL_H,
      GAP,
    );
  }
  recomputeTotal();
  const centerForIndex = (index: number) => trackCenterFor(track, index);
  const nearestIndex = (value: number) => trackNearest(track, value);
  const centerIndex = (value: number) => trackCenterIndex(track, value);

  let lastCenter = -1;
  const pool = createCardPool(scene, sources.length, REPEATS, roundTex);

  let disposed = false;
  let scroll = centerForIndex(0);
  let target = scroll;
  let userInteracted = false;
  let velocity = 0;
  let prevScroll = 0;
  let scrollEnergy = 0;
  let pendingFocus: { srcIndex: number } | null = null;
  let lastInput = performance.now();
  let snapped = false;

  const rt = new THREE.WebGLRenderTarget(W * dpr, H * dpr);
  rt.texture.colorSpace = THREE.SRGBColorSpace;
  const lensScale = () => PANEL_H / (H * LIQUID_PANEL_RATIO);
  const lens = createLensPass({
    texture: rt.texture,
    width: W * dpr,
    height: H * dpr,
    scale: lensScale(),
    reduced,
    background,
  });

  const focusState = {
    active: false,
    srcIndex: -1,
    poolIdx: -1,
    lensFx: entryOn ? 0 : 1,
    anim: null as gsap.core.Timeline | null,
  };
  const drop = new Array<number>(REPEATS * sources.length).fill(0);
  let focusScale = 1;
  const focusScaleRef = {
    get: () => focusScale,
    set: (value: number) => {
      focusScale = value;
    },
  };
  const lastCenterX: Array<number | undefined> = new Array(REPEATS * sources.length);
  const pEntry = new Array<number>(REPEATS * sources.length).fill(entryOn ? 0 : 1);
  let entryActive = entryOn;
  let entrySettled = false;
  const growArr = new Array<number>(REPEATS * sources.length).fill(entryOn ? 0 : 1);
  let entryAnim: gsap.core.Timeline | null = null;

  let panelRects: PanelRect[] = [];
  let centeredPanel: {
    srcIndex: number;
    centerX: number;
    wPx: number;
    h: number;
    poolIdx: number;
  } | null = null;

  function layout() {
    panelRects = [];
    centeredPanel = null;
    let centeredDist = Infinity;
    const half = W / 2;
    const buffer = PANEL_H;
    pool.forEach((p, poolIdx) => {
      const rep = Math.floor(poolIdx / sources.length);
      const i = p.srcIndex;
      const src = at(sources, i);
      const totalWidth = track.total;
      let x = slotCenter(track, i) - scroll;
      x = ((x % totalWidth) + totalWidth) % totalWidth;
      x += (rep - Math.floor(REPEATS / 2)) * totalWidth;
      if (x > half + totalWidth) x -= totalWidth * REPEATS;

      const centerX = x;
      const inEntry = entryActive || entrySettled;
      if (!inEntry && (centerX < -half - buffer || centerX > half + buffer)) {
        p.mesh.visible = false;
        lastCenterX[poolIdx] = undefined;
        return;
      }
      lastCenterX[poolIdx] = centerX;

      const shrink = 1 - 0.25 * scrollEnergy;
      const h = PANEL_H * shrink;
      const wPx = src.aspect * PANEL_H * shrink;

      if (src.tex && p.boundTex !== src.tex) {
        p.mat.map = src.tex;
        p.mat.color.set(0xffffff);
        p.mat.needsUpdate = true;
        p.boundTex = src.tex;
      }

      let y = 0;
      const isFocused = focusState.active && focusState.poolIdx === poolIdx;
      const d = drop[poolIdx] || 0;
      let drawW = wPx;
      let drawH = h;
      if (isFocused) {
        drawW = wPx * focusScale;
        drawH = h * focusScale;
      } else if (d > 0) {
        y = -d * H * FOCUS.dropDist;
      }

      p.mesh.visible = true;
      let finalX = centerX;
      let finalY = y;
      let finalW = drawW;
      let finalH = drawH;
      if (entryActive || entrySettled) {
        const pe = pEntry[poolIdx] || 0;
        const g = growArr[poolIdx] || 0;
        const curH = ENTRY.startH + (drawH - ENTRY.startH) * g;
        finalH = curH;
        finalW = curH * src.aspect;

        const N = sources.length;
        const midRep = Math.floor(REPEATS / 2);
        if (rep !== midRep) {
          p.mesh.visible = false;
          lastCenterX[poolIdx] = undefined;
          return;
        }
        // cada tarjeta mide lo que ha crecido hasta ahora
        const grownWidth = (s: number) =>
          at(sources, s).aspect * (ENTRY.startH + (PANEL_H - ENTRY.startH) * (growArr[midRep * N + s] || 0));
        const cSrc = centerIndex(scroll);
        const off = entryOffset(wrappedDelta(i, cSrc, N), cSrc, N, grownWidth, GAP);
        finalX = off;
        if (finalX < -half - buffer || finalX > half + buffer) {
          p.mesh.visible = false;
          lastCenterX[poolIdx] = undefined;
          return;
        }
        const below = -H * ENTRY.fromBelow;
        finalY = below + (y - below) * pe;
      }

      p.mesh.position.set(finalX, finalY, 0);
      p.mesh.scale.set(finalW, finalH, 1);

      const sx = centerX + W / 2;
      const sy = H / 2 - y;
      panelRects.push({
        left: sx - drawW / 2,
        right: sx + drawW / 2,
        top: sy - drawH / 2,
        bottom: sy + drawH / 2,
        poolIdx,
        srcIndex: i,
        centerX: inEntry ? finalX : centerX,
        width: inEntry ? finalW : drawW,
      });

      if (Math.abs(centerX) < centeredDist) {
        centeredDist = Math.abs(centerX);
        centeredPanel = { srcIndex: i, centerX, wPx, h, poolIdx };
      }
    });
  }

  /** Luces: las tarjetas visibles (no las que caen al enfocar) proyectan su elipse. */
  function updateGlow() {
    glow.update(
      panelRects
        .filter((r) => (drop[r.poolIdx] || 0) < 0.5)
        .map((r) => ({ centerX: r.centerX, width: r.width, color: at(sources, r.srcIndex).glow })),
      unitFor(),
      GAP,
    );
  }

  function panelAtPointer(px: number, py: number) {
    for (const r of panelRects) {
      if (px >= r.left && px <= r.right && py >= r.top && py <= r.bottom) return r;
    }
    return null;
  }

  function localPoint(e: { clientX: number; clientY: number }) {
    const rect = renderer.domElement.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  const el = renderer.domElement;
  let dragging = false;
  let dragPointerId: number | null = null;
  let dragLastX = 0;
  let dragDist = 0;
  let dragVel = 0;
  let dragMoveT = 0;
  let suppressClick = false;
  let dragPointerType = "mouse";
  let lastPointerX = Number.NaN;
  let lastPointerY = Number.NaN;
  let pointerInside = false;
  let lastPointerType = "mouse";

  const viewCursor = createViewCursor(cursorElement);

  let overPanel = false;
  let hoverPanel = false;
  let cursorNow = "";
  function setCursor(v: string) {
    if (v === cursorNow) return;
    cursorNow = v;
    el.style.cursor = v;
  }

  function updateCursor() {
    if (focusState.active || entryActive || entrySettled) return setCursor("");
    if (dragging) return setCursor("grabbing");
    if (!hoverPanel) return setCursor("");
    return setCursor("grab");
  }

  function setHover(on: boolean) {
    hoverPanel = on;
    setView(on);
  }

  function refreshHover() {
    if (!pointerInside || lastPointerType !== "mouse") return;
    if (!Number.isFinite(lastPointerX)) return;
    if (focusState.active) {
      setHover(false);
      return;
    }
    setHover(panelAtPointer(lastPointerX, lastPointerY) !== null);
  }

  function setView(on: boolean) {
    if (entryActive || entrySettled) on = false;
    if (dragging) on = false;
    if (on === overPanel) {
      updateCursor();
      return;
    }
    overPanel = on;
    updateCursor();
    viewCursor.show(on);
  }

  function inputLocked() {
    return focusState.active || entryActive || entrySettled;
  }

  function onWheel(e: WheelEvent) {
    e.preventDefault();
    if (inputLocked()) return;
    userInteracted = true;
    pendingFocus = null;
    target += wheelShift(e.deltaX, e.deltaY) * MOTION.wheel;
    lastInput = performance.now();
    snapped = false;
  }

  function onPointerDown(e: PointerEvent) {
    suppressClick = false;
    if (inputLocked()) return;
    if (dragging) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragging = true;
    dragPointerId = e.pointerId;
    dragPointerType = e.pointerType || "mouse";
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* la captura es opcional */
    }
    const p = localPoint(e);
    dragLastX = p.x;
    lastPointerX = p.x;
    lastPointerY = p.y;
    dragDist = 0;
    dragVel = 0;
    dragMoveT = performance.now();
    setView(false);
    velocity = 0;
    pendingFocus = null;
    userInteracted = true;
    snapped = false;
    lastInput = dragMoveT;
  }

  function onPointerMove(e: PointerEvent) {
    const p = localPoint(e);
    if (dragging && e.pointerId === dragPointerId) {
      const sens = dragPointerType === "mouse" ? MOTION.drag : MOTION.touchDrag;
      const dx = p.x - dragLastX;
      dragLastX = p.x;
      dragDist += Math.abs(dx);
      target -= dx * sens;
      dragVel = dragVel * 0.6 + -dx * sens * 0.4;
      dragMoveT = performance.now();
      lastInput = dragMoveT;
      snapped = false;
    }
    lastPointerX = p.x;
    lastPointerY = p.y;
    lastPointerType = e.pointerType || "mouse";
    pointerInside = true;
    if (e.pointerType !== "mouse") return;
    viewCursor.move(p.x, p.y);
    if (focusState.active) {
      setHover(false);
      return;
    }
    setHover(panelAtPointer(p.x, p.y) !== null);
  }

  function onPointerUp(e?: PointerEvent) {
    if (!dragging) return;
    if (e && dragPointerId !== null && e.pointerId !== dragPointerId) return;
    dragging = false;
    if (dragPointerId !== null) {
      try {
        el.releasePointerCapture(dragPointerId);
      } catch {
        /* ya liberada */
      }
      dragPointerId = null;
    }
    velocity = performance.now() - dragMoveT > FLICK_IDLE_MS ? 0 : dragVel;
    dragVel = 0;
    lastInput = performance.now();
    snapped = false;
    suppressClick = dragDist > (dragPointerType === "mouse" ? CLICK_SLOP : TOUCH_CLICK_SLOP);
    if (dragPointerType === "mouse") {
      setHover(panelAtPointer(lastPointerX, lastPointerY) !== null);
    } else {
      updateCursor();
    }
  }

  function onEnter(e: PointerEvent) {
    pointerInside = true;
    lastPointerType = e.pointerType || "mouse";
  }
  function onLeave() {
    pointerInside = false;
    setHover(false);
  }

  function onClick(e: MouseEvent) {
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    if (inputLocked()) return;
    const p = localPoint(e);
    const hit = panelAtPointer(p.x, p.y);
    if (!hit) return;
    if (centeredPanel && hit.poolIdx === centeredPanel.poolIdx) {
      pendingFocus = null;
      openFocus();
      return;
    }
    userInteracted = true;
    velocity = 0;
    target = centerForIndex(nearestIndex(scroll + hit.centerX));
    snapped = true;
    pendingFocus = { srcIndex: hit.srcIndex };
    setView(false);
  }

  function openFocus() {
    if (focusState.active || !centeredPanel) return;
    const src = sources[centeredPanel.srcIndex];
    if (!src?.tex) return;

    focusState.active = true;
    focusState.srcIndex = centeredPanel.srcIndex;
    const focusPoolIdx = centeredPanel.poolIdx;
    focusState.poolIdx = focusPoolIdx;
    target = centerForIndex(nearestIndex(scroll));

    const focusX = lastCenterX[focusPoolIdx] || 0;
    const others = pool
      .map((_, idx) => ({ idx, x: lastCenterX[idx] }))
      .filter((o) => o.idx !== focusPoolIdx && o.x !== undefined)
      .map((o) => ({ idx: o.idx, dist: Math.abs((o.x ?? 0) - focusX) }))
      .sort((a, b) => a.dist - b.dist);
    const ranked = rankByGaps(others, true);

    if (focusState.anim) focusState.anim.kill();
    focusState.anim = openFocusTimeline({ lens: focusState, scale: focusScaleRef, drop, ranked });
    setView(false);
    options.onFocusChange(true);
  }

  function closeFocus() {
    if (!focusState.active) return;
    if (focusState.anim) focusState.anim.kill();

    const focusX = lastCenterX[focusState.poolIdx] || 0;
    const others = pool
      .map((_, idx) => ({ idx, x: lastCenterX[idx] }))
      .filter((o) => o.x !== undefined && (drop[o.idx] || 0) > 0)
      .map((o) => ({ idx: o.idx, dist: Math.abs((o.x ?? 0) - focusX) }))
      .sort((a, b) => b.dist - a.dist);
    const ranked = rankByGaps(others, false);

    options.onFocusChange(false);
    focusState.anim = closeFocusTimeline({
      lens: focusState,
      scale: focusScaleRef,
      drop,
      ranked,
      onComplete: () => {
        focusState.active = false;
        focusState.srcIndex = -1;
        updateCursor();
      },
    });
  }

  function playEntry() {
    if (!entryOn) {
      options.onEntryDone(true);
      return;
    }
    if (entryAnim) entryAnim.kill();
    pEntry.fill(0);
    entryActive = true;
    entrySettled = false;
    options.onEntryDone(false);
    growArr.fill(0);
    focusState.lensFx = 0;
    glow.fx.value = 0;
    target = centerForIndex(nearestIndex(scroll));
    scroll = target;
    velocity = 0;
    snapped = true;
    layout();
    const visibleIdx = lastCenterX.flatMap((x, k) => (x === undefined ? [] : [k]));
    const center = centerIndex(scroll);
    const count = sources.length;
    const midRep = Math.floor(REPEATS / 2);
    const growing = visibleIdx
      .filter((k) => Math.floor(k / count) === midRep)
      .map((k) => ({ idx: k, rank: Math.abs(wrappedDelta(k % count, center, count)) }));
    entryAnim = entryTimeline({
      visible: visibleIdx,
      growing,
      rise: pEntry,
      grow: growArr,
      lens: focusState,
      glow: glow.fx,
      onRisen: () => {
        entryActive = false;
        entrySettled = true;
      },
      onDone: () => {
        entrySettled = false;
        growArr.fill(1);
        options.onEntryDone(true);
        updateCursor();
      },
    });
  }

  function step(direction: number) {
    if (inputLocked()) return;
    userInteracted = true;
    velocity = 0;
    pendingFocus = null;
    target = centerForIndex(nearestIndex(scroll) + direction);
    snapped = true;
    lastInput = performance.now();
  }

  el.addEventListener("wheel", onWheel, { passive: false });
  el.addEventListener("pointerdown", onPointerDown);
  el.addEventListener("pointermove", onPointerMove);
  el.addEventListener("pointerup", onPointerUp);
  el.addEventListener("pointercancel", onPointerUp);
  el.addEventListener("pointerenter", onEnter);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("click", onClick);

  let raf = 0;
  let running = true;
  let visible = true;

  // avance automático, con el mismo deslizamiento que al pulsar una flecha
  const autoplay = createAutoplay(performance.now());
  function advanceIfDue(now: number) {
    const hovering = pointerInside && lastPointerType === "mouse";
    const paused = reduced || inputLocked() || dragging || pendingFocus !== null || hovering;
    if (autoplay.due({ now, lastInput, paused, distance: target - scroll, velocity })) step(1);
  }

  function tick() {
    if (!running) return;
    if (!visible || document.hidden) {
      raf = 0;
      playVideos(uniqueSources, false);
      return;
    }
    if (!dragging) {
      target += velocity;
      velocity *= MOTION.friction;
      if (Math.abs(velocity) < 0.05) velocity = 0;
      if (!snapped && !focusState.active && performance.now() - lastInput > MOTION.snapIdleMs) {
        target = centerForIndex(nearestIndex(scroll));
        snapped = true;
      }
    }
    const follow =
      dragging && dragPointerType !== "mouse" ? MOTION.touchEase : snapped && !pendingFocus ? SNAP_EASE : EASE;
    scroll += (target - scroll) * follow;
    advanceIfDue(performance.now());

    const ci = centerIndex(scroll);
    if (ci !== lastCenter) {
      lastCenter = ci;
      options.onActiveChange(ci);
    }

    const rawSpeed = scroll - prevScroll;
    prevScroll = scroll;
    const norm = Math.min(1, Math.abs(rawSpeed) / Math.max(1, MOTION.shrinkMax));
    const k = norm > scrollEnergy ? MOTION.shrinkAttack : MOTION.shrinkDecay;
    scrollEnergy += (norm - scrollEnergy) * k;

    layout();
    updateGlow();
    refreshHover();

    if (pendingFocus && !focusState.active) {
      if (Math.abs(target - scroll) < 0.5) {
        const pf = pendingFocus;
        pendingFocus = null;
        if (centeredPanel && centeredPanel.srcIndex === pf.srcIndex) openFocus();
      }
    }

    lens.tick(W / H, performance.now());
    lens.setFx(focusState.lensFx);

    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(lens.scene, lens.camera);
    raf = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!running || raf) return;
    // al volver a la pestaña, la tarjeta actual cuenta su tiempo desde cero
    autoplay.restart(performance.now());
    playVideos(uniqueSources, true);
    raf = requestAnimationFrame(tick);
  }

  startLoop();
  if (entryOn) playEntry();
  else options.onEntryDone(true);

  function onResize() {
    W = Math.max(1, mount.clientWidth);
    H = Math.max(1, mount.clientHeight);
    PANEL_H = cardHeight(W, H);
    recomputeTotal();
    renderer.setSize(W, H);
    resizePixelCamera(camera, W, H);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(ratio);
    rt.setSize(W * ratio, H * ratio);
    lens.resize(W * ratio, H * ratio, lensScale());
    glow.resize(W, H, unitFor());
    if (!userInteracted) {
      scroll = centerForIndex(0);
      target = scroll;
    }
  }

  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(mount);
  const intersection = new IntersectionObserver(([entry]) => {
    const box = entry?.boundingClientRect;
    if (!box || (box.width === 0 && box.height === 0)) return;
    visible = entry?.isIntersecting ?? true;
    if (visible) startLoop();
  });
  intersection.observe(mount);
  const onVisibility = () => {
    if (!document.hidden) startLoop();
  };
  document.addEventListener("visibilitychange", onVisibility);

  function destroy() {
    running = false;
    disposed = true;
    cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    intersection.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    el.removeEventListener("wheel", onWheel);
    el.removeEventListener("pointerdown", onPointerDown);
    el.removeEventListener("pointermove", onPointerMove);
    el.removeEventListener("pointerup", onPointerUp);
    el.removeEventListener("pointercancel", onPointerUp);
    el.removeEventListener("pointerenter", onEnter);
    el.removeEventListener("pointerleave", onLeave);
    el.removeEventListener("click", onClick);
    if (focusState.anim) focusState.anim.kill();
    if (entryAnim) entryAnim.kill();
    gsap.killTweensOf(glow.fx);
    viewCursor.dispose();
    disposeSources(uniqueSources);
    renderer.dispose();
    rt.dispose();
    roundTex.dispose();
    glow.dispose();
    lens.dispose();
    disposeCardPool(pool);
    if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
  }

  return {
    closeFocus,
    next: () => step(1),
    previous: () => step(-1),
    destroy,
  };
}
