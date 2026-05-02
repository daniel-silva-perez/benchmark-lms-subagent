"use client";

import { useRef, useState, useCallback } from "react";
import FluidCanvas from "./components/FluidCanvas";
import ControlPanel from "./components/ControlPanel";

export default function Home() {
  const simRef = useRef({
    viscosity: 0.0001,
    diffusion: 0.0002,
    paused: false,
    reset: false,
    dye: "fire" as "fire" | "ocean" | "matrix",
  });

  const [showControls, setShowControls] = useState(true);

  const updateSim = useCallback((key: string, val: unknown) => {
    const s = simRef.current as Record<string, unknown>;
    s[key] = val;
    if (key === "reset") setTimeout(() => (s.reset = false), 50);
  }, []);

  return (
    <main className="relative w-screen h-screen bg-black overflow-hidden">
      <FluidCanvas simRef={simRef} />
      <button
        onClick={() => setShowControls((p) => !p)}
        className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-colors md:hidden"
        aria-label="Toggle controls"
      >
        ☰
      </button>
      <ControlPanel
        simRef={simRef}
        updateSim={updateSim}
        visible={showControls}
      />
    </main>
  );
}
