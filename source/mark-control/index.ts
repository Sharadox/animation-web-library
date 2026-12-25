"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MarkControl, MarkControlHandle } from "@sharadox/animation-web-library/mark-control/type";

/** How near the pointer must come for the mark to notice it, in the mark's radii from its center. */
const NOTICE = 1.8;
/** How near counts as on the mark, where it can be grabbed. */
const REACH = 1.05;

/**
 * Everything a scene with a floating mark needs from the visitor: where the pointer is (measured against the scene's
 * box), whether it is near the mark (only then does the mark face it; otherwise it floats by itself), drags that start
 * on the mark and spin it, the throw when it is let go, and whether the box is on screen.
 *
 * @example
 * const { box, control, locate, grabbable, grabbing, visible } = useMarkControl<HTMLDivElement>();
 * <div ref={box}><Canvas frameloop={visible ? "always" : "never"}><FloatingMark control={control} onLocate={locate} … /></Canvas></div>
 */
export function useMarkControl<Box extends HTMLElement>(): MarkControlHandle<Box> {
  const box = useRef<Box>(null);
  const control = useRef<MarkControl>({
    pointer: null,
    mark: null,
    near: false,
    dragging: false,
    turned: { yaw: 0, pitch: 0 },
    thrown: { yaw: 0, pitch: 0, count: 0 },
  });
  const locate = useCallback((mark: NonNullable<MarkControl["mark"]>) => {
    control.current.mark = mark;
  }, []);
  const [grabbable, setGrabbable] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const element = box.current!;
    const observer = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting));
    observer.observe(element);
    const input = control.current;
    let last = { x: 0, y: 0, time: 0 };
    let speed = { yaw: 0, pitch: 0 };
    // How far the pointer is from the mark's center, in the mark's radii (in pixels, so the box's shape doesn't matter).
    const distance = (event: PointerEvent) => {
      const bounds = element.getBoundingClientRect();
      const { mark } = input;
      if (!mark) return Infinity;
      const x = event.clientX - (bounds.left + ((mark.x + 1) / 2) * bounds.width);
      const y = event.clientY - (bounds.top + ((1 - mark.y) / 2) * bounds.height);
      return Math.hypot(x, y) / ((mark.radius * bounds.width) / 2);
    };
    const move = (event: PointerEvent) => {
      const bounds = element.getBoundingClientRect();
      input.pointer = {
        x: ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        y: -(((event.clientY - bounds.top) / bounds.height) * 2 - 1),
      };
      const away = distance(event);
      input.near = away < NOTICE;
      setGrabbable(away < REACH);
      if (!input.dragging) return;
      const elapsed = Math.max(1, event.timeStamp - last.time) / 1000;
      const turn = { yaw: (event.clientX - last.x) * 0.012, pitch: (event.clientY - last.y) * 0.008 };
      input.turned.yaw += turn.yaw;
      input.turned.pitch += turn.pitch;
      speed = { yaw: turn.yaw / elapsed, pitch: turn.pitch / elapsed };
      last = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    };
    const down = (event: PointerEvent) => {
      if (distance(event) >= REACH) return;
      input.dragging = true;
      speed = { yaw: 0, pitch: 0 };
      last = { x: event.clientX, y: event.clientY, time: event.timeStamp };
      setGrabbing(true);
    };
    const up = () => {
      if (!input.dragging) return;
      input.dragging = false;
      input.thrown = { ...speed, count: input.thrown.count + 1 };
      setGrabbing(false);
    };
    element.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    return () => {
      observer.disconnect();
      element.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
  }, []);
  return { box, control, locate, grabbable, grabbing, visible };
}
