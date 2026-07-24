import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDream } from "../state/DreamContext";

const COUNT = 1200;

function buildField(count: number, radius: number) {
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = radius * (0.35 + Math.random() * 0.65);
    positions[i3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.55;
    positions[i3 + 2] = r * Math.cos(phi);
    speeds[i] = 0.08 + Math.random() * 0.25;
    phases[i] = Math.random() * Math.PI * 2;
  }

  return { positions, speeds, phases };
}

export function StarField() {
  const { pointer, phase, reducedMotion } = useDream();
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.PointsMaterial>(null);

  const { positions, speeds, phases, base } = useMemo(() => {
    const field = buildField(COUNT, 28);
    return {
      ...field,
      base: field.positions.slice(0),
    };
  }, []);

  useFrame(({ clock }) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const arr = pts.geometry.attributes.position.array as Float32Array;
    const t = clock.elapsedTime;
    const p = pointer.current;
    const drift = reducedMotion ? 0.15 : 1;
    const deep = phase === "dream" || phase === "entering";
    const sway = deep ? 0.55 : 0.35;

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      const speed = speeds[i] * drift;
      const ph = phases[i];
      arr[i3] = base[i3] + Math.sin(t * speed + ph) * sway + p.nx * 0.6;
      arr[i3 + 1] =
        base[i3 + 1] + Math.cos(t * speed * 0.7 + ph) * 0.25 + p.ny * 0.35;
      arr[i3 + 2] = base[i3 + 2] + Math.sin(t * speed * 0.5 + ph * 0.5) * 0.2;
    }
    pts.geometry.attributes.position.needsUpdate = true;
    pts.rotation.y = t * 0.012 * drift + p.nx * 0.04;
    pts.rotation.x = p.ny * 0.03;

    if (materialRef.current) {
      materialRef.current.opacity = THREE.MathUtils.lerp(
        materialRef.current.opacity,
        deep ? 0.95 : 0.72,
        0.02,
      );
      materialRef.current.size = THREE.MathUtils.lerp(
        materialRef.current.size,
        deep ? 0.055 : 0.04,
        0.02,
      );
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={materialRef}
        size={0.04}
        color="#c8d0dc"
        transparent
        opacity={0.72}
        depthWrite={false}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
