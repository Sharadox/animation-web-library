// @vitest-environment happy-dom
import { expect, test } from "vitest";
import { markGeometry } from "@sharadox/animation-web-library/mark-geometry";

/** A 40 by 20 drawing: a square with a square hole, and a separate bar. */
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 20"><path fill-rule="evenodd" d="M0 0H20V20H0Z M5 5V15H15V5Z M25 0H40V20H25Z"/></svg>`;

const bounds = (svg = SVG, options = {}) => {
  const geometry = markGeometry({ svg, ...options });
  geometry.computeBoundingBox();
  return { geometry, box: geometry.boundingBox! };
};

test("extrudes the drawing, centered on the origin and scaled to the asked width", () => {
  const { geometry, box } = bounds(SVG, { width: 2 });
  expect(box.max.x - box.min.x).toBeCloseTo(2, 1);
  expect(box.max.x + box.min.x).toBeCloseTo(0, 5);
  expect(box.max.y + box.min.y).toBeCloseTo(0, 5);
  // Keeps its proportions: 40 by 20 is twice as wide as tall (the bevel adds a little to both).
  expect((box.max.x - box.min.x) / (box.max.y - box.min.y)).toBeCloseTo(2, 0);
  expect(geometry.attributes.position!.count).toBeGreaterThan(100);
});

test("is one unit wide by default, a little deep, and turned the right way up", () => {
  const { box } = bounds(`<svg viewBox="0 0 10 10"><path d="M0 0H10L0 10Z"/></svg>`);
  expect(box.max.x - box.min.x).toBeCloseTo(1, 1);
  // Depth: 3.4% of the width, plus the bevel on both faces.
  expect(box.max.z - box.min.z).toBeCloseTo(0.034 + 2 * 0.007, 3);
  // The triangle's full edge is at the top of the drawing (SVG's y points down), so at the top in 3D (y up).
  const geometry = markGeometry({ svg: `<svg viewBox="0 0 10 10"><path d="M0 0H10L0 10Z"/></svg>` });
  const position = geometry.attributes.position!;
  let topRightFound = false;
  for (let index = 0; index < position.count; index++) {
    if (position.getX(index) > 0.45 && position.getY(index) > 0.45) topRightFound = true;
  }
  expect(topRightFound).toBe(true);
});

test("takes the depth and bevel in the drawing's own units", () => {
  const { box } = bounds(`<svg viewBox="0 0 100 100"><path d="M0 0H100V100H0Z"/></svg>`, {
    width: 1,
    depth: 10,
    bevelThickness: 0,
    bevelSize: 0,
  });
  expect(box.max.z - box.min.z).toBeCloseTo(0.1, 5);
});

test("reads the width from the viewBox, or the width and height attributes without one", () => {
  const { box } = bounds(`<svg width="10" height="10"><path d="M0 0H5V5H0Z"/></svg>`, {
    bevelThickness: 0,
    bevelSize: 0,
  });
  // The square is half the drawing's width.
  expect(box.max.x - box.min.x).toBeCloseTo(0.5, 5);
});

test("refuses a drawing without a size", () => {
  expect(() => markGeometry({ svg: `<svg><path d="M0 0H5V5H0Z"/></svg>` })).toThrow(/viewBox or a width and height/);
});
