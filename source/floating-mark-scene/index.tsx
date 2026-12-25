"use client";
import { Canvas } from "@react-three/fiber";
import { Fragment, useLayoutEffect, useMemo, useState } from "react";
import { supportsWebGl } from "@sharadox/web-library/graphics/web-gl-support";
import { FloatingMark } from "@sharadox/animation-web-library/floating-mark";
import { useMarkControl } from "@sharadox/animation-web-library/mark-control";
import { drawingSize } from "@sharadox/animation-web-library/drawing-size";
import type { FloatingMarkSceneProperties } from "@sharadox/animation-web-library/floating-mark-scene/type";

const DEFAULT_LIGHTS = (
  <>
    <ambientLight intensity={0.3} />
    <directionalLight position={[-3, 4, 5]} intensity={1.6} />
    <pointLight position={[2, -1, 3]} intensity={10} />
  </>
);

/**
 * A flat mark floating in 3D on its own canvas, filling its box: it floats, faces the pointer when it comes near and
 * can be grabbed and spun (see `FloatingMark`). It pauses off screen and holds still with reduced motion. Sized by
 * `width`, or fitted to the box (`fit`, half its smaller side by default). Client only: load it with `next/dynamic`
 * and `ssr: false`, and show the flat mark until `onStart` (or as `fallback`, without WebGL).
 *
 * @example
 * const FloatingMarkScene = dynamic(() => import("@sharadox/animation-web-library/floating-mark-scene"), { ssr: false });
 * <FloatingMarkScene svg={svg} label="Micael Pires" fit={0.5} entrance="fade" className={styles.scene} />
 */
export default function FloatingMarkScene({
  label,
  width,
  fit = 0.5,
  camera = { position: [0, 0, 5], fov: 35 },
  background,
  lights = DEFAULT_LIGHTS,
  fallback,
  children,
  className,
  style,
  position = [0, 0, 0],
  ...mark
}: FloatingMarkSceneProperties) {
  const { box, control, locate, grabbable, grabbing, visible } = useMarkControl<HTMLDivElement>();
  const [still] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [webGl] = useState(supportsWebGl);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  useLayoutEffect(() => {
    if (width !== undefined) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width: boxWidth, height: boxHeight } = entry!.contentRect;
      setSize({ width: boxWidth, height: boxHeight });
    });
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, [box, width]);
  const drawing = useMemo(() => drawingSize(mark.svg), [mark.svg]);
  // The visible height at the mark's distance, then the box's smaller side there, then the mark's share of it.
  let markWidth = width;
  if (markWidth === undefined && size && size.width > 0 && size.height > 0) {
    const distance = Math.abs(camera.position[2] - position[2]);
    const visibleHeight = 2 * distance * Math.tan((camera.fov * Math.PI) / 360);
    const smaller = visibleHeight * Math.min(1, size.width / size.height);
    markWidth = (fit * smaller * drawing.width) / Math.max(drawing.width, drawing.height);
  }
  return (
    <div
      ref={box}
      className={className}
      style={{ touchAction: "pan-y", cursor: grabbing ? "grabbing" : grabbable ? "grab" : undefined, ...style }}
    >
      {webGl ? (
        <Canvas
          resize={{ offsetSize: true }}
          dpr={[1, 2]}
          camera={camera}
          gl={{ antialias: true, alpha: !background, powerPreference: "high-performance" }}
          frameloop={visible ? "always" : "never"}
          aria-label={label}
          role="img"
        >
          {[
            background ? <color key="background" attach="background" args={[background]} /> : null,
            <Fragment key="lights">{lights}</Fragment>,
            markWidth === undefined ? null : (
              <FloatingMark
                key="mark"
                {...mark}
                width={markWidth}
                position={position}
                still={still}
                control={control}
                onLocate={locate}
              />
            ),
            <Fragment key="children">{children}</Fragment>,
          ]}
        </Canvas>
      ) : (
        fallback
      )}
    </div>
  );
}
