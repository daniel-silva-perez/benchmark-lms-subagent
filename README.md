# ASCII Fluid Simulation

GPU-accelerated ASCII fluid simulation built with Next.js 14, TypeScript, Tailwind CSS, and raw WebGL.

## Features
- Real-time Navier-Stokes-ish fluid dynamics on GPU
- Procedural ASCII rendering mapped to fluid density
- Mouse / touch interaction to inject velocity and dye
- Interactive controls: viscosity, diffusion, dye color, pause, reset
- Responsive design with mobile touch support

## Local Development
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

## Deploy
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/daniel-silva-perez/benchmark-lms-subagent)

## Tech Stack
- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- Raw WebGL (no Three.js)
