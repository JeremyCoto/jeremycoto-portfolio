/*
 * Tarjeta para un proyecto que todavía no tiene grabación: el degradado de malla y el aro con número
 * de las tarjetas de Warp Carousel (21st.dev/@louisstudios), pintados en un canvas.
 */

export interface PlaceholderLook {
  /** 42 colores (rejilla de 6 × 7) suavizados con un B-spline. */
  mesh: readonly string[];
  /** Relleno del número, de izquierda a derecha. */
  numeral: readonly [string, string];
  /** Color de las marcas del aro. */
  accent: string;
}

type Rgb = [number, number, number];

function hexToRgb(hex: string): Rgb {
  const n = Number.parseInt(hex.replace("#", "").slice(0, 6), 16);
  return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [0, 0, 0];
}

function rgba([r, g, b]: Rgb, a: number) {
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function bspline(t: number, out: number[]) {
  const it = 1 - t;
  out[0] = (it * it * it) / 6;
  out[1] = (3 * t * t * t - 6 * t * t + 4) / 6;
  out[2] = (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6;
  out[3] = (t * t * t) / 6;
}

/** Degradado de malla de Warp Carousel (paintMesh), con su mismo grano. */
function paintMesh(ctx: CanvasRenderingContext2D, w: number, h: number, mesh: readonly string[]) {
  const grid = Array.from({ length: 42 }, (_, k) =>
    hexToRgb(mesh[Math.min(mesh.length - 1, Math.round((k / 41) * (mesh.length - 1)))] ?? "#000000"),
  );
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const wx = new Float32Array(w * 4);
  const ix = new Int32Array(w * 4);
  const tmp = [0, 0, 0, 0];
  for (let x = 0; x < w; x++) {
    const u = ((x + 0.5) / w) * 5;
    const i = Math.floor(u);
    bspline(u - i, tmp);
    for (let k = 0; k < 4; k++) {
      wx[x * 4 + k] = tmp[k];
      ix[x * 4 + k] = Math.min(5, Math.max(0, i - 1 + k));
    }
  }
  const row = new Float32Array(6 * 3);
  let seed = 1234567;
  for (let y = 0; y < h; y++) {
    const v = ((y + 0.5) / h) * 6;
    const j = Math.floor(v);
    bspline(v - j, tmp);
    row.fill(0);
    for (let k = 0; k < 4; k++) {
      const jj = Math.min(6, Math.max(0, j - 1 + k));
      for (let i = 0; i < 6; i++) {
        const c = grid[jj * 6 + i];
        row[i * 3] += c[0] * tmp[k];
        row[i * 3 + 1] += c[1] * tmp[k];
        row[i * 3 + 2] += c[2] * tmp[k];
      }
    }
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let k = 0; k < 4; k++) {
        const wgt = wx[x * 4 + k];
        const i3 = ix[x * 4 + k] * 3;
        r += row[i3] * wgt;
        g += row[i3 + 1] * wgt;
        b += row[i3 + 2] * wgt;
      }
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const n = (seed / 0x7fffffff - 0.5) * 1.6;
      const o = (y * w + x) * 4;
      d[o] = r + n;
      d[o + 1] = g + n;
      d[o + 2] = b + n;
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

/** Lienzo de `width` px con la proporción de la tarjeta: degradado, aro y número centrado. */
export function paintPlaceholderCard(
  width: number,
  aspect: number,
  look: PlaceholderLook,
  value: string,
  font: string,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(width / aspect);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const w = canvas.width;
  const h = canvas.height;
  paintMesh(ctx, w, h, look.mesh);

  // medidas de la tarjeta original (256 de ancho), escaladas
  const k = w / 256;
  const cx = w / 2;
  const cy = h / 2;
  const accent = hexToRgb(look.accent);
  for (let i = 0; i < 132; i++) {
    const a = (i / 132) * Math.PI * 2 - Math.PI / 2;
    const seedLen = 0.5 + 0.5 * Math.sin(i * 12.9898) * Math.sin(i * 4.1414 + 1.3);
    const top = 0.5 + 0.5 * Math.cos(a + Math.PI / 2);
    const len = (4 + 4.5 * Math.abs(seedLen) + 2 * top) * k;
    const r1 = 68 * k;
    ctx.strokeStyle = rgba(accent, 0.22 + 0.5 * top * top);
    ctx.lineWidth = (1 + 0.7 * top) * k;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * (r1 + len), cy + Math.sin(a) * (r1 + len));
    ctx.stroke();
  }

  // número fino con degradado, de 50 px de altura de mayúscula en la tarjeta original
  ctx.font = `300 100px ${font}`;
  const ascent = ctx.measureText("0").actualBoundingBoxAscent || 71;
  const size = ((50 * k) / ascent) * 100;
  ctx.font = `300 ${size}px ${font}`;
  ctx.textBaseline = "alphabetic";
  const vw = ctx.measureText(value).width;
  const x0 = cx - vw / 2;
  const grad = ctx.createLinearGradient(x0, 0, x0 + vw, 0);
  grad.addColorStop(0, look.numeral[0]);
  grad.addColorStop(1, look.numeral[1]);
  ctx.save();
  ctx.shadowColor = rgba(hexToRgb(look.numeral[1]), 0.35);
  ctx.shadowBlur = 10 * k;
  ctx.fillStyle = grad;
  ctx.fillText(value, x0, cy + 25 * k);
  ctx.restore();
  return canvas;
}

/** Máscara de esquinas redondeadas (canal verde) para las tarjetas. */
export function paintRoundedMask(width: number, aspect: number, radius: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(width / aspect);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, radius * canvas.width);
  ctx.fill();
  return canvas;
}
