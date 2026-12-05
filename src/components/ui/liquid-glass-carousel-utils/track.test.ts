import { describe, expect, it } from "vitest";

import {
  buildTrack,
  cardHeight,
  centerForIndex,
  centerIndex,
  entryOffset,
  nearestIndex,
  rankByGaps,
  slotCenter,
  wheelShift,
  wrappedDelta,
} from "@/components/ui/liquid-glass-carousel-utils/track";

// tres tarjetas de 0,8 × 100 px con 10 px de separación: huecos de 90 px, vuelta de 270 px
const track = buildTrack([0.8, 0.8, 0.8], 100, 10);

describe("carousel track", () => {
  it("lays slots end to end", () => {
    expect(track.offsets).toEqual([0, 90, 180]);
    expect(track.total).toBe(270);
  });

  it("centres each card without the trailing gap", () => {
    expect(slotCenter(track, 0)).toBe(40);
    expect(slotCenter(track, 2)).toBe(220);
  });

  it("keeps counting across loops in both directions", () => {
    expect(centerForIndex(track, 3)).toBe(40 + 270);
    expect(centerForIndex(track, -1)).toBe(220 - 270);
  });

  it("finds the nearest card and its loop", () => {
    expect(nearestIndex(track, 40)).toBe(0);
    expect(nearestIndex(track, 40 + 270 * 2 + 30)).toBe(6);
    expect(nearestIndex(track, -40)).toBe(-1);
    expect(centerIndex(track, -40)).toBe(2);
  });

  it("stays at the first card while nothing has a width", () => {
    const empty = buildTrack([0.8], 0, 0);
    expect(nearestIndex(empty, 500)).toBe(0);
    expect(centerIndex(empty, 500)).toBe(0);
  });

  it("measures the shortest wrapped distance to the centre card", () => {
    expect(wrappedDelta(5, 0, 6)).toBe(-1);
    expect(wrappedDelta(2, 0, 6)).toBe(2);
    expect(wrappedDelta(3, 0, 6)).toBe(3);
  });

  it("spaces growing cards by their current half widths", () => {
    const widthOf = (index: number) => [100, 50, 80][index] ?? 0;
    expect(entryOffset(0, 0, 3, widthOf, 10)).toBe(0);
    expect(entryOffset(2, 0, 3, widthOf, 10)).toBe(75 + 10 + 65 + 10);
    expect(entryOffset(-1, 0, 3, widthOf, 10)).toBe(-(90 + 10));
  });

  it("gives cards at the same distance the same turn", () => {
    const order = [
      { idx: 1, dist: 100 },
      { idx: 2, dist: 100.5 },
      { idx: 3, dist: 200 },
    ];
    expect(rankByGaps(order, true)).toEqual([
      { idx: 1, rank: 0 },
      { idx: 2, rank: 0 },
      { idx: 3, rank: 1 },
    ]);
  });

  it("sizes cards like Warp Carousel and never below the original on narrow screens", () => {
    // 960 × 576: unidad 576/440, 320 unidades de alto
    expect(cardHeight(960, 576)).toBe(Math.round((320 * 576) / 440));
    // 350 × 416: Warp daría 156 px; el original, 52 % del alto
    expect(cardHeight(350, 416)).toBe(Math.round(416 * 0.52));
  });

  it("moves against a horizontal swipe and with a vertical scroll", () => {
    // deslizar a la izquierda en el touchpad del Mac da deltaX positivo: la fila retrocede
    expect(wheelShift(40, 3)).toBe(-40);
    expect(wheelShift(-40, -2)).toBe(40);
    // la rueda vertical avanza como en el original
    expect(wheelShift(0, 50)).toBe(50);
    expect(wheelShift(2, -30)).toBe(-30);
  });
});
