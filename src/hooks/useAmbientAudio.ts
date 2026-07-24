import { useCallback, useEffect, useRef, useState } from "react";

/** Soft generated night drone — starts silent until the user toggles it on. */
export function useAmbientAudio() {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const nodesRef = useRef<OscillatorNode[]>([]);

  const ensureGraph = useCallback(async () => {
    if (ctxRef.current) return ctxRef.current;

    const ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const freqs = [55, 82.5, 110, 164.8];
    const nodes: OscillatorNode[] = [];

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;

      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.045 : 0.018;

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.05 + i * 0.02;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.008;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);

      osc.connect(g);
      g.connect(master);
      osc.start();
      lfo.start();
      nodes.push(osc);
    });

    // Soft noise bed via filtered buffer
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.15;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    filter.Q.value = 0.5;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.035;
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start();

    ctxRef.current = ctx;
    gainRef.current = master;
    nodesRef.current = nodes;
    return ctx;
  }, []);

  const setEnabledSafe = useCallback(
    async (next: boolean) => {
      const ctx = await ensureGraph();
      if (ctx.state === "suspended") await ctx.resume();
      const gain = gainRef.current;
      if (!gain) return;

      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(next ? 0.55 : 0, now + 1.4);
      setEnabled(next);
    },
    [ensureGraph],
  );

  const toggle = useCallback(() => {
    void setEnabledSafe(!enabled);
  }, [enabled, setEnabledSafe]);

  useEffect(() => {
    return () => {
      nodesRef.current.forEach((n) => {
        try {
          n.stop();
        } catch {
          /* already stopped */
        }
      });
      void ctxRef.current?.close();
      ctxRef.current = null;
    };
  }, []);

  return { enabled, toggle };
}
