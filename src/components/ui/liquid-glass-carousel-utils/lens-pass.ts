import * as THREE from "three";

import { LENS, LENS_FX_KEYS } from "@/components/ui/liquid-glass-carousel-utils/config";
import { LENS_FRAGMENT, LENS_VERTEX } from "@/components/ui/liquid-glass-carousel-utils/shaders";

export interface LensPass {
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  /** Fuerza de los efectos del borde (0–1): baja al enfocar y sube en la entrada. */
  setFx: (fx: number) => void;
  /** Tiempo y giro de la lente en cada fotograma. */
  tick: (aspect: number, nowMs: number) => void;
  resize: (width: number, height: number, scale: number) => void;
  dispose: () => void;
}

interface LensOptions {
  texture: THREE.Texture;
  /** Tamaño del destino en px reales. */
  width: number;
  height: number;
  /** Escala de la lente respecto al original (crece con la tarjeta). */
  scale: number;
  reduced: boolean;
  background: THREE.Color;
}

const degrees = (value: number) => (value * Math.PI) / 180;

/** Pase de pantalla completa con la lente de Liquid Glass Carousel. */
export function createLensPass({ texture, width, height, scale, reduced, background }: LensOptions): LensPass {
  // el brillo blanco de la lente se pensó para fondo blanco; en tema oscuro aclararía todo el panel
  const lightness = background.clone().convertLinearToSRGB().getHSL({ h: 0, s: 0, l: 0 }).l;
  const uniforms = {
    uTex: { value: texture },
    uRes: { value: new THREE.Vector2(width, height) },
    uCenter: { value: new THREE.Vector2(LENS.posX, LENS.posY) },
    uSizeX: { value: LENS.sizeX * scale },
    uSizeY: { value: LENS.sizeY * scale },
    uShape: { value: 0 },
    uSquareRound: { value: 0 },
    uRotation: { value: 0 },
    uAspect: { value: width / height },
    uZoom: { value: LENS.zoom },
    uDispersion: { value: LENS.dispersion },
    uBlur: { value: LENS.blur },
    uGlow: { value: LENS.glow },
    uWhiteGlow: { value: LENS.whiteGlow * lightness },
    uNovaSize: { value: LENS.novaSize },
    uBlueRing: { value: LENS.blueRing },
    uRingRadius: { value: LENS.ringRadius },
    uRingWidth: { value: LENS.ringWidth },
    uShimmer: { value: reduced || !LENS.shimmer ? 0 : 1 },
    uShimmerFreq: { value: LENS.shimmerFreq },
    uShimmerSpeed: { value: LENS.shimmerSpeed },
    uShimmerDepth: { value: LENS.shimmerDepth },
    uTime: { value: 0 },
    uRimStart: { value: LENS.rimStart },
    uRimTangential: { value: LENS.rimTangential },
    uRimInward: { value: LENS.rimInward },
    uRimFreq1: { value: LENS.rimFreq1 },
    uRimFreq2: { value: LENS.rimFreq2 },
    uBlueColor: { value: new THREE.Color(LENS.blueColor) },
    uRimLine: { value: LENS.rimLine },
    uRimLinePos: { value: LENS.rimLinePos },
    uRimLineWidth: { value: LENS.rimLineWidth },
    uVignette: { value: LENS.vignette },
    uVignetteSize: { value: LENS.vignetteSize },
    uSamples: { value: LENS.samples },
  };
  // valores completos de los efectos que se atenúan
  const full = Object.fromEntries(LENS_FX_KEYS.map((key) => [key, uniforms[key].value])) as Record<
    (typeof LENS_FX_KEYS)[number],
    number
  >;

  const material = new THREE.ShaderMaterial({
    uniforms: uniforms as unknown as THREE.ShaderMaterial["uniforms"],
    vertexShader: LENS_VERTEX,
    fragmentShader: LENS_FRAGMENT,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  const scene = new THREE.Scene();
  scene.add(quad);

  return {
    scene,
    camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    setFx(fx) {
      for (const key of LENS_FX_KEYS) uniforms[key].value = full[key] * fx;
    },
    tick(aspect, nowMs) {
      uniforms.uAspect.value = aspect;
      uniforms.uTime.value = nowMs * 0.001;
      uniforms.uRotation.value = degrees(LENS.rotation) + degrees(LENS.spin) * (nowMs * 0.001);
    },
    resize(nextWidth, nextHeight, nextScale) {
      uniforms.uRes.value.set(nextWidth, nextHeight);
      uniforms.uSizeX.value = LENS.sizeX * nextScale;
      uniforms.uSizeY.value = LENS.sizeY * nextScale;
    },
    dispose() {
      quad.geometry.dispose();
      material.dispose();
    },
  };
}
