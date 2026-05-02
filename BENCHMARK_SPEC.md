# LMS Subagent Benchmark Project

## Spec: Interactive ASCII Fluid Simulation

A real-time, GPU-accelerated ASCII fluid simulation rendered in the browser. Think "digital lava lamp meets Matrix rain" — fluid dynamics visualized entirely with ASCII characters, running at 60fps via WebGL fragment shader.

## Requirements

### Core Features
1. **WebGL Fragment Shader** — runs fluid simulation on GPU
   - Navier-Stokes-ish fluid dynamics (simplified for real-time)
   - Density + velocity fields
   - Mouse/touch interaction (add velocity + dye)
   - Color mapping based on fluid density/velocity

2. **ASCII Rendering** — fluid field mapped to character set
   - Character density ramp: ` ·-~+=*#%@` (darkest → brightest)
   - Or full ramp: ` .'`^,:;Il!i~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$`
   - Each cell picks character based on fluid density
   - Character color based on fluid temperature/velocity

3. **Interactive Controls** (UI panel)
   - Viscosity slider
   - Diffusion rate slider
   - Dye color picker (3 presets: fire, ocean, matrix)
   - Pause/Resume
   - Reset simulation
   - Toggle fullscreen

4. **Responsive Design**
   - Works on mobile (touch support)
   - Grid auto-sizes to viewport
   - Portrait/landscape adaptive

### Tech Stack
- **Next.js 14+** (App Router)
- **TypeScript**
- **Tailwind CSS** for UI chrome
- **Raw WebGL** (no Three.js — keep it lightweight)
- **Vercel** deployment ready

### File Structure
```
app/
  page.tsx          — main page, canvas + UI overlay
  layout.tsx        — root layout, metadata
  components/
    FluidCanvas.tsx    — WebGL canvas component
    ControlPanel.tsx   — UI controls
    CharMap.ts         — ASCII character density maps
  shaders/
    fluid.frag         — fragment shader (fluid sim + ASCII render)
    fluid.vert         — vertex shader (fullscreen quad)
  hooks/
    useFluidSim.ts     — simulation state management
public/
  (empty)
```

### Shader Details
The fragment shader should:
1. Simulate 2D fluid on a grid (128x128 or 256x256 simulation resolution)
2. Advect velocity and density fields
3. Apply diffusion and projection (simplified pressure solve)
4. Sample fluid density at each pixel
5. Map density to ASCII character from texture atlas OR procedural character selection
6. Color output based on velocity magnitude + user-selected dye color

### UI Design
- Dark theme (near-black background)
- Controls as floating glassmorphism panel (top-right)
- Minimal chrome — let the simulation be the star
- Mobile: controls collapse to hamburger menu

### Performance Targets
- 60fps on mid-range devices
- Simulation grid: 128x128 minimum, 256x256 target
- Render grid: matches viewport at ~8-12px cell size

## Deliverables
1. Working Next.js app in this repo
2. README with local dev instructions
3. One-click Vercel deploy button
4. All code typed, no placeholder comments

## Constraints (Token-Efficient for 8B Model)
- Keep shaders under 200 lines
- Keep React components under 150 lines each
- Use functional patterns, minimal abstractions
- One file per concern

---

**Delegation trigger**: Build this entire project from scratch. Create all files, wire everything, make it deployable.
