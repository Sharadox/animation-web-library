import type { RefObject } from "react";

/** What the visitor is doing with the pointer, shared by the scene (which listens) and the mark (which moves). */
export interface MarkControl {
  /** The pointer over the scene, from -1 to 1 each way (y up), or null when it has not moved yet. */
  pointer: { x: number; y: number } | null;
  /**
   * Where the mark is drawn, from -1 to 1 each way like `pointer`, and its radius across (a share of half the
   * scene's width); the mark writes it every frame. Null until then.
   */
  mark: { x: number; y: number; radius: number } | null;
  /** True while the pointer is near the mark: only then does the mark turn to face it. */
  near: boolean;
  /** True while the visitor holds the mark. */
  dragging: boolean;
  /** How far the visitor has turned the mark by hand in all, in radians (only ever added to). */
  turned: { yaw: number; pitch: number };
  /** The last throw: its speed in radians per second, and how many throws there have been. */
  thrown: { yaw: number; pitch: number; count: number };
}

/** What `useMarkControl` gives a scene. */
export interface MarkControlHandle<Box extends HTMLElement> {
  /** Attach to the scene's box: it is watched for drags and for being on screen. */
  box: RefObject<Box | null>;
  control: RefObject<MarkControl>;
  /** Pass to the mark, which tells it where it is drawn every frame. */
  locate: (mark: NonNullable<MarkControl["mark"]>) => void;
  /** True while the pointer is on the mark, so it can be grabbed (for the grab cursor). */
  grabbable: boolean;
  /** True while the visitor holds the mark (for the grabbing cursor). */
  grabbing: boolean;
  /** False while the box is off screen, so the scene can stop drawing. */
  visible: boolean;
}
