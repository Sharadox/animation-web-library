import type { RefObject } from "react";
import type { MarkGeometryOptions } from "@sharadox/animation-web-library/mark-geometry/type";
import type { MarkControl } from "@sharadox/animation-web-library/mark-control/type";

/** The mark's surface (three.js `MeshPhysicalMaterial` values). */
export interface MarkMaterial {
  /** Default `#ffffff` (polished silver once metallic). */
  color?: string;
  /** Default 1. */
  metalness?: number;
  /** Default 0.24. */
  roughness?: number;
  /** Default 0.6. */
  clearcoat?: number;
  /** Default 0.2. */
  clearcoatRoughness?: number;
}

/** How the mark appears: rising into place while it fades in, or only fading in where it rests. */
export type MarkEntrance = "rise" | "fade";

export interface FloatingMarkProperties {
  /** The flat mark as an SVG document (see `markGeometry`). */
  svg: string;
  /** How the solid is cut: depth and bevel, in the drawing's units (see `markGeometry`). */
  shape?: Omit<MarkGeometryOptions, "svg" | "width">;
  /** The drawing's width in scene units. Default 1. */
  width?: number;
  /** Where it floats. Default the origin. */
  position?: [number, number, number];
  /** The angle it rests at, in radians. Default facing the camera. */
  rest?: { yaw: number; pitch: number };
  /** Holds it still (the visitor prefers reduced motion): no floating, looking around or turning to the pointer. */
  still: boolean;
  control: RefObject<MarkControl>;
  /** Told every frame where the mark is drawn (from the scene's `useMarkControl`). */
  onLocate: (mark: NonNullable<MarkControl["mark"]>) => void;
  material?: MarkMaterial;
  /** How soft the studio room it reflects is (the blur of three.js's `RoomEnvironment`). Default 0.035. */
  environmentBlur?: number;
  /** Default `"rise"`. After a soft navigation (a language switch) it is already in place either way. */
  entrance?: MarkEntrance;
  /** Called once, on the first frame drawn (to hide a flat stand-in, for example). */
  onStart?: () => void;
}
