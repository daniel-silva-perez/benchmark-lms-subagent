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

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  if (u_reset > 0.5) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 uv = floor(v_uv * SIM_RES) / SIM_RES + 0.5 / SIM_RES;
  vec4 prev = samp(u_prev, uv);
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

  // projection (simplified)
  float div = (e.x - w.x + n.y - s.y) * 0.5;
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
  if (u_dye < 0.5) dyeColor = vec3(1.0, 0.3, 0.05);       // fire
  else if (u_dye < 1.5) dyeColor = vec3(0.05, 0.4, 1.0);  // ocean
  else dyeColor = vec3(0.05, 1.0, 0.2);                     // matrix

  float speed = length(v2);
  vec3 col = dyeColor * (d2 * 0.8 + speed * 2.0 + temp * 0.5);
  col += vec3(0.02);

  // ASCII procedural: use density to threshold character cells
  vec2 cellUV = fract(v_uv * SIM_RES);
  float charVal = 0.0;
  float cd = clamp(d2 + speed * 0.5, 0.0, 1.0);

  // simple procedural character shapes using distance fields
  float cx = abs(cellUV.x - 0.5);
  float cy = abs(cellUV.y - 0.5);
  float dotChar = 1.0 - smoothstep(0.0, 0.12, length(cellUV - vec2(0.5)));
  float lineChar = 1.0 - smoothstep(0.0, 0.06, abs(cellUV.y - 0.5));
  float crossChar = 1.0 - smoothstep(0.0, 0.06, abs(cellUV.y - 0.5)) * 0.6
                  - smoothstep(0.0, 0.06, abs(cellUV.x - 0.5)) * 0.6;
  float hashChar = 1.0 - smoothstep(0.0, 0.08, abs(fract(cellUV.x * 3.0 + cellUV.y * 2.0) - 0.5) * 2.0);
  float boxChar = 1.0 - smoothstep(0.0, 0.06, max(cx, cy) - 0.35);
  float fillChar = 1.0 - smoothstep(0.0, 0.06, max(cx, cy) - 0.45);

  if (cd < 0.05) charVal = dotChar;
  else if (cd < 0.15) charVal = lineChar * 0.5 + dotChar * 0.5;
  else if (cd < 0.25) charVal = crossChar;
  else if (cd < 0.35) charVal = hashChar;
  else if (cd < 0.5) charVal = boxChar;
  else if (cd < 0.7) charVal = fillChar * 0.7 + boxChar * 0.3;
  else charVal = fillChar;

  // final color = ASCII char mask * fluid color
  float mask = charVal;
  col *= mask;

  gl_FragColor = vec4(col, 1.0);
}
