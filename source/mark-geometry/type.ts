export interface MarkGeometryOptions {
  /** The flat mark: an SVG document whose paths make its shape (fill rule respected), sized by its viewBox or width. */
  svg: string;
  /** The drawing's width in scene units (the viewBox's width, so a margin around the shape scales with it). Default 1. */
  width?: number;
  /** How deep the solid is, in the drawing's units. Default 3.4% of the drawing's width. */
  depth?: number;
  /** How far the bevel reaches out from each face, in the drawing's units. Default 0.7% of the drawing's width. */
  bevelThickness?: number;
  /** How far the bevel reaches into the outline, in the drawing's units. Default 0.26% of the drawing's width. */
  bevelSize?: number;
  /** Steps in each bevel's curve. Default 4. */
  bevelSegments?: number;
  /** Steps in each curve of the outline. Default 8. */
  curveSegments?: number;
}
