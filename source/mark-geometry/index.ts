import { ExtrudeGeometry } from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { drawingSize } from "@sharadox/animation-web-library/drawing-size";
import type { MarkGeometryOptions } from "@sharadox/animation-web-library/mark-geometry/type";

/**
 * A flat mark as a solid: its SVG paths extruded with a soft bevel, centered on the origin, scaled so the drawing is
 * `width` scene units wide, and turned the right way up (SVG's y axis points down). Give its material
 * `side: DoubleSide`, as flipping the y axis turns the faces inside out. Needs `three`.
 *
 * @example
 * const geometry = markGeometry({ svg: '<svg viewBox="0 0 32 32"><path d="…"/></svg>', width: 2 });
 */
export function markGeometry({
  svg,
  width = 1,
  depth,
  bevelThickness,
  bevelSize,
  bevelSegments = 4,
  curveSegments = 8,
}: MarkGeometryOptions): ExtrudeGeometry {
  const drawn = drawingSize(svg).width;
  const shapes = new SVGLoader().parse(svg).paths.flatMap((path) => SVGLoader.createShapes(path));
  const geometry = new ExtrudeGeometry(shapes, {
    depth: depth ?? drawn * 0.034,
    curveSegments,
    bevelEnabled: true,
    bevelThickness: bevelThickness ?? drawn * 0.007,
    bevelSize: bevelSize ?? drawn * 0.0026,
    bevelSegments,
  });
  geometry.center();
  const scale = width / drawn;
  geometry.scale(scale, -scale, scale);
  geometry.computeVertexNormals();
  return geometry;
}
