import { createFrameLimit } from './frame-limit.js';
import { SHADER_IDS } from './bg-effects.js';

// Composites the enabled background effects in one WebGL pass.

const STYLE_ID = 'soundcloud-tempo-oil-style';
const OIL_CSS = `
.soundcloud-tempo-oil {
  position: fixed;
  inset: 0;
  z-index: -5;
  overflow: hidden;
  pointer-events: none;
  contain: strict;
  background: var(--tempo-page-ground, #000);
}
.soundcloud-tempo-oil canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  image-rendering: auto !important;
}
html[data-tempo-oil-spill="true"] body,
html[data-tempo-bg-fx="true"] body {
  isolation: isolate;
}
html[data-tempo-oil-spill="true"] .soundcloud-tempo-starfield,
html[data-tempo-bg-fx="true"] .soundcloud-tempo-starfield {
  z-index: -3 !important;
}
@media (forced-colors: active) {
  .soundcloud-tempo-oil { display: none !important; }
}
`;

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_res;
uniform float u_bass;
uniform float u_mid;
uniform float u_treble;
uniform float u_energy;
uniform float u_beat;
uniform vec3 u_ground;
uniform vec3 u_accent;
uniform vec3 u_accent2;
uniform vec3 u_prismA;
uniform vec3 u_prismB;
uniform float u_prismCustom;
uniform float u_isLight;
uniform float u_syncTheme;

// Each shader vec3 = (intensity 0..2, size 0.4..2.5, integrated phase); intensity <= 0.001 = off
uniform vec3 u_oil;
uniform vec3 u_prism;
uniform vec3 u_ripple;
uniform vec3 u_plasma;
uniform vec3 u_vortex;
uniform vec3 u_aurora;

const mat2 R1 = mat2(0.80, 0.60, -0.60, 0.80);

// Fast analytic C-infinity oil height matching the original wide sweeping OLED mercury look
float oilField(vec2 p, float t, float bass, float mid, float energy) {
  vec2 w = p * 1.48;
  vec2 q = vec2(
    sin(w.y * 1.35 + t * 0.42 + cos(w.x * 1.18 - t * 0.31)),
    cos(w.x * 1.28 - t * 0.36 + sin(w.y * 1.24 + t * 0.34))
  );
  w += q * (0.82 + bass * 0.44);
  vec2 r = vec2(
    sin(w.y * 1.92 - w.x * 0.96 + t * 0.32 + mid * 0.46),
    cos(w.x * 1.84 + w.y * 1.08 - t * 0.29 - mid * 0.42)
  );
  w += r * (0.66 + energy * 0.34);
  vec2 s = vec2(cos(w.y * 1.45 + q.y * 0.90), sin(w.x * 1.45 - q.x * 0.90));
  w += s * 0.34;
  float f1 = sin(w.x * 1.55 + cos(w.y * 1.48 + t * 0.24));
  float f2 = cos(w.y * 1.82 - w.x * 1.12 - t * 0.27);
  float f3 = sin((w.x - w.y) * 2.10 + r.x * 0.92 - t * 0.21);
  return 0.50 + 0.24 * f1 + 0.17 * f2 + 0.09 * f3;
}

// Fast optical lens displacement vector for Prism Distortion (like Prism Warp refraction!)
vec2 prismDisp(vec2 p, float t, float sz, float bass) {
  vec2 q = p * (1.85 / sz);
  float w1 = sin(q.x * 1.7 + t * 0.65 + cos(q.y * 1.5 - t * 0.48));
  float w2 = cos(q.y * 1.8 - t * 0.58 + sin(q.x * 1.4 + t * 0.52));
  vec2 d = vec2(w1, w2);
  d = R1 * d + 0.45 * vec2(sin(q.y * 3.1 + w1 * 1.8 - t * 0.4), cos(q.x * 2.9 + w2 * 1.8 + t * 0.36));
  return d * (0.042 + bass * 0.028);
}

// Fast interfering circular glass ripples (returns xy refraction offset + z caustic glint)
vec3 rippleField(vec2 p, float t, float sz, float bass, float beat) {
  float invS = 1.0 / sz;
  vec2 c1 = vec2(sin(t * 0.31) * 0.46, cos(t * 0.27) * 0.30);
  vec2 c2 = vec2(cos(t * 0.23 + 2.1) * 0.52, sin(t * 0.29 + 1.4) * 0.34);
  vec2 v1 = p - c1;
  vec2 v2 = p - c2;
  float d1 = length(v1) + 0.001;
  float d2 = length(v2) + 0.001;
  float ph1 = d1 * 12.5 * invS - t * 2.9;
  float ph2 = d2 * 10.2 * invS - t * 2.4;
  float env1 = exp(-d1 * 0.85 * invS);
  float env2 = exp(-d2 * 0.90 * invS);
  float w1 = sin(ph1) * env1;
  float w2 = sin(ph2) * env2;
  float c1Cos = cos(ph1) * env1;
  float c2Cos = cos(ph2) * env2;
  vec2 offs = (v1 / d1) * c1Cos * 0.036 + (v2 / d2) * c2Cos * 0.030;
  offs *= (1.0 + bass * 0.75 + beat * 0.65);
  float crest = pow(max(0.0, 0.5 * (w1 + w2) + 0.35), 4.0) * (1.0 + bass * 0.85 + beat * 0.7);
  float ring = smoothstep(0.18, 0.0, abs(fract(d1 * 1.8 * invS - t * 0.42) - 0.5)) * env1 * (0.35 + beat * 0.9);
  return vec3(offs, crest + ring * 0.65);
}

// Evaluate base scene at a UV coordinate (called per-channel when Prism Distortion splits RGB!)
vec3 evalBase(vec2 uv, vec3 c1, vec3 c2, vec3 baseGround) {
  vec3 col = baseGround;

  // 1. Oil Spill — liquid mercury folds
  if (u_oil.x > 0.001) {
    float ot = u_oil.z;
    vec2 op = uv / u_oil.y;
    float rDist = length(op);
    float shock = sin(rDist * 7.2 - ot * 3.8) * exp(-rDist * 1.3) * u_beat * 0.11;
    op += normalize(op + vec2(0.0001)) * shock;

    float h0 = oilField(op, ot, u_bass, u_mid, u_energy);
#ifdef OIL_DERIVATIVES
    vec2 grad = vec2(dFdx(h0), dFdy(h0)) * (min(u_res.x, u_res.y) * u_oil.y / 1.45);
#else
    float eps = 0.022;
    float hx = oilField(op + vec2(eps, 0.0), ot, u_bass, u_mid, u_energy);
    float hy = oilField(op + vec2(0.0, eps), ot, u_bass, u_mid, u_energy);

    vec2 grad = vec2(hx - h0, hy - h0) / eps;
#endif
    float steep = 2.55 + u_bass * 1.15;
    vec3 N = normalize(vec3(-grad.x * steep, -grad.y * steep, 1.0));
    vec3 L1 = normalize(vec3(cos(ot * 0.18), sin(ot * 0.15), 0.35));
    vec3 L2 = normalize(vec3(-L1.x * 0.85, -L1.y * 0.85, 0.45));
    vec3 H1 = normalize(L1 + vec3(0.0, 0.0, 1.0));

    float ndl = max(dot(N, L1), 0.0);
    float ndl2 = max(dot(N, L2), 0.0);
    float spec = pow(max(dot(N, H1), 0.0), 18.0);
    float fres = pow(1.0 - max(N.z, 0.0), 2.3);

    float thresh = 0.48 - u_bass * 0.085 - u_beat * 0.03;
    float foldMask = smoothstep(thresh, thresh + 0.23, h0);
    float crest1 = smoothstep(0.054, 0.0, abs(h0 - (thresh + 0.095)));
    float crest2 = smoothstep(0.040, 0.0, abs(h0 - (thresh + 0.245))) * 0.55;

    float filmPh = h0 * 2.5 + dot(N.xy, L1.xy) * 0.72 + ot * 0.1;
    vec3 rainbow = 0.5 + 0.5 * cos(6.28318 * (filmPh + vec3(0.0, 0.16, 0.34)));
    vec3 themeBlend = mix(c1, c2, 0.5 + 0.5 * sin(filmPh * 2.4 + uv.x * 0.9));
    vec3 crestTint = mix(rainbow, themeBlend, u_syncTheme * 0.94);

    float inten = u_oil.x;
    if (u_isLight < 0.5) {
      float bodyLum = foldMask * (ndl * 0.24 + ndl2 * 0.10) * (1.0 + u_bass * 0.95);
      float crestLum = (crest1 + crest2) * (0.24 + ndl * 0.32 + u_bass * 0.42 + u_beat * 0.28);
      float specLum = spec * foldMask * (0.42 + u_bass * 0.65) + fres * foldMask * 0.16;
      vec3 foldCol = mix(vec3(0.68, 0.71, 0.76), mix(c2, c1, 0.35), u_syncTheme * 0.78);
      vec3 rimCol = mix(vec3(0.88, 0.90, 0.94), crestTint, 0.14 + u_syncTheme * 0.80 + u_energy * 0.24 + u_treble * 0.14);
      col += (foldCol * bodyLum + rimCol * (crestLum * 0.85 + specLum * 0.75)) * inten;
    } else {
      float shade = foldMask * (ndl * 0.15 + fres * 0.10) * (1.0 + u_bass * 0.65);
      float crestLum = (crest1 + crest2) * (0.16 + u_bass * 0.24 + u_beat * 0.18);
      col = mix(col, mix(baseGround * 0.74, crestTint, 0.22 + u_syncTheme * 0.68 + u_energy * 0.20), clamp((shade + crestLum) * inten, 0.0, 0.58));
      col += mix(vec3(1.0), crestTint, u_syncTheme * 0.35) * spec * foldMask * 0.24 * inten;
    }
  }

  // 2. Iridescent Silk — holographic contour interference mesh
  if (u_plasma.x > 0.001) {
    float pt = u_plasma.z;
    vec2 sp = uv * (1.75 / u_plasma.y);
    vec2 v = sp + vec2(sin(sp.y * 1.6 + pt * 0.55), cos(sp.x * 1.5 - pt * 0.48)) * (0.65 + u_mid * 0.35);
    float band = sin(v.x * 2.2 + cos(v.y * 2.0 + pt * 0.45) * 1.5) * cos(v.y * 1.9 - v.x * 0.8 - pt * 0.38);
    float ribbon = smoothstep(0.28, 0.0, abs(band)) * 0.65 + smoothstep(0.55, 0.95, abs(band)) * 0.35;
    float ph = band * 1.4 + v.x * 0.35 + pt * 0.14;
    vec3 holo = 0.5 + 0.5 * cos(6.28318 * (ph + vec3(0.0, 0.28, 0.58)));
    vec3 silkCol = mix(holo, mix(c1, c2, 0.5 + 0.5 * sin(ph * 2.4)), u_syncTheme * 0.82);
    float amt = ribbon * (0.28 + u_mid * 0.22 + u_bass * 0.16) * u_plasma.x;
    if (u_isLight < 0.5) col += silkCol * amt;
    else col = mix(col, silkCol, clamp(amt * 0.55, 0.0, 0.42));
  }

  if (u_aurora.x > 0.001) {
    float at = u_aurora.z;
    vec2 ap = uv / u_aurora.y;
    float bend = sin(ap.y * 1.4 + at * 0.28) * (0.25 + u_bass * 0.22)
      + sin(ap.y * 2.8 - at * 0.19) * (0.10 + u_mid * 0.12);
    float curtains = 0.5 + 0.5 * cos((ap.x + bend) * 7.0 + sin(ap.y + at * 0.16));
    float veil = smoothstep(0.35, 0.94, curtains) * exp(-abs(ap.y) * 0.55);
    vec3 auroraColor = mix(c1, c2, 0.5 + 0.5 * sin(ap.x * 2.0 + at * 0.12));
    float amount = veil * (0.16 + u_mid * 0.16 + u_bass * 0.12) * u_aurora.x;
    if (u_isLight < 0.5) col += auroraColor * amount;
    else col = mix(col, auroraColor, clamp(amount, 0.0, 0.38));
  }

  // 3. Warp Depth — kinetic gravitational lens rings + stardust streaks
  if (u_vortex.x > 0.001) {
    float vt = u_vortex.z;
    vec2 vp = uv / u_vortex.y;
    float rad = length(vp) + 0.001;
    float ang = atan(vp.y, vp.x);
    float swirl = ang + 1.45 / (rad + 0.42) + vt * 0.32;
    float depth = log(rad + 0.18) * 3.2 - vt * 1.15;
    float rings = smoothstep(0.14, 0.0, abs(fract(depth) - 0.5)) * smoothstep(0.05, 0.35, rad);
    float spokes = pow(max(0.0, sin(swirl * 6.0 + sin(depth * 2.0))), 6.0) * smoothstep(0.08, 0.55, rad);
    float glow = (rings * 0.52 + spokes * 0.48) * exp(-rad * 0.65) * (0.42 + u_treble * 0.38 + u_bass * 0.32) * u_vortex.x;
    vec3 vCol = mix(0.5 + 0.5 * cos(6.28318 * (depth * 0.25 + vec3(0.0, 0.2, 0.45))), mix(c1, c2, clamp(rad * 0.85, 0.0, 1.0)), u_syncTheme * 0.84);
    if (u_isLight < 0.5) col += vCol * glow;
    else col = mix(col, vCol, clamp(glow * 0.52, 0.0, 0.40));
  }

  return col;
}

void main() {
  float minDim = max(1.0, min(u_res.x, u_res.y));
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / minDim * 1.45;

  vec3 c1 = u_accent;
  vec3 c2 = u_accent2;
  vec3 neutralGround = u_isLight < 0.5 ? vec3(0.025, 0.028, 0.036) : vec3(0.945, 0.950, 0.962);
  vec3 baseGround = mix(neutralGround, u_ground, u_syncTheme);

  // Apply Liquid Glass Ripple refraction offset BEFORE sampling underlying shaders!
  float rippleGlint = 0.0;
  if (u_ripple.x > 0.001) {
    vec3 rip = rippleField(uv, u_ripple.z, u_ripple.y, u_bass, u_beat);
    uv += rip.xy * u_ripple.x;
    rippleGlint = rip.z * u_ripple.x;
  }

  vec3 col;
  // Prism Distortion: optical chromatic dispersion warping underlying shaders + focal caustics!
  if (u_prism.x > 0.001) {
    float pt = u_prism.z;
    vec2 disp = prismDisp(uv, pt, u_prism.y, u_bass) * u_prism.x;
    vec2 chroma = disp * 0.55;
    bool hasBase = (u_oil.x > 0.001) || (u_plasma.x > 0.001) || (u_vortex.x > 0.001) || (u_aurora.x > 0.001);
    if (hasBase) {
      vec3 sPlus = evalBase(uv + disp + chroma, c1, c2, baseGround);
      vec3 sMid = evalBase(uv + disp, c1, c2, baseGround);
      vec3 sMinus = evalBase(uv + disp - chroma, c1, c2, baseGround);
      // Classic RGB rainbow prism split when Sync OFF; theme dual-hue optical fringe split when Sync ON!
      vec3 rgbSplit = vec3(sPlus.r, sMid.g, sMinus.b);
      float lPlus = dot(sPlus - baseGround, vec3(0.299, 0.587, 0.114));
      float lMinus = dot(sMinus - baseGround, vec3(0.299, 0.587, 0.114));
      vec3 pCol1 = mix(c1, u_prismA, u_prismCustom);
      vec3 pCol2 = mix(c2, u_prismB, u_prismCustom);
      float useDual = max(u_syncTheme * 0.90, u_prismCustom * 0.96);
      vec3 themedSplit = sMid + pCol1 * max(0.0, lPlus - lMinus) * 1.15 + pCol2 * max(0.0, lMinus - lPlus) * 1.15;
      col = mix(rgbSplit, themedSplit, useDual);
    } else {
      col = baseGround;
    }
    // Dispersive prismatic caustic light filaments along the optical focal ridges
    vec2 ca = (uv + disp * 2.2) * (2.6 / u_prism.y);
    float cR = smoothstep(0.18, 0.0, abs(sin(ca.x + pt * 0.55 + cos(ca.y - pt * 0.42))));
    float cG = smoothstep(0.18, 0.0, abs(sin(ca.x + 0.16 + pt * 0.55 + cos(ca.y - 0.12 - pt * 0.42))));
    float cB = smoothstep(0.18, 0.0, abs(sin(ca.x + 0.32 + pt * 0.55 + cos(ca.y - 0.24 - pt * 0.42))));
    vec3 spectral = vec3(cR, cG, cB);
    vec3 pCa1 = mix(c1, u_prismA, u_prismCustom);
    vec3 pCa2 = mix(c2, u_prismB, u_prismCustom);
    vec3 dualCaustic = pCa1 * cR + mix(pCa1, pCa2, 0.5) * cG * 0.65 + pCa2 * cB;
    vec3 prismTint = mix(spectral, dualCaustic, max(u_syncTheme * 0.92, u_prismCustom * 0.96));
    float cAmt = (0.22 + u_treble * 0.26 + u_bass * 0.18) * u_prism.x;
    if (u_isLight < 0.5) col += prismTint * cAmt;
    else col = mix(col, mix(baseGround * 0.72, prismTint, 0.72), clamp(cAmt * 0.56, 0.0, 0.44));
  } else {
    col = evalBase(uv, c1, c2, baseGround);
  }

  // Add crisp glass-surface specular glints from Liquid Ripples
  if (rippleGlint > 0.001) {
    vec3 rTint = mix(vec3(0.82, 0.88, 0.98), mix(c1, c2, 0.45), u_syncTheme * 0.72);
    if (u_isLight < 0.5) col += rTint * rippleGlint * 0.24;
    else col = mix(col, rTint, clamp(rippleGlint * 0.18, 0.0, 0.32));
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function parseRgbString(raw, fallback) {
  const m = String(raw || '').match(/\d+/g);
  if (m && m.length >= 3) return [Number(m[0]), Number(m[1]), Number(m[2])];
  return fallback;
}

function parseHexColor(raw, fallback) {
  const s = String(raw || '').trim();
  if (!s) return fallback;
  if (s.startsWith('rgb') || /^\d+\s*,/.test(s)) return parseRgbString(s, fallback);
  const h = s.replace('#', '');
  if (/^[0-9a-f]{3}$/i.test(h)) {
    return [
      parseInt(h[0] + h[0], 16),
      parseInt(h[1] + h[1], 16),
      parseInt(h[2] + h[2], 16),
    ];
  }
  if (/^[0-9a-f]{6}$/i.test(h)) {
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
    ];
  }
  return fallback;
}

function readThemeColors(doc) {
  const win = doc.defaultView;
  const root = doc.documentElement;
  if (!win?.getComputedStyle || !root) {
    return {
      ground: [0, 0, 0],
      accent: [255, 85, 0],
      accent2: [122, 162, 255],
      isLight: false,
    };
  }
  const cs = win.getComputedStyle(root);
  const ground = parseHexColor(cs.getPropertyValue('--tempo-page-ground'), [0, 0, 0]);
  const accent = parseHexColor(cs.getPropertyValue('--tempo-page-accent'), [255, 85, 0]);
  const raw2 =
    cs.getPropertyValue('--tempo-theme-accent2').trim() ||
    cs.getPropertyValue('--tempo-ambient-rgb-2').trim();
  const accent2 = parseHexColor(raw2, [
    Math.min(255, Math.round(accent[2] * 0.8 + 55)),
    Math.min(255, Math.round(accent[0] * 0.5 + 85)),
    Math.min(255, Math.round(accent[1] * 0.7 + 90)),
  ]);
  const lum = (0.2126 * ground[0] + 0.7152 * ground[1] + 0.0722 * ground[2]) / 255;
  return { ground, accent, accent2, isLight: lum > 0.52 };
}

function createGlRenderer(canvas) {
  const opts = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  };
  const webgl2 = canvas.getContext('webgl2', opts);
  const gl = webgl2 ||
    canvas.getContext('webgl', opts) ||
    canvas.getContext('experimental-webgl', opts);
  if (!gl) return null;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  };

  // Screen-space derivatives avoid two extra oil-field evaluations per prism channel.
  const derivatives = webgl2 || gl.getExtension('OES_standard_derivatives');
  const version = webgl2 ? '#version 300 es\n' : '';
  const extension = !webgl2 && derivatives ? '#extension GL_OES_standard_derivatives : enable\n' : '';
  const vertex = webgl2 ? VERT_SRC.replace('attribute ', 'in ') : VERT_SRC;
  const fragment = webgl2 ? FRAG_SRC.replace('void main()', 'out vec4 color; void main()').replace('gl_FragColor', 'color') : FRAG_SRC;
  const vs = compile(gl.VERTEX_SHADER, version + vertex);
  const fs = compile(gl.FRAGMENT_SHADER, version + extension + (derivatives ? '#define OIL_DERIVATIVES\n' : '') + fragment);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  // LINK_STATUS and location queries can block the main thread while drivers compile.
  const uni = {};
  function prepare() {
    if (gl.isContextLost()) return false;
    if (parallel && !gl.getProgramParameter(prog, parallel.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.useProgram(prog);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    for (const name of [
      'u_res',
      'u_bass',
      'u_mid',
      'u_treble',
      'u_energy',
      'u_beat',
      'u_ground',
      'u_accent',
      'u_accent2',
      'u_prismA',
      'u_prismB',
      'u_prismCustom',
      'u_isLight',
      'u_syncTheme',
      'u_oil',
      'u_prism',
      'u_ripple',
      'u_plasma',
      'u_vortex',
      'u_aurora',
    ]) {
      uni[name] = gl.getUniformLocation(prog, name);
    }
    return true;
  }

  return {
    prepare,
    resize(w, h, renderScale = 1) {
      const maxDim = Math.max(w, h, 1);
      // The persisted 1x setting is the balanced preset. 2x renders at
      // display density, without the previous 640 px ceiling.
      const density = canvas.ownerDocument.defaultView?.devicePixelRatio || 1;
      const scale = Math.min(density * renderScale * 0.5, 4096 / maxDim);
      const cw = Math.max(1, Math.round(w * scale));
      const ch = Math.max(1, Math.round(h * scale));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uni.u_res, canvas.width, canvas.height);
    },
    draw(s) {
      gl.uniform1f(uni.u_bass, s.bass);
      gl.uniform1f(uni.u_mid, s.mid);
      gl.uniform1f(uni.u_treble, s.treble);
      gl.uniform1f(uni.u_energy, s.energy);
      gl.uniform1f(uni.u_beat, s.beat);
      gl.uniform3f(uni.u_ground, s.ground[0] / 255, s.ground[1] / 255, s.ground[2] / 255);
      gl.uniform3f(uni.u_accent, s.accent[0] / 255, s.accent[1] / 255, s.accent[2] / 255);
      gl.uniform3f(uni.u_accent2, s.accent2[0] / 255, s.accent2[1] / 255, s.accent2[2] / 255);
      gl.uniform3f(uni.u_prismA, s.prismA[0] / 255, s.prismA[1] / 255, s.prismA[2] / 255);
      gl.uniform3f(uni.u_prismB, s.prismB[0] / 255, s.prismB[1] / 255, s.prismB[2] / 255);
      gl.uniform1f(uni.u_prismCustom, s.prismCustom ? 1 : 0);
      gl.uniform1f(uni.u_isLight, s.isLight ? 1 : 0);
      gl.uniform1f(uni.u_syncTheme, s.syncTheme ? 1 : 0);

      for (const id of SHADER_IDS) {
        const layer = s.layers[id];
        const loc = uni['u_' + id];
        if (!layer?.enabled) gl.uniform3f(loc, 0, 1, 0);
        else gl.uniform3f(loc, layer.intensity / 100, layer.size, s.phases[id]);
      }

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    dispose() {
      try {
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {}
    },
  };
}

// Lightweight Canvas 2D fallback only when WebGL is unavailable
function create2dRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;
  canvas.style.filter = 'blur(1.4px)';
  let img = null;
  let buf32 = null;
  let yOffsets = null;
  const pack = (r, g, b) => (255 << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);

  return {
    prepare: () => true,
    resize(w, h, renderScale = 1) {
      const ar = Math.max(0.5, Math.min(2.5, w / Math.max(1, h)));
      const ch = Math.max(1, Math.round(76 * renderScale));
      const cw = Math.max(1, Math.round(Math.max(64, Math.min(144, 76 * ar)) * renderScale));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
        img = ctx.createImageData(cw, ch);
        buf32 = new Uint32Array(img.data.buffer);
        yOffsets = new Float64Array(cw);
      }
    },
    draw(s) {
      if (!img || !buf32) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const active = SHADER_IDS.find((id) => s.layers[id]?.enabled) || 'oil';
      const t = s.phases[active];
      const sz = s.layers[active]?.size || 1;
      const gr = s.ground;
      const ac = s.syncTheme ? s.accent : [210, 215, 225];
      const light = s.isLight;
      const delta = 3.1 / (ch * sz);
      for (let x = 0; x < cw; x++) {
        const nx = (x - cw / 2) * delta;
        yOffsets[x] = Math.cos(nx * 1.25 - t * 0.48) * (0.68 + s.mid * 0.4);
      }
      let idx = 0;
      for (let y = 0; y < ch; y++) {
        const ny = (y - ch / 2) * delta;
        const xOffset = Math.sin(ny * 1.45 + t * 0.55) * (0.68 + s.bass * 0.45);
        for (let x = 0; x < cw; x++) {
          const wx = (x - cw / 2) * delta + xOffset;
          const wy = ny + yOffsets[x];
          const f =
            0.5 +
            0.28 * Math.sin(wx * 1.7 + Math.cos(wy * 1.5 + t * 0.35)) +
            0.22 * Math.cos(wy * 1.9 - wx * 0.85 - t * 0.42);
          const k = Math.max(0, Math.min(1, (f - 0.52) / 0.28)) * 0.42;
          const r = light ? Math.round(gr[0] + (ac[0] - gr[0]) * k) : Math.min(255, Math.round(gr[0] + ac[0] * k));
          const g = light ? Math.round(gr[1] + (ac[1] - gr[1]) * k) : Math.min(255, Math.round(gr[1] + ac[1] * k));
          const b = light ? Math.round(gr[2] + (ac[2] - gr[2]) * k) : Math.min(255, Math.round(gr[2] + ac[2] * k));
          buf32[idx++] = pack(r, g, b);
        }
      }
      ctx.putImageData(img, 0, 0);
    },
    dispose() {
      img = null;
      buf32 = null;
    },
  };
}

export function createOilSpill(doc, { animate = true, readAudio = null, config = null } = {}) {
  if (!doc?.body) return null;
  const win = doc.defaultView || window;

  if (!doc.getElementById(STYLE_ID)) {
    const style = doc.createElement('style');
    style.id = STYLE_ID;
    style.textContent = OIL_CSS;
    (doc.head || doc.documentElement).append(style);
  }

  const root = doc.createElement('div');
  root.className = 'soundcloud-tempo-oil';
  root.setAttribute('aria-hidden', 'true');
  let canvas = doc.createElement('canvas');
  root.append(canvas);
  doc.body.prepend(root);

  let renderer = createGlRenderer(canvas) || create2dRenderer(canvas);
  if (!renderer) {
    root.remove();
    return null;
  }
  let preparing = true;
  let contextLost = false;

  let palette = readThemeColors(doc);
  let targetPalette = palette;
  let disposed = false;
  let canAnimate = Boolean(animate);
  let rafId = 0;
  let lastTs = 0;
  let state = config || {
    syncTheme: true,
    oil: { enabled: true, intensity: 100, size: 1, speed: 1 },
    prism: { enabled: false, intensity: 100, size: 1, speed: 1 },
    ripple: { enabled: false, intensity: 100, size: 1, speed: 1 },
    plasma: { enabled: false, intensity: 100, size: 1, speed: 1 },
    vortex: { enabled: false, intensity: 100, size: 1, speed: 1 },
  };

  const phases = Object.fromEntries(SHADER_IDS.map((id) => [id, 1.8]));
  let sBass = 0;
  let sMid = 0;
  let sTreble = 0;
  let sEnergy = 0;
  let avgBass = 0;
  let beat = 0;

  function setting(value, min, max) {
    const n = Number(value);
    return value == null || !Number.isFinite(n) ? 1 : Math.max(min, Math.min(max, n));
  }

  function resize() {
    if (disposed || preparing || !renderer) return;
    const w = Math.max(240, win.innerWidth || 1280);
    const h = Math.max(160, win.innerHeight || 720);
    renderer.resize(w, h, setting(state.renderScale, 0.5, 2));
  }

  function stepAudio(dt) {
    let sample = null;
    if (canAnimate && state.audioResponse !== 0 && typeof readAudio === 'function') {
      try {
        sample = readAudio();
      } catch {
        sample = null;
      }
    }
    const value = (v) => sample?.active && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
    const rawBass = value(sample?.bass);
    const rawMid = value(sample?.mid);
    const rawTreble = value(sample?.treble);
    const rawEnergy = value(sample?.energy);

    const kAtt = 1 - Math.exp(-dt * 35);
    const kDec = 1 - Math.exp(-dt * 8);
    sBass += (rawBass - sBass) * (rawBass > sBass ? kAtt : kDec);
    sMid += (rawMid - sMid) * (rawMid > sMid ? kAtt * 0.85 : kDec);
    sTreble += (rawTreble - sTreble) * (rawTreble > sTreble ? kAtt : kDec * 1.2);
    sEnergy += (rawEnergy - sEnergy) * (rawEnergy > sEnergy ? kAtt : kDec);

    // Detect a new attack against the recent floor even on heavily limited tracks.
    const rise = Math.max(0, rawBass - avgBass);
    avgBass += (rawBass - avgBass) * (1 - Math.exp(-dt * 6));
    beat = Math.max(beat * Math.exp(-dt * 9), Math.min(1, rise * 4));

    const response = setting(state.audioResponse, 0, 2);
    const speed = 0.56 + response * (sBass * 1.6 + sEnergy * 0.72 + beat * 0.9);
    // Changing bass or a speed slider must never rescale the time already played.
    for (const id of SHADER_IDS) {
      const layer = state[id];
      if (!layer?.enabled) continue;
      const boost = id === 'vortex' ? 1 + response * sBass * 0.74 : 1;
      phases[id] += dt * speed * boost * layer.speed;
    }
  }

  function drawFrame(now) {
    if (disposed || preparing || !renderer) return;
    const dt = lastTs ? Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000)) : 0.016;
    lastTs = now;
    stepAudio(dt);
    const blend = canAnimate ? 1 - Math.exp(-dt * 3) : 1;
    for (const key of ['ground', 'accent', 'accent2'])
      for (let i = 0; i < 3; i++) palette[key][i] += (targetPalette[key][i] - palette[key][i]) * blend;
    palette.isLight = targetPalette.isLight;
    const response = setting(state.audioResponse, 0, 2);
    const pc = state.prismColors;
    const prismCustom = pc?.mode === 'custom';
    const prismA = prismCustom ? parseHexColor(pc.a, palette.accent) : palette.accent;
    const prismB = prismCustom ? parseHexColor(pc.b, palette.accent2) : palette.accent2;
    renderer.draw({
      phases,
      bass: sBass * response,
      mid: sMid * response,
      treble: sTreble * response,
      energy: sEnergy * response,
      beat: beat * response,
      ground: palette.ground,
      accent: palette.accent,
      accent2: palette.accent2,
      prismA,
      prismB,
      prismCustom,
      isLight: palette.isLight,
      syncTheme: state.syncTheme !== false,
      layers: state,
    });
  }

  // Give compositing priority to the moving document. Keep the texture,
  // playback, and spectrum at their configured settings throughout the scroll.
  let scrollingUntil = 0;
  function onScroll() {
    scrollingUntil = win.performance.now() + 140;
  }

  const canDraw = createFrameLimit();
  function tick(now) {
    rafId = 0;
    if (disposed || doc.hidden || !canAnimate) return;
    const limit = now < scrollingUntil ? 30 : state.fpsLimit;
    if (canDraw(now, limit)) drawFrame(now);
    rafId = win.requestAnimationFrame(tick);
  }

  function start() {
    if (disposed || contextLost || rafId || doc.hidden || (!canAnimate && !preparing)) return;
    lastTs = 0;
    rafId = win.requestAnimationFrame(preparing ? prepare : tick);
  }

  function stop() {
    if (!rafId) return;
    win.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function onVisibility() {
    if (doc.hidden) stop();
    else start();
  }

  function onResize() {
    resize();
    if (!canAnimate) drawFrame(win.performance?.now?.() ?? 0);
  }

  function onContextLost(e) {
    e.preventDefault();
    stop();
    contextLost = true;
    preparing = true;
    renderer = null;
  }

  function onContextRestored() {
    if (disposed) return;
    contextLost = false;
    renderer = createGlRenderer(canvas);
    prepare();
  }

  function prepare() {
    rafId = 0;
    if (disposed || doc.hidden) return;
    const linked = renderer?.prepare();
    if (linked === false) {
      start();
      return;
    }
    if (!linked) {
      // Once a canvas has a WebGL context it cannot switch to Canvas 2D.
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      renderer?.dispose();
      canvas = doc.createElement('canvas');
      root.replaceChildren(canvas);
      renderer = create2dRenderer(canvas);
      if (!renderer) return dispose();
    }
    preparing = false;
    resize();
    drawFrame(win.performance?.now?.() ?? 0);
    start();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    stop();
    canvas.removeEventListener('webglcontextlost', onContextLost, false);
    canvas.removeEventListener('webglcontextrestored', onContextRestored, false);
    win.removeEventListener('resize', onResize);
    doc.removeEventListener('visibilitychange', onVisibility);
    doc.removeEventListener('scroll', onScroll, true);
    renderer?.dispose();
    renderer = null;
    root.remove();
    doc.getElementById(STYLE_ID)?.remove();
  }

  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);
  prepare();
  if (disposed) return null;
  win.addEventListener('resize', onResize, { passive: true });
  doc.addEventListener('visibilitychange', onVisibility);
  doc.addEventListener('scroll', onScroll, { capture: true, passive: true });

  return {
    onScroll,
    setConfig(next) {
      if (disposed || !next) return;
      const previousScale = setting(state.renderScale, 0.5, 2);
      state = next;
      if (setting(state.renderScale, 0.5, 2) !== previousScale) resize();
      if (!canAnimate) drawFrame(win.performance?.now?.() ?? 0);
    },
    refreshTheme() {
      if (disposed) return;
      targetPalette = readThemeColors(doc);
      if (!canAnimate) drawFrame(win.performance?.now?.() ?? 0);
    },
    setAnimate(next) {
      if (disposed) return;
      canAnimate = Boolean(next);
      if ((preparing || canAnimate) && !doc.hidden) start();
      else stop();
    },
    dispose,
  };
}
