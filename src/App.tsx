import { useMemo, useCallback, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { DreamProvider, type DreamPhase } from "./state/DreamContext";
import { usePointer } from "./hooks/usePointer";
import { usePrefersReducedMotion } from "./hooks/usePrefersReducedMotion";
import { useAmbientAudio } from "./hooks/useAmbientAudio";
import { DreamScene } from "./scene/DreamScene";
import { Overlay } from "./ui/Overlay";
import "./App.css";

function App() {
  const pointer = usePointer();
  const reducedMotion = usePrefersReducedMotion();
  const { enabled: audioEnabled, toggle: toggleAudio } = useAmbientAudio();
  const [phase, setPhase] = useState<DreamPhase>("awake");

  const setPhaseSafe = useCallback((p: DreamPhase) => {
    setPhase(p);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.phase = phase;
  }, [phase]);

  const value = useMemo(
    () => ({
      phase,
      setPhase: setPhaseSafe,
      pointer,
      reducedMotion,
      audioEnabled,
      toggleAudio,
    }),
    [phase, setPhaseSafe, pointer, reducedMotion, audioEnabled, toggleAudio],
  );

  return (
    <DreamProvider value={value}>
      <div className="somnium">
        <Canvas
          className="somnium__canvas"
          dpr={[1, 1.75]}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
          }}
          camera={{ position: [0, 0.35, 9.5], fov: 48, near: 0.1, far: 80 }}
          onCreated={({ gl }) => {
            gl.setClearColor("#05070f");
          }}
        >
          <DreamScene />
        </Canvas>
        <Overlay />
      </div>
    </DreamProvider>
  );
}

export default App;
