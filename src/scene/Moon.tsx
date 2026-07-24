import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDream } from "../state/DreamContext";

export function Moon() {
  const { phase, reducedMotion, pointer } = useDream();
  const group = useRef<THREE.Group>(null);
  const glow = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.elapsedTime;
    const p = pointer.current;
    const deep = phase === "dream" || phase === "entering";
    const drift = reducedMotion ? 0.2 : 1;

    group.current.position.x = THREE.MathUtils.lerp(
      group.current.position.x,
      2.8 + p.nx * -0.45,
      0.04,
    );
    group.current.position.y = THREE.MathUtils.lerp(
      group.current.position.y,
      (deep ? 2.2 : 2.85) + Math.sin(t * 0.2) * 0.08 * drift + p.ny * 0.15,
      0.04,
    );
    group.current.position.z = deep ? -8 : -10;

    const scale = deep ? 1.35 : 1;
    const s = group.current.scale;
    s.x = THREE.MathUtils.lerp(s.x, scale, 0.03);
    s.y = THREE.MathUtils.lerp(s.y, scale, 0.03);
    s.z = THREE.MathUtils.lerp(s.z, scale, 0.03);

    if (glow.current) {
      const mat = glow.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.lerp(
        mat.opacity,
        deep ? 0.22 : 0.14,
        0.03,
      );
    }
  });

  return (
    <group ref={group} position={[2.8, 2.85, -10]}>
      <mesh>
        <sphereGeometry args={[1.15, 48, 48]} />
        <meshStandardMaterial
          color="#e8ecf2"
          emissive="#c8d0dc"
          emissiveIntensity={0.55}
          roughness={0.85}
          metalness={0.05}
        />
      </mesh>
      {/* Soft crater shading via subtle darker sphere offset */}
      <mesh position={[0.35, 0.2, 0.95]} scale={0.28}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color="#9aa3b0" roughness={1} />
      </mesh>
      <mesh position={[-0.4, -0.35, 0.9]} scale={0.18}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color="#a8b0bc" roughness={1} />
      </mesh>
      <mesh ref={glow} scale={2.4}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color="#7eb8b0"
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>
      <mesh scale={3.6}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshBasicMaterial
          color="#c8d0dc"
          transparent
          opacity={0.045}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>
      <pointLight color="#dfe6f0" intensity={1.4} distance={28} decay={2} />
      <pointLight color="#7eb8b0" intensity={0.55} distance={18} decay={2} />
    </group>
  );
}
