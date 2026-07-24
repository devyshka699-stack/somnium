import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDream } from "../state/DreamContext";

const AWAKE_POS = new THREE.Vector3(0, 0.35, 9.5);
const DREAM_POS = new THREE.Vector3(0, -0.4, 5.2);
const LOOK = new THREE.Vector3(0, 0.2, 0);

export function CameraRig() {
  const { pointer, phase, reducedMotion } = useDream();
  const { camera } = useThree();
  const target = useRef(AWAKE_POS.clone());
  const look = useRef(LOOK.clone());
  const smoothedPointer = useRef({ x: 0, y: 0 });

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const p = pointer.current;
    const ease = reducedMotion ? 0.08 : 0.035;
    const driftAmp = reducedMotion ? 0.02 : 0.12;

    smoothedPointer.current.x = THREE.MathUtils.lerp(
      smoothedPointer.current.x,
      p.nx,
      0.06,
    );
    smoothedPointer.current.y = THREE.MathUtils.lerp(
      smoothedPointer.current.y,
      p.ny,
      0.06,
    );

    const deep = phase === "dream" || phase === "entering";
    const base = deep ? DREAM_POS : AWAKE_POS;

    target.current.set(
      base.x + smoothedPointer.current.x * (deep ? 1.1 : 0.7),
      base.y +
        Math.sin(t * 0.22) * driftAmp +
        smoothedPointer.current.y * (deep ? 0.55 : 0.35),
      base.z + Math.cos(t * 0.18) * driftAmp * 0.6,
    );

    look.current.set(
      smoothedPointer.current.x * 0.35,
      0.15 + Math.sin(t * 0.15) * 0.05 + smoothedPointer.current.y * 0.15,
      deep ? -2.5 : 0,
    );

    camera.position.lerp(target.current, ease);
    camera.lookAt(look.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const wantFov = deep ? 58 : 48;
      camera.fov = THREE.MathUtils.lerp(camera.fov, wantFov, 0.03);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
