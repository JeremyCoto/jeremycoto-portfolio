import * as THREE from "three";

import { PORTRAIT_ASPECT } from "@/components/ui/liquid-glass-carousel-utils/config";

/** Una tarjeta del carrusel. */
export interface CarouselSlide {
  title: string;
  /** Ancho / alto. Se mide de la imagen si falta. */
  aspect?: number;
  /** Imagen; con `video`, es la portada. */
  src?: string;
  /** Vídeo sin audio en bucle, recortado para llenar la tarjeta. */
  video?: string;
  /** Lienzo de la tarjeta para un proyecto sin grabación. */
  paint?: (width: number) => HTMLCanvasElement;
  /** Color de las luces mientras la tarjeta está al centro. */
  glow?: string;
}

/** Textura y medidas de una tarjeta, que se completan al cargar. */
export interface Source {
  tex: THREE.Texture | null;
  aspect: number;
  video: HTMLVideoElement | null;
  glow: THREE.Color;
}

interface SourceContext {
  renderer: THREE.WebGLRenderer;
  loader: THREE.TextureLoader;
  /** Con movimiento reducido no se reproduce el vídeo: queda la portada. */
  reduced: boolean;
  /** Ancho en px del lienzo de `paint`. */
  paintWidth: (aspect: number) => number;
  isDisposed: () => boolean;
  /** Avisa cuando cambian la textura o la proporción. */
  onReady: () => void;
}

const DEFAULT_GLOW = "#12b0e8";

/** Cualquier color CSS (incluido oklch) como THREE.Color, leído por el navegador. */
export function cssColor(value: string, fallback = "#ffffff"): THREE.Color {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return new THREE.Color(fallback);
  ctx.fillStyle = fallback;
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
}

/** Recorta la textura para llenar la tarjeta sin deformarla (como object-fit: cover). */
export function coverTexture(tex: THREE.Texture, mediaAspect: number, cardAspect: number) {
  if (!mediaAspect || !cardAspect) return;
  if (mediaAspect > cardAspect) {
    tex.repeat.set(cardAspect / mediaAspect, 1);
    tex.offset.set((1 - tex.repeat.x) / 2, 0);
  } else {
    tex.repeat.set(1, mediaAspect / cardAspect);
    tex.offset.set(0, (1 - tex.repeat.y) / 2);
  }
}

function prepareImage(tex: THREE.Texture, renderer: THREE.WebGLRenderer) {
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.colorSpace = THREE.SRGBColorSpace;
}

function createVideo(src: string): HTMLVideoElement {
  const video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "auto";
  video.disablePictureInPicture = true;
  video.crossOrigin = "anonymous";
  video.setAttribute("aria-hidden", "true");
  video.src = src;
  return video;
}

/** Prepara una tarjeta: lienzo al instante, portada al cargar y, después, el vídeo en su lugar. */
export function createSource(slide: CarouselSlide, ctx: SourceContext): Source {
  const locked = slide.aspect != null;
  const source: Source = {
    tex: null,
    aspect: slide.aspect || PORTRAIT_ASPECT,
    video: null,
    glow: cssColor(slide.glow ?? DEFAULT_GLOW),
  };

  if (slide.paint) {
    const tex = new THREE.CanvasTexture(slide.paint(ctx.paintWidth(source.aspect)));
    prepareImage(tex, ctx.renderer);
    source.tex = tex;
  }

  if (slide.src) {
    ctx.loader.load(slide.src, (tex) => {
      // si el vídeo ya está listo, la portada sobra
      if (ctx.isDisposed() || source.tex instanceof THREE.VideoTexture) return tex.dispose();
      prepareImage(tex, ctx.renderer);
      const image = tex.image as { width: number; height: number } | undefined;
      const ratio = image ? image.width / image.height : source.aspect;
      if (locked) coverTexture(tex, ratio, source.aspect);
      else source.aspect = ratio;
      source.tex?.dispose();
      source.tex = tex;
      ctx.onReady();
    });
  }

  if (slide.video && !ctx.reduced) {
    const video = createVideo(slide.video);
    video.addEventListener(
      "loadeddata",
      () => {
        if (ctx.isDisposed()) return;
        const tex = new THREE.VideoTexture(video);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        coverTexture(tex, video.videoWidth / video.videoHeight, source.aspect);
        source.tex?.dispose();
        source.tex = tex;
        ctx.onReady();
      },
      { once: true },
    );
    source.video = video;
  }

  return source;
}

export function playVideos(sources: readonly Source[], playing: boolean) {
  for (const { video } of sources) {
    if (!video) continue;
    // el navegador puede bloquear la reproducción automática: en ese caso queda la portada
    if (playing) video.play().catch(() => {});
    else video.pause();
  }
}

export function disposeSources(sources: readonly Source[]) {
  for (const source of sources) {
    source.tex?.dispose();
    if (!source.video) continue;
    source.video.pause();
    source.video.removeAttribute("src");
    source.video.load();
  }
}
