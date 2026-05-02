# ASCII Fluid Simulation

Interactive browser demo that renders a GPU-accelerated fluid simulation as procedural ASCII art. Built with Next.js, TypeScript, Tailwind CSS, and raw WebGL.

**Live demo:** https://benchmark-lms-subagent.vercel.app

## What It Shows

- Real-time fluid-style motion on the GPU
- ASCII density rendering mapped from simulation state
- Mouse and touch interaction for velocity/dye input
- Controls for viscosity, diffusion, color, pause, and reset
- Responsive browser UI without a heavy graphics framework

## Why It Matters

This is a compact proof of product-quality frontend execution: low-level rendering, interactive controls, responsive behavior, and deployable polish in one browser surface.

## Tech Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- Raw WebGL

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.
