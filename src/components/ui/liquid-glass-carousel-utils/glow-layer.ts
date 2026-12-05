import * as THREE from "three";

import { GLOW_FOLLOW, GLOW_PEAK, GLOW_REACH, GLOW_WIDTH } from "@/components/ui/liquid-glass-carousel-utils/config";
import { GLOW_FRAGMENT, GLOW_SLOTS, GLOW_VERTEX } from "@/components/ui/liquid-glass-carousel-utils/shaders";
import { at } from "@/components/ui/liquid-glass-carousel-utils/track";

/** Tarjeta que puede proyectar luz: su centro y ancho en px, y su color. */
export interface GlowCard {
  centerX: number;
  width: number;
  color: THREE.Color;
}

export interface GlowLayer {
  mesh: THREE.Mesh;
  /** Intensidad global (0–1): se enciende con la lente durante la entrada. */
  fx: { value: number };
  resize: (width: number, height: number, unit: number) => void;
  /** Coloca una elipse por tarjeta, más intensa cuanto más cerca del centro. */
  update: (cards: readonly GlowCard[], unit: number, gap: number) => void;
  dispose: () => void;
}

/** Fondo con las luces de Warp Carousel arriba y abajo, detrás de las tarjetas. */
export function createGlowLayer(background: THREE.Color, size: THREE.Vector2, unit: number, fx: number): GlowLayer {
  const bg = background.clone().convertLinearToSRGB();
  const uniforms = {
    uSize: { value: size.clone() },
    uBg: { value: new THREE.Vector3(bg.r, bg.g, bg.b) },
    uUnit: { value: unit },
    uHalfH: { value: size.y / 2 },
    uFx: { value: fx },
    uGlowCol: { value: Array.from({ length: GLOW_SLOTS }, () => new THREE.Vector3()) },
    uGlowShape: { value: Array.from({ length: GLOW_SLOTS }, () => new THREE.Vector3()) },
  };
  const material = new THREE.ShaderMaterial({
    uniforms: uniforms as unknown as THREE.ShaderMaterial["uniforms"],
    vertexShader: GLOW_VERTEX,
    fragmentShader: GLOW_FRAGMENT,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  mesh.position.z = -5;
  mesh.scale.set(size.x, size.y, 1);
  mesh.renderOrder = -1;

  return {
    mesh,
    fx: uniforms.uFx,
    resize(width, height, nextUnit) {
      mesh.scale.set(width, height, 1);
      uniforms.uSize.value.set(width, height);
      uniforms.uUnit.value = nextUnit;
      uniforms.uHalfH.value = height / 2;
    },
    update(cards, currentUnit, gap) {
      const lit = [...cards].sort((a, b) => Math.abs(a.centerX) - Math.abs(b.centerX)).slice(0, GLOW_SLOTS);
      for (let k = 0; k < GLOW_SLOTS; k++) {
        const shape = at(uniforms.uGlowShape.value, k);
        const card = lit[k];
        if (!card) {
          shape.set(0, 1, 0);
          continue;
        }
        const reach = GLOW_REACH * (card.width + gap);
        const strength = GLOW_PEAK * Math.exp(-((card.centerX / reach) ** 2));
        shape.set(
          (card.centerX * GLOW_FOLLOW) / currentUnit,
          Math.max(6, (card.width * GLOW_WIDTH) / currentUnit),
          strength,
        );
        const color = card.color.clone().convertLinearToSRGB();
        at(uniforms.uGlowCol.value, k).set(color.r, color.g, color.b);
      }
    },
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
