import type { DrawingSize } from "@sharadox/animation-web-library/drawing-size/type";

const NUMBER = String.raw`(-?[\d.]+(?:e-?\d+)?)`;

/**
 * An SVG drawing's size in its own units: its viewBox's width and height, or its `width` and `height` attributes when
 * it has no viewBox.
 *
 * @example
 * drawingSize('<svg viewBox="0 0 32 32">…</svg>'); // { width: 32, height: 32 }
 */
export function drawingSize(svg: string): DrawingSize {
  const opening = /<svg\b[^>]*>/i.exec(svg)?.[0] ?? "";
  const viewBox = new RegExp(`viewBox="\\s*${NUMBER}[\\s,]+${NUMBER}[\\s,]+${NUMBER}[\\s,]+${NUMBER}`, "i").exec(
    opening,
  );
  if (viewBox) return { width: Number(viewBox[3]), height: Number(viewBox[4]) };
  const width = new RegExp(`\\swidth="${NUMBER}`, "i").exec(opening);
  const height = new RegExp(`\\sheight="${NUMBER}`, "i").exec(opening);
  if (!width || !height) throw new Error("drawingSize: the SVG needs a viewBox or a width and height");
  return { width: Number(width[1]), height: Number(height[1]) };
}
