"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { DoubleSide, PMREMGenerator, Vector3, type Group, type MeshPhysicalMaterial } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { clamp } from "@sharadox/web-library/math/clamp";
import { isSoftNavigation } from "@sharadox/web-library/navigation/soft-navigation";
import { markGeometry } from "@sharadox/animation-web-library/mark-geometry";
import type { FloatingMarkProperties } from "@sharadox/animation-web-library/floating-mark/type";

const FULL_TURN = Math.PI * 2;

/**
 * A flat mark (an SVG) as polished metal in 3D, lit by a soft studio environment so it reflects light like metal,
 * inside a `@react-three/fiber` `Canvas`. It rises (or fades) into place and floats; it turns to face the pointer
 * while it is near, and slowly looks around by itself otherwise; and it can be grabbed and spun all the way round,
 * carrying on with the throw and then settling back. It tells the scene where it is drawn, for that. Holds still
 * when `still`. `FloatingMarkScene` gives it its canvas; use it directly in a scene of your own.
 *
 * @example
 * const { box, control, locate, visible } = useMarkControl<HTMLDivElement>();
 * <div ref={box}>
 *   <Canvas frameloop={visible ? "always" : "never"}>
 *     <FloatingMark svg={svg} still={false} control={control} onLocate={locate} width={2} material={{ color: "#d8b25f" }} />
 *   </Canvas>
 * </div>
 */
export function FloatingMark({
  svg,
  shape,
  width = 1,
  position = [0, 0, 0],
  rest = { yaw: 0, pitch: 0 },
  still,
  control,
  onLocate,
  material: surface = {},
  environmentBlur = 0.035,
  entrance: appearance = "rise",
  onStart,
}: FloatingMarkProperties) {
  const gl = useThree((state) => state.gl);
  const group = useRef<Group>(null);
  const material = useRef<MeshPhysicalMaterial>(null);
  // After a soft navigation it is already in place.
  const [settled] = useState(isSoftNavigation);
  const entrance = useRef(settled ? 1 : 0);
  const started = useRef(false);
  const rise = appearance === "rise";
  const geometry = useMemo(() => markGeometry({ ...shape, svg, width }), [svg, width, shape]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const [onScreen] = useState(() => new Vector3());
  const [edge] = useState(() => new Vector3());
  // Its own spin: what the visitor turned, a throw's momentum, and how much of the scene's totals it has taken in.
  const motion = useRef({
    spin: { yaw: 0, pitch: 0 },
    velocity: { yaw: 0, pitch: 0 },
    seen: { yaw: 0, pitch: 0, throws: 0 },
  });
  // A soft studio room for the metal to reflect.
  const [environment] = useState(() => {
    const generator = new PMREMGenerator(gl);
    const texture = generator.fromScene(new RoomEnvironment(), environmentBlur).texture;
    generator.dispose();
    return texture;
  });
  useEffect(() => () => environment.dispose(), [environment]);
  useFrame((state, deltaSeconds) => {
    const mark = group.current;
    const input = control.current;
    if (!mark || !material.current) return;
    if (!started.current) {
      started.current = true;
      onStart?.();
    }
    entrance.current = Math.min(1, entrance.current + deltaSeconds * 0.45);
    const eased = 1 - (1 - entrance.current) ** 3;
    const time = still ? 0 : state.clock.elapsedTime;
    mark.position.y = position[1] - (rise ? (1 - eased) * 0.6 : 0) + Math.sin(time * 0.6) * 0.05;
    material.current.opacity = eased;
    // Turns by hand apply at once; a throw carries on and slows; once slow, the spin unwinds to the nearest whole turn.
    const { spin, velocity, seen } = motion.current;
    spin.yaw += input.turned.yaw - seen.yaw;
    spin.pitch = clamp(spin.pitch + input.turned.pitch - seen.pitch, -0.9, 0.9);
    seen.yaw = input.turned.yaw;
    seen.pitch = input.turned.pitch;
    if (input.thrown.count !== seen.throws) {
      seen.throws = input.thrown.count;
      velocity.yaw = input.thrown.yaw;
      velocity.pitch = input.thrown.pitch;
    }
    if (!input.dragging) {
      spin.yaw += velocity.yaw * deltaSeconds;
      spin.pitch += velocity.pitch * deltaSeconds;
      const friction = Math.exp(-deltaSeconds * 2.8);
      velocity.yaw *= friction;
      velocity.pitch *= friction;
      if (Math.abs(velocity.yaw) < 0.6) {
        const settle = Math.min(1, deltaSeconds * 3.5);
        spin.yaw += (Math.round(spin.yaw / FULL_TURN) * FULL_TURN - spin.yaw) * settle;
        spin.pitch += -spin.pitch * settle;
      }
    }
    // Where it is drawn, and how big, so the scene can tell when the pointer is near it or on it.
    onScreen.set(position[0], position[1], position[2]).project(state.camera);
    edge.set(position[0] + width / 2, position[1], position[2]).project(state.camera);
    onLocate({ x: onScreen.x, y: onScreen.y, radius: Math.abs(edge.x - onScreen.x) });
    // Facing the pointer, only while it is near: how far it is from the mark's own place on screen.
    // Otherwise it slowly looks around by itself (frozen at its first glance when held still), so it reads as a solid object.
    let look = {
      yaw: Math.sin(time * 0.42) * 0.2 + Math.sin(time * 0.17 + 1.3) * 0.07,
      pitch: Math.sin(time * 0.31 + 0.6) * 0.09,
    };
    if (input.pointer && input.near && !still) {
      look = {
        yaw: clamp((input.pointer.x - onScreen.x) * 0.55, -0.55, 0.55),
        pitch: clamp(-(input.pointer.y - onScreen.y) * 0.45, -0.4, 0.4),
      };
    }
    const target = {
      yaw: rest.yaw + look.yaw + spin.yaw + (rise ? (1 - eased) * -0.9 : 0),
      pitch: rest.pitch + look.pitch + spin.pitch,
    };
    const follow = input.dragging ? 0.35 : 0.08;
    mark.rotation.y += (target.yaw - mark.rotation.y) * follow;
    mark.rotation.x += (target.pitch - mark.rotation.x) * follow;
  });
  return (
    <group ref={group} position={position}>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          ref={material}
          color={surface.color ?? "#ffffff"}
          metalness={surface.metalness ?? 1}
          roughness={surface.roughness ?? 0.24}
          clearcoat={surface.clearcoat ?? 0.6}
          clearcoatRoughness={surface.clearcoatRoughness ?? 0.2}
          envMap={environment}
          side={DoubleSide}
          transparent
          opacity={0}
        />
      </mesh>
    </group>
  );
}
