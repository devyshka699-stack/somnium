import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDream } from "../state/DreamContext";

export function Horizon() {
  const { phase, reducedMotion } = useDream();
  const ring = useRef<THREE.Mesh>(null);
  const mist = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const deep = phase === "dream" || phase === "entering";
    const drift = reducedMotion ? 0.2 : 1;

    if (ring.current) {
      ring.current.rotation.z = t * 0.03 * drift;
      const mat = ring.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, deep ? 0.28 : 0.12, 0.025);
      ring.current.scale.setScalar(
        THREE.MathUtils.lerp(ring.current.scale.x, deep ? 1.25 : 1, 0.025),
      );
    }

    if (mist.current) {
      mist.current.position.y = -2.8 + Math.sin(t * 0.25) * 0.1 * drift;
      const mat = mist.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, deep ? 0.35 : 0.18, 0.02);
    }
  });

  return (
    <group>
      <mesh ref={mist} position={[0, -2.8, -4]} rotation={[-Math.PI / 2.4, 0, 0]}>
        <planeGeometry args={[40, 18]} />
        <meshBasicMaterial
          color="#0a1824"
          transparent
          opacity={0.18}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={ring} position={[0, -1.6, -3]} rotation={[Math.PI / 2.1, 0, 0]}>
        <ringGeometry args={[3.2, 3.55, 96]} />
        <meshBasicMaterial
          color="#7eb8b0"
          transparent
          opacity={0.12}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -1.6, -3]} rotation={[Math.PI / 2.1, 0, 0]}>
        <ringGeometry args={[5.5, 5.7, 96]} />
        <meshBasicMaterial
          color="#c8d0dc"
          transparent
          opacity={0.05}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
