import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_prev;
uniform sampler2D u_curr;
uniform vec2 u_res;
uniform vec2 u_mouse;
uniform vec2 u_mvel;
uniform float u_visc;
uniform float u_diff;
uniform float u_dt;
uniform float u_dye;
uniform float u_time;
uniform float u_reset;

#define SIM_RES 128.0
#define CELL (1.0/SIM_RES)

vec4 samp(sampler2D tex, vec2 uv) {
  return texture2D(tex, clamp(uv, 0.0, 1.0));
}

void main() {
  if (u_reset > 0.5) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 uv = floor(v_uv * SIM_RES) / SIM_RES + 0.5 / SIM_RES;
  vec4 curr = samp(u_curr, uv);

  vec2 vel = curr.xy;
  float dens = curr.z;
  float temp = curr.w;

  // advect
  vec2 back = uv - vel * u_dt * CELL * 2.0;
  vec4 ad = samp(u_curr, back);

  // diffusion + viscosity
  vec4 n = samp(u_curr, uv + vec2(0.0, CELL));
  vec4 s = samp(u_curr, uv - vec2(0.0, CELL));
  vec4 e = samp(u_curr, uv + vec2(CELL, 0.0));
  vec4 w = samp(u_curr, uv - vec2(CELL, 0.0));
  vec4 lap = (n + s + e + w) * 0.25 - curr;
  vec2 v2 = ad.xy + lap.xy * u_visc;
  float d2 = ad.z + lap.z * u_diff;

  // projection (simplified pressure)
  v2 -= vec2(
    (samp(u_curr, uv + vec2(CELL, 0.0)).x - samp(u_curr, uv - vec2(CELL, 0.0)).x),
    (samp(u_curr, uv + vec2(0.0, CELL)).y - samp(u_curr, uv - vec2(0.0, CELL)).y)
  ) * 0.25;

  // mouse interaction
  vec2 muv = u_mouse;
  float md = length(uv - muv);
  float mrad = 6.0 / SIM_RES;
  if (md < mrad) {
    float str = smoothstep(mrad, 0.0, md);
    v2 += u_mvel * str * 3.0;
    d2 += str * 2.5;
    temp += str * 0.8;
  }

  // decay
  d2 *= 0.995;
  temp *= 0.99;

  // dye color mapping
  vec3 dyeColor;
  if (u_dye < 0.5) dyeColor = vec3(1.0, 0.3, 0.05);
  else if (u_dye < 1.5) dyeColor = vec3(0.05, 0.4, 1.0);
  else dyeColor = vec3(0.05, 1.0, 0.2);

  float speed = length(v2);
  vec3 col = dyeColor * (d2 * 0.8 + speed * 2.0 + temp * 0.5);
  col += vec3(0.02);

  // ASCII procedural
  vec2 cellUV = fract(v_uv * SIM_RES);
  float cd = clamp(d2 + speed * 0.5, 0.0, 1.0);
  float cx = abs(cellUV.x - 0.5);
  float cy = abs(cellUV.y - 0.5);
  float dotChar = 1.0 - smoothstep(0.0, 0.12, length(cellUV - vec2(0.5)));
  float lineChar = 1.0 - smoothstep(0.0, 0.06, abs(cellUV.y - 0.5));
  float crossChar = 1.0 - smoothstep(0.0, 0.06, abs(cellUV.y - 0.5)) * 0.6
                  - smoothstep(0.0, 0.06, abs(cellUV.x - 0.5)) * 0.6;
  float hashChar = 1.0 - smoothstep(0.0, 0.08, abs(fract(cellUV.x * 3.0 + cellUV.y * 2.0) - 0.5) * 2.0);
  float boxChar = 1.0 - smoothstep(0.0, 0.06, max(cx, cy) - 0.35);
  float fillChar = 1.0 - smoothstep(0.0, 0.06, max(cx, cy) - 0.45);

  float charVal;
  if (cd < 0.05) charVal = dotChar;
  else if (cd < 0.15) charVal = lineChar * 0.5 + dotChar * 0.5;
  else if (cd < 0.25) charVal = crossChar;
  else if (cd < 0.35) charVal = hashChar;
  else if (cd < 0.5) charVal = boxChar;
  else if (cd < 0.7) charVal = fillChar * 0.7 + boxChar * 0.3;
  else charVal = fillChar;

  col *= charVal;
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(s));
  }
  return s;
}

function makeFBO(gl: WebGLRenderingContext, w: number, h: number) {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fb = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { tex, fb };
}

export default function FluidCanvas({
  simRef,
}: {
  simRef: React.MutableRefObject<{
    viscosity: number;
    diffusion: number;
    paused: boolean;
    reset: boolean;
    dye: "fire" | "ocean" | "matrix";
  }>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true });
    if (!gl) return;

    const SIM = 128;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uPrev = gl.getUniformLocation(prog, "u_prev");
    const uCurr = gl.getUniformLocation(prog, "u_curr");
    const uRes = gl.getUniformLocation(prog, "u_res");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");
    const uMvel = gl.getUniformLocation(prog, "u_mvel");
    const uVisc = gl.getUniformLocation(prog, "u_visc");
    const uDiff = gl.getUniformLocation(prog, "u_diff");
    const uDt = gl.getUniformLocation(prog, "u_dt");
    const uDye = gl.getUniformLocation(prog, "u_dye");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uReset = gl.getUniformLocation(prog, "u_reset");

    const fboA = makeFBO(gl, SIM, SIM);
    const fboB = makeFBO(gl, SIM, SIM);
    let read = fboA;
    let write = fboB;

    // seed initial noise
    const seed = new Uint8Array(SIM * SIM * 4);
    for (let i = 0; i < seed.length; i += 4) {
      seed[i] = Math.random() * 20;
      seed[i + 1] = (Math.random() - 0.5) * 10;
      seed[i + 2] = Math.random() * 30;
      seed[i + 3] = Math.random() * 10;
    }
    gl.bindTexture(gl.TEXTURE_2D, read.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SIM, SIM, 0, gl.RGBA, gl.UNSIGNED_BYTE, seed);

    let mouse = { x: -10, y: -10, vx: 0, vy: 0, down: false };
    const onMove = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      let cx: number, cy: number;
      if ("touches" in e) {
        if (e.touches.length === 0) return;
        cx = e.touches[0].clientX - rect.left;
        cy = e.touches[0].clientY - rect.top;
      } else {
        cx = e.clientX - rect.left;
        cy = e.clientY - rect.top;
      }
      const nx = cx / rect.width;
      const ny = 1.0 - cy / rect.height;
      mouse.vx = (nx - mouse.x) * 0.5;
      mouse.vy = (ny - mouse.y) * 0.5;
      mouse.x = nx;
      mouse.y = ny;
    };
    const onDown = () => (mouse.down = true);
    const onUp = () => {
      mouse.down = false;
      mouse.vx = 0;
      mouse.vy = 0;
    };

    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("touchmove", onMove, { passive: true });
    canvas.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("touchend", onUp);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      if (simRef.current.paused) return;

      gl.useProgram(prog);
      gl.bindFramebuffer(gl.FRAMEBUFFER, write.fb);
      gl.viewport(0, 0, SIM, SIM);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, read.tex);
      gl.uniform1i(uPrev, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, read.tex);
      gl.uniform1i(uCurr, 1);

      gl.uniform2f(uRes, SIM, SIM);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform2f(uMvel, mouse.vx, mouse.vy);
      gl.uniform1f(uVisc, simRef.current.viscosity);
      gl.uniform1f(uDiff, simRef.current.diffusion);
      gl.uniform1f(uDt, dt);
      gl.uniform1f(
        uDye,
        simRef.current.dye === "fire" ? 0.0 : simRef.current.dye === "ocean" ? 1.0 : 2.0
      );
      gl.uniform1f(uTime, t / 1000);
      gl.uniform1f(uReset, simRef.current.reset ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // swap
      [read, write] = [write, read];

      // render to screen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, read.tex);
      gl.uniform1i(uPrev, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, read.tex);
      gl.uniform1i(uCurr, 1);
      gl.uniform1f(uReset, 0.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      canvas.removeEventListener("touchmove", onMove);
      canvas.removeEventListener("touchstart", onDown);
      window.removeEventListener("touchend", onUp);
      window.removeEventListener("resize", resize);
    };
  }, [simRef]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ imageRendering: "auto" }}
    />
  );
}
