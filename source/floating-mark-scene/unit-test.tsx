// @vitest-environment happy-dom
import { act, cleanup, render } from "@testing-library/react";
import { PerspectiveCamera } from "three";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { installBrowserEnvironment, reportIntersection } from "@sharadox/test-web-library/browser-environment";
import { beginSoftNavigation, endSoftNavigationDocument } from "@sharadox/web-library/navigation/soft-navigation";
import { Canvas, frames } from "@sharadox/test-web-library/three-fiber";

vi.mock("@react-three/fiber", () => import("@sharadox/test-web-library/three-fiber"));
const dispose = vi.fn();
vi.mock("three", async (original) => ({
  ...(await original<typeof import("three")>()),
  // The real one needs WebGL.
  PMREMGenerator: class {
    fromScene() {
      return { texture: { dispose } };
    }
    dispose() {}
  },
}));
// WebGL is there unless a test says otherwise (happy-dom has none).
const webGl = vi.hoisted(() => ({ available: true }));
vi.mock("@sharadox/web-library/graphics/web-gl-support", () => ({ supportsWebGl: () => webGl.available }));
const { default: FloatingMarkScene } = await import("@sharadox/animation-web-library/floating-mark-scene");

const SVG = `<svg viewBox="0 0 32 32"><path d="M0 0H32V32H0Z M8 8V24H24V8Z"/></svg>`;
const WIDE = `<svg viewBox="0 0 64 32"><path d="M0 0H64V32H0Z"/></svg>`;

/** Gives the plain elements the fake renderer draws the properties three.js objects would have. */
function dress(container: HTMLElement) {
  const group = container.querySelector("group") as unknown as {
    position: { y: number };
    rotation: { x: number; y: number };
  };
  Object.assign(group, { position: { y: 0 }, rotation: { x: 0, y: 0 } });
  const metal = container.querySelector("meshphysicalmaterial") as unknown as { opacity: number };
  Object.assign(metal, { opacity: 0 });
  return { group, metal };
}
const camera = new PerspectiveCamera(35, 1440 / 900);
camera.position.set(0, 0, 5);
camera.updateMatrixWorld();
const state = { clock: { elapsedTime: 2 }, camera };
/** Pointer events with coordinates, as the browser sends them. */
const pointer = (target: EventTarget, type: string, clientX: number, clientY: number, timeStamp = 0) => {
  const event = new Event(type);
  Object.defineProperties(event, {
    clientX: { value: clientX },
    clientY: { value: clientY },
    timeStamp: { value: timeStamp },
  });
  act(() => {
    target.dispatchEvent(event);
  });
};
/** The scene's box, given a size (the test browser lays nothing out). */
const sized = (container: HTMLElement) => {
  const box = container.querySelector('[data-testid="canvas"]')!.parentElement!;
  box.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1440, height: 900 }) as DOMRect;
  return box;
};
/** Every ResizeObserver callback, to report sizes by hand. */
const resized: ResizeObserverCallback[] = [];
const report = (width: number, height: number) =>
  act(() => {
    for (const callback of resized)
      callback([{ contentRect: { width, height } } as ResizeObserverEntry], {} as ResizeObserver);
  });
/** The properties the scene last gave its mark. */
const lastMark = () => {
  const children = [(Canvas.mock.lastCall![0] as { children: unknown }).children].flat(3) as {
    props?: { width?: number; svg?: string };
  }[];
  return children.find((child) => child?.props?.svg)!.props as { width: number; svg: string };
};
const run = (count: number, deltaSeconds = 0.05, at = state) => {
  for (let index = 0; index < count; index++) for (const frame of frames) frame(at, deltaSeconds);
};

beforeEach(() => {
  frames.length = 0;
  resized.length = 0;
  Canvas.mockClear();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  endSoftNavigationDocument();
});
const environment = (options?: Parameters<typeof installBrowserEnvironment>[0]) => {
  installBrowserEnvironment(options);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: ResizeObserverCallback) {
        resized.push(callback);
      }
      observe() {}
      disconnect() {}
    },
  );
};

describe("the floating mark scene", () => {
  test("floats the mark in, rising, and tells when it starts", () => {
    environment();
    const started = vi.fn();
    const { container, unmount } = render(
      <FloatingMarkScene svg={SVG} label="Mark" width={2} onStart={started} background="#000000" />,
    );
    const { group, metal } = dress(container);
    expect(container.querySelector("color")).not.toBeNull();
    run(1, 0.5);
    expect(started).toHaveBeenCalledTimes(1);
    expect(metal.opacity).toBeGreaterThan(0);
    expect(metal.opacity).toBeLessThan(1);
    expect(group.position.y).toBeLessThan(0);
    expect(group.rotation.y).not.toBe(0);
    run(20, 0.5);
    expect(metal.opacity).toBe(1);
    expect(started).toHaveBeenCalledTimes(1);
    unmount();
    expect(dispose).toHaveBeenCalled();
  });

  test("a fade entrance only fades: it starts in place", () => {
    environment();
    const { container } = render(<FloatingMarkScene svg={SVG} label="Mark" width={2} entrance="fade" />);
    const { group, metal } = dress(container);
    run(1, 0.5, { ...state, clock: { elapsedTime: 0 } });
    expect(metal.opacity).toBeGreaterThan(0);
    expect(metal.opacity).toBeLessThan(1);
    expect(group.position.y).toBe(0);
    // No background: the page shows through.
    expect(container.querySelector("color")).toBeNull();
  });

  test("turns to face the pointer from where it is on screen", () => {
    environment();
    const { container } = render(<FloatingMarkScene svg={SVG} label="Mark" width={1.5} />);
    sized(container);
    const { group } = dress(container);
    const settle = () => (run(120), group.rotation.y);
    // The mark says where it is on its first frame.
    run(1);
    pointer(window, "pointermove", 520, 450);
    const left = settle();
    pointer(window, "pointermove", 920, 450);
    const right = settle();
    expect(right).toBeGreaterThan(left);
    pointer(window, "pointermove", 720, 250);
    const up = (settle(), group.rotation.x);
    pointer(window, "pointermove", 720, 650);
    expect(settle() && group.rotation.x).toBeGreaterThan(up);
  });

  test("with the pointer away, it slowly looks around by itself, never far", () => {
    environment();
    const { container } = render(<FloatingMarkScene svg={SVG} label="Mark" width={1.5} />);
    sized(container);
    const { group } = dress(container);
    const at = (elapsedTime: number) => {
      run(200, 0.05, { ...state, clock: { elapsedTime } });
      return [group.rotation.y, group.rotation.x] as const;
    };
    const [yaw, pitch] = at(2);
    const [laterYaw, laterPitch] = at(6);
    expect(Math.abs(laterYaw - yaw)).toBeGreaterThan(0.05);
    expect(Math.abs(laterPitch - pitch)).toBeGreaterThan(0.02);
    expect(Math.abs(laterYaw - yaw)).toBeLessThan(0.6);
  });

  test("far from the mark, the pointer is ignored and the mark can't be grabbed there", () => {
    environment();
    const { container } = render(<FloatingMarkScene svg={SVG} label="Mark" width={1.5} />);
    const box = sized(container);
    const { group } = dress(container);
    // Before its first frame, nobody knows where the mark is: nothing to grab.
    pointer(box, "pointerdown", 720, 450);
    expect(box.style.cursor).toBe("");
    const settle = () => (run(120), group.rotation.y);
    const alone = settle();
    pointer(window, "pointermove", 60, 450);
    expect(settle()).toBeCloseTo(alone);
    expect(box.style.cursor).toBe("");
    pointer(box, "pointerdown", 60, 450);
    expect(box.style.cursor).toBe("");
    pointer(window, "pointermove", 730, 440);
    expect(box.style.cursor).toBe("grab");
  });

  test("can be grabbed and spun, carries on with the throw, then settles on a whole turn", () => {
    environment();
    const { container } = render(<FloatingMarkScene svg={SVG} label="Mark" width={1.5} />);
    const box = sized(container);
    const { group } = dress(container);
    run(60);
    const rest = group.rotation.y;
    pointer(window, "pointerup", 0, 0);
    pointer(box, "pointerdown", 720, 450, 0);
    expect(box.style.cursor).toBe("grabbing");
    pointer(window, "pointermove", 920, 500, 50);
    run(1);
    expect(group.rotation.y).toBeGreaterThan(rest + 1);
    pointer(window, "pointerup", 920, 500, 60);
    expect(box.style.cursor).not.toBe("grabbing");
    const thrown = group.rotation.y;
    run(3);
    expect(group.rotation.y).toBeGreaterThan(thrown);
    pointer(window, "pointermove", 60, 450);
    run(400);
    const turns = (group.rotation.y - rest) / (Math.PI * 2);
    expect(Math.abs(turns - Math.round(turns))).toBeLessThan(0.02);
    pointer(box, "pointerdown", 0, 0, 0);
    pointer(window, "pointercancel", 0, 0);
    expect(box.style.cursor).not.toBe("grabbing");
  });

  test("holds still with reduced motion: no floating, no looking around, no turning to the pointer", () => {
    environment({ reducedMotion: true });
    const { container } = render(
      <FloatingMarkScene svg={SVG} label="Mark" width={1.5} rest={{ yaw: 0.2, pitch: 0.1 }} entrance="fade" />,
    );
    const box = sized(container);
    const { group } = dress(container);
    run(1);
    pointer(window, "pointermove", 730, 440);
    run(200, 0.05, { ...state, clock: { elapsedTime: 7 } });
    const held = [group.position.y, group.rotation.y, group.rotation.x];
    run(200, 0.05, { ...state, clock: { elapsedTime: 19 } });
    [group.position.y, group.rotation.y, group.rotation.x].forEach((value, index) =>
      expect(value).toBeCloseTo(held[index]!, 5),
    );
    expect(group.position.y).toBe(0);
    // Near its rest, the pointer ignored.
    expect(Math.abs(group.rotation.y - 0.2)).toBeLessThan(0.1);
    expect(box.style.cursor).toBe("grab");
  });

  test("starts in place after a soft navigation, and pauses off screen", async () => {
    environment();
    beginSoftNavigation();
    const { container } = render(<FloatingMarkScene svg={SVG} label="Mark" width={1.5} />);
    const { metal } = dress(container);
    run(1, 0.016);
    expect(metal.opacity).toBe(1);
    await act(async () => reportIntersection(false));
    expect(Canvas.mock.lastCall![0]).toMatchObject({ frameloop: "never" });
  });

  test("frames do nothing once the scene is gone", () => {
    environment();
    const { unmount } = render(<FloatingMarkScene svg={SVG} label="Mark" width={1.5} />);
    unmount();
    for (const frame of frames) expect(() => frame(state, 0.016)).not.toThrow();
  });

  test("names itself and passes the camera, lights and extra objects on", () => {
    environment();
    const { container } = render(
      <FloatingMarkScene
        svg={SVG}
        label="Mark"
        width={1}
        camera={{ position: [0, 0, 3.4], fov: 32 }}
        lights={<ambientLight intensity={0.5} />}
        className="mine"
        style={{ height: 10 }}
      >
        <mesh name="extra" />
      </FloatingMarkScene>,
    );
    expect(Canvas.mock.lastCall![0]).toMatchObject({
      "aria-label": "Mark",
      role: "img",
      camera: { position: [0, 0, 3.4], fov: 32 },
    });
    expect(container.querySelectorAll("ambientlight")).toHaveLength(1);
    expect(container.querySelector("pointlight")).toBeNull();
    expect(container.querySelector('mesh[name="extra"]')).not.toBeNull();
    const box = container.querySelector('[data-testid="canvas"]')!.parentElement!;
    expect(box.className).toBe("mine");
    expect(box.style.height).toBe("10px");
  });
});

describe("fitting the mark to its box", () => {
  test("its larger side takes the asked share of the box's smaller side, following the box's size", () => {
    environment();
    render(<FloatingMarkScene svg={SVG} label="Mark" fit={0.5} camera={{ position: [0, 0, 5], fov: 40 }} />);
    report(1600, 800);
    const visibleHeight = 2 * 5 * Math.tan((40 * Math.PI) / 360);
    expect(lastMark().width).toBeCloseTo(visibleHeight * 0.5);
    // Taller than wide: the width is the smaller side.
    report(400, 800);
    expect(lastMark().width).toBeCloseTo(visibleHeight * 0.5 * 0.5);
  });

  test("a wide mark's width is its larger side; half a box's smaller side by default", () => {
    environment();
    render(<FloatingMarkScene svg={WIDE} label="Mark" />);
    report(1000, 1000);
    const visibleHeight = 2 * 5 * Math.tan((35 * Math.PI) / 360);
    expect(lastMark().width).toBeCloseTo(visibleHeight * 0.5);
    // A tall one's width is a share of its height.
    cleanup();
    render(<FloatingMarkScene svg={`<svg viewBox="0 0 16 32"><path d="M0 0H16V32H0Z"/></svg>`} label="Mark" />);
    report(1000, 1000);
    expect(lastMark().width).toBeCloseTo(visibleHeight * 0.25);
  });

  test("draws no mark before the box is measured, nor in an empty box", () => {
    environment();
    const { container } = render(<FloatingMarkScene svg={SVG} label="Mark" />);
    expect(container.querySelector("group")).toBeNull();
    report(0, 0);
    expect(container.querySelector("group")).toBeNull();
    report(100, 100);
    expect(container.querySelector("group")).not.toBeNull();
  });
});

test("without WebGL it shows the fallback instead of a 3D scene", () => {
  environment();
  webGl.available = false;
  const { container } = render(
    <FloatingMarkScene svg={SVG} label="Mark" width={1} fallback={<svg role="img" aria-label="Flat mark" />} />,
  );
  expect(Canvas).not.toHaveBeenCalled();
  expect(container.querySelector('svg[role="img"]')!.getAttribute("aria-label")).toBe("Flat mark");
  webGl.available = true;
});
