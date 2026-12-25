import { expect, test } from "vitest";
import { drawingSize } from "@sharadox/animation-web-library/drawing-size";

test("reads the size from the viewBox", () => {
  expect(drawingSize(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 854.9">`)).toEqual({
    width: 1000,
    height: 854.9,
  });
  expect(drawingSize(`<svg viewBox="-2,-2,36,36" width="10" height="20">`)).toEqual({ width: 36, height: 36 });
});

test("reads the width and height attributes without a viewBox", () => {
  expect(drawingSize(`<svg width="10" height="20"><path/></svg>`)).toEqual({ width: 10, height: 20 });
});

test("refuses a drawing without a size", () => {
  expect(() => drawingSize(`<path/>`)).toThrow(/viewBox or a width and height/);
  expect(() => drawingSize(`<svg><path/></svg>`)).toThrow(/viewBox or a width and height/);
  expect(() => drawingSize(`<svg width="10"><path/></svg>`)).toThrow(/viewBox or a width and height/);
});
