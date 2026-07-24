import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDream } from "../state/DreamContext";

type CloudSpec = {
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
  speed: number;
  phase: number;
};

const CLOUDS: CloudSpec[] = [
  { position: [-6, 1.2, -6], scale: [8, 3.5, 1], color: "#1a2a3a", speed: 0.12, phase: 0 },
  { position: [5, -0.5, -7], scale: [7, 2.8, 1], color: "#142838", speed: 0.09, phase: 1.2 },
  { position: [0, 2.5, -12], scale: [14, 5, 1], color: "#0e1a28", speed: 0.07, phase: 2.1 },
  { position: [-3, -2, -5], scale: [6, 2.2, 1], color: "#1c3340", speed: 0.14, phase: 0.6 },
  { position: [4, 3, -9], scale: [5, 2, 1], color: "#16303a", speed: 0.1, phase: 3 },
];

function Cloud({ spec }: { spec: CloudSpec }) {
  const mesh = useRef<THREE.Mesh>(null);
  const { pointer, phase, reducedMotion } = useDream();

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.elapsedTime;
    const p = pointer.current;
    const drift = reducedMotion ? 0.15 : 1;
    const deep = phase === "dream" || phase === "entering";

    mesh.current.position.x =
      spec.position[0] +
      Math.sin(t * spec.speed + spec.phase) * 0.6 * drift +
      p.nx * -0.8;
    mesh.current.position.y =
      spec.position[1] +
      Math.cos(t * spec.speed * 0.8 + spec.phase) * 0.35 * drift +
      p.ny * 0.3;
    mesh.current.rotation.z = Math.sin(t * 0.05 + spec.phase) * 0.08;

    const mat = mesh.current.material as THREE.MeshBasicMaterial;
    mat.opacity = THREE.MathUtils.lerp(
      mat.opacity,
      deep ? 0.38 : 0.22,
      0.02,
    );
  });

  return (
    <mesh ref={mesh} position={spec.position} scale={spec.scale}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <meshBasicMaterial
        color={spec.color}
        transparent
        opacity={0.22}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export function Nebula() {
  const orbs = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 14,
        y: (Math.random() - 0.5) * 6,
        z: -4 - Math.random() * 8,
        r: 0.15 + Math.random() * 0.45,
        hue: i % 2 === 0 ? "#7eb8b0" : "#c8d0dc",
        speed: 0.15 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
      })),
    [],
  );

  const group = useRef<THREE.Group>(null);
  const { phase, reducedMotion, pointer } = useDream();

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.elapsedTime;
    const p = pointer.current;
    const drift = reducedMotion ? 0.2 : 1;
    const deep = phase === "dream" || phase === "entering";

    group.current.children.forEach((child, i) => {
      const o = orbs[i];
      if (!o) return;
      child.position.x = o.x + Math.sin(t * o.speed + o.phase) * 1.2 * drift + p.nx * 0.5;
      child.position.y = o.y + Math.cos(t * o.speed * 0.7 + o.phase) * 0.8 * drift;
      child.position.z = o.z + (deep ? 1.5 : 0);
      const s = o.r * (1 + Math.sin(t * o.speed + o.phase) * 0.15);
      child.scale.setScalar(s * (deep ? 1.4 : 1));
    });
  });

  return (
    <>
      {CLOUDS.map((c, i) => (
        <Cloud key={i} spec={c} />
      ))}
      <group ref={group}>
        {orbs.map((o) => (
          <mesh key={o.id} position={[o.x, o.y, o.z]}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial
              color={o.hue}
              transparent
              opacity={0.18}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}
