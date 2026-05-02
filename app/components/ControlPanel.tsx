"use client";

import { useState } from "react";

export default function ControlPanel({
  simRef,
  updateSim,
  visible,
}: {
  simRef: React.MutableRefObject<{
    viscosity: number;
    diffusion: number;
    paused: boolean;
    reset: boolean;
    dye: "fire" | "ocean" | "matrix";
  }>;
  updateSim: (key: string, val: unknown) => void;
  visible: boolean;
}) {
  const [visc, setVisc] = useState(0.0001);
  const [diff, setDiff] = useState(0.0002);
  const [paused, setPaused] = useState(false);
  const [dye, setDye] = useState<"fire" | "ocean" | "matrix">("fire");

  const dyes: { key: "fire" | "ocean" | "matrix"; label: string }[] = [
    { key: "fire", label: "Fire" },
    { key: "ocean", label: "Ocean" },
    { key: "matrix", label: "Matrix" },
  ];

  if (!visible) return null;

  return (
    <div className="absolute top-4 right-4 z-10 w-64 p-4 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-sm shadow-2xl max-md:mt-12">
      <h2 className="mb-3 font-semibold text-white/90">Fluid Controls</h2>

      <div className="mb-3">
        <label className="block mb-1 text-white/70">Viscosity</label>
        <input
          type="range"
          min={0}
          max={0.001}
          step={0.00001}
          value={visc}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            setVisc(v);
            updateSim("viscosity", v);
          }}
          className="w-full accent-orange-400"
        />
        <div className="text-right text-xs text-white/50">{visc.toFixed(5)}</div>
      </div>

      <div className="mb-3">
        <label className="block mb-1 text-white/70">Diffusion</label>
        <input
          type="range"
          min={0}
          max={0.001}
          step={0.00001}
          value={diff}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            setDiff(v);
            updateSim("diffusion", v);
          }}
          className="w-full accent-orange-400"
        />
        <div className="text-right text-xs text-white/50">{diff.toFixed(5)}</div>
      </div>

      <div className="mb-3">
        <label className="block mb-1 text-white/70">Dye</label>
        <div className="flex gap-2">
          {dyes.map((d) => (
            <button
              key={d.key}
              onClick={() => {
                setDye(d.key);
                updateSim("dye", d.key);
              }}
              className={`flex-1 py-1 rounded-md text-xs font-medium transition-colors ${
                dye === d.key
                  ? "bg-white/20 text-white"
                  : "bg-white/5 text-white/60 hover:bg-white/10"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => {
            const p = !paused;
            setPaused(p);
            updateSim("paused", p);
          }}
          className="flex-1 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white/90 text-xs font-medium transition-colors"
        >
          {paused ? "Resume" : "Pause"}
        </button>
        <button
          onClick={() => updateSim("reset", true)}
          className="flex-1 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white/90 text-xs font-medium transition-colors"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
