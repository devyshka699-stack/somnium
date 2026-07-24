import { Stars } from "@react-three/drei";
import { StarField } from "./StarField";
import { Moon } from "./Moon";
import { Nebula } from "./Nebula";
import { Horizon } from "./Horizon";
import { CameraRig } from "./CameraRig";
import { useDream } from "../state/DreamContext";

export function DreamScene() {
  const { phase, reducedMotion } = useDream();
  const deep = phase === "dream" || phase === "entering";

  return (
    <>
      <color attach="background" args={[deep ? "#03050c" : "#05070f"]} />
      <fog attach="fog" args={[deep ? "#03050c" : "#05070f", deep ? 6 : 10, deep ? 28 : 36]} />
      <ambientLight intensity={deep ? 0.22 : 0.14} color="#8a9bb0" />
      <directionalLight
        position={[-4, 6, 2]}
        intensity={0.25}
        color="#7eb8b0"
      />

      <CameraRig />
      <Moon />
      <Nebula />
      <Horizon />
      <StarField />

      {!reducedMotion && (
        <Stars
          radius={60}
          depth={40}
          count={deep ? 2800 : 1600}
          factor={3.2}
          saturation={0}
          fade
          speed={deep ? 0.4 : 0.15}
        />
      )}
    </>
  );
}
