import { useEffect, useRef } from "react";

export type PointerState = {
  x: number;
  y: number;
  nx: number;
  ny: number;
};

const initial: PointerState = { x: 0, y: 0, nx: 0, ny: 0 };

export function usePointer() {
  const pointer = useRef<PointerState>(initial);

  useEffect(() => {
    const onMove = (clientX: number, clientY: number) => {
      const nx = (clientX / window.innerWidth) * 2 - 1;
      const ny = -((clientY / window.innerHeight) * 2 - 1);
      pointer.current = { x: clientX, y: clientY, nx, ny };
    };

    const onPointer = (e: PointerEvent) => onMove(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) onMove(t.clientX, t.clientY);
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchmove", onTouch);
    };
  }, []);

  return pointer;
}
