import type { CSSProperties, ReactNode } from "react";
import type { FloatingMarkProperties } from "@sharadox/animation-web-library/floating-mark/type";

export interface FloatingMarkSceneProperties extends Pick<
  FloatingMarkProperties,
  "svg" | "shape" | "position" | "rest" | "material" | "environmentBlur" | "entrance" | "onStart"
> {
  /** Accessible name of the scene (the mark's name). */
  label: string;
  /** The drawing's width in scene units; without it the mark is fitted to the box (see `fit`). */
  width?: number;
  /**
   * Without `width`: the share of the box's smaller side the mark's larger side takes (at the mark's distance from the
   * camera), following the box as it resizes. Default 0.5.
   */
  fit?: number;
  /** Default `{ position: [0, 0, 5], fov: 35 }`. */
  camera?: { position: [number, number, number]; fov: number };
  /** An opaque background color; without one the canvas is transparent and the page shows through. */
  background?: string;
  /** The scene's lights. Default a soft ambient light, a key light from the top left and a point light below right. */
  lights?: ReactNode;
  /** What shows instead without WebGL (the flat mark, for example). */
  fallback?: ReactNode;
  /** More objects for the scene. */
  children?: ReactNode;
  /** The scene's box (it fills it; give it a size). */
  className?: string;
  style?: CSSProperties;
}
