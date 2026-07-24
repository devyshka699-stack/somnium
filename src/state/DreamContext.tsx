import { createContext, useContext, type MutableRefObject, type ReactNode } from "react";
import type { PointerState } from "../hooks/usePointer";

export type DreamPhase = "awake" | "entering" | "dream";

type DreamContextValue = {
  phase: DreamPhase;
  setPhase: (p: DreamPhase) => void;
  pointer: MutableRefObject<PointerState>;
  reducedMotion: boolean;
  audioEnabled: boolean;
  toggleAudio: () => void;
};

const DreamContext = createContext<DreamContextValue | null>(null);

export function DreamProvider({
  value,
  children,
}: {
  value: DreamContextValue;
  children: ReactNode;
}) {
  return <DreamContext.Provider value={value}>{children}</DreamContext.Provider>;
}

export function useDream() {
  const ctx = useContext(DreamContext);
  if (!ctx) throw new Error("useDream must be used within DreamProvider");
  return ctx;
}
