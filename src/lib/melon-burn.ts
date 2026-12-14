/**
 * Melon Studio — WebGL Ember Burn-Through & Crimson Sheet Wipe Runtime
 *
 * Extracted and typed from `portfolio/Melon/insights.js` (modules 82035, 70382,
 * 49442, 8915, 98076, 51078, 39394), parameterized to use Venkata Sai's
 * locked Obsidian + Hero Crimson/Scarlet/Ember color tokens.
 */

export type EaseName =
  | 'power1.out'
  | 'power1.inOut'
  | 'power2.inOut'
  | 'power3.out'
  | 'ui'
  | 'hesitate'
  | 'reveal';

export type EaseFn = (t: number) => number;

export interface TweenOptions {
  duration: number;
  delay?: number;
  ease?: EaseName | EaseFn;
  onUpdate: (eased: number, raw: number) => void;
  onComplete?: () => void;
}

export interface TweenHandle {
  killed: boolean;
  kill: () => void;
}

interface InternalTween {
  start: number;
  duration: number;
  ease: EaseFn;
  onUpdate: (eased: number, raw: number) => void;
  onComplete?: () => void;
  killed: boolean;
  kill: () => void;
}

export function cubicBezier(x1: number, y1: number, x2: number, y2: number): EaseFn {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDerivX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-6) return sampleY(t);
      const d = sampleDerivX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    while (lo < hi) {
      const mid = sampleX(t);
      if (Math.abs(mid - x) < 1e-6) return sampleY(t);
      if (x > mid) lo = t;
      else hi = t;
      t = (hi + lo) * 0.5;
      if (hi - lo < 1e-6) break;
    }
    return sampleY(t);
  };
}

export const EASES: Record<EaseName, EaseFn> = {
  'power1.out': (t) => 1 - (1 - t) * (1 - t),
  'power1.inOut': (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  'power2.inOut': (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  'power3.out': (t) => 1 - Math.pow(1 - t, 4),
  ui: cubicBezier(0.22, 1, 0.36, 1),
  hesitate: cubicBezier(0.65, 0.01, 0.05, 0.99),
  reveal: cubicBezier(0.18, 0.66, 0.18, 1),
};

/* ---------- Shared Module RAF Ticker & Tween Driver ---------- */

const tickerListeners = new Set<(now: number) => void>();
const activeTweens = new Set<InternalTween>();
let rafId = 0;

function scheduleFrame(): void {
  if (!rafId && (activeTweens.size || tickerListeners.size)) {
    rafId = requestAnimationFrame(tick);
  }
}

function tick(now: number): void {
  rafId = 0;
  for (const tw of [...activeTweens]) {
    if (tw.killed) {
      activeTweens.delete(tw);
      continue;
    }
    if (now < tw.start) continue;
    const raw = tw.duration <= 0 ? 1 : Math.min(1, (now - tw.start) / tw.duration);
    const eased = tw.ease(raw);
    tw.onUpdate(eased, raw);
    if (raw >= 1) {
      activeTweens.delete(tw);
      tw.onComplete?.();
    }
  }
  for (const fn of [...tickerListeners]) {
    fn(now);
  }
  if (activeTweens.size || tickerListeners.size) {
    rafId = requestAnimationFrame(tick);
  }
}

export function addMelonTicker(fn: (now: number) => void): () => void {
  tickerListeners.add(fn);
  scheduleFrame();
  return () => tickerListeners.delete(fn);
}

export function runMelonTween({
  duration,
  delay = 0,
  ease = 'power1.inOut',
  onUpdate,
  onComplete,
}: TweenOptions): TweenHandle {
  const easeFn = typeof ease === 'function' ? ease : EASES[ease] || EASES['power1.inOut'];
  const tw: InternalTween = {
    start: performance.now() + delay * 1000,
    duration: duration * 1000,
    ease: easeFn,
    onUpdate,
    onComplete,
    killed: false,
    kill() {
      this.killed = true;
      activeTweens.delete(this);
    },
  };
  activeTweens.add(tw);
  scheduleFrame();
  return tw;
}

/* ---------- Color & GLSL Helpers ---------- */

let colorProbeCtx: CanvasRenderingContext2D | null = null;
function cssToRgb255(cssColor: string): [number, number, number] {
  if (!colorProbeCtx) {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    colorProbeCtx = canvas.getContext('2d', { willReadFrequently: true });
  }
  if (!colorProbeCtx) return [0, 0, 0];
  colorProbeCtx.clearRect(0, 0, 1, 1);
  colorProbeCtx.fillStyle = cssColor;
  colorProbeCtx.fillRect(0, 0, 1, 1);
  const [r, g, b] = colorProbeCtx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

const OKLCH_RE = /^oklch\((\d{1,3}(?:\.\d+)?)% (\d(?:\.\d+)?) (\d{1,3}(?:\.\d+)?)\)$/;
function linearToSrgb(x: number): number {
  const c = Math.min(1, Math.max(0, x));
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

function oklchToSrgb01(str: string): [number, number, number] {
  const m = OKLCH_RE.exec(str);
  if (!m) return cssToRgb255(str).map((v) => v / 255) as [number, number, number];
  const L = Number(m[1]) / 100;
  const C = Number(m[2]);
  const H = (Number(m[3]) * Math.PI) / 180;
  const a = C * Math.cos(H);
  const b = C * Math.sin(H);
  const l_ = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m_ = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s_ = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return [
    linearToSrgb(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_),
    linearToSrgb(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_),
    linearToSrgb(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_),
  ];
}

function anyColorToRgb01(str: string): [number, number, number] {
  return str.startsWith('oklch(')
    ? oklchToSrgb01(str)
    : (cssToRgb255(str).map((v) => v / 255) as [number, number, number]);
}

function vec3Glsl(cssColor: string): string {
  return `vec3(${anyColorToRgb01(cssColor)
    .map((v) => v.toFixed(4))
    .join(', ')})`;
}

/* ---------- Distance Field, 16-bit RG Texture & Marching Squares ---------- */

const PFX_PARAMS = { warp: 0.34, spray: 0.06, tail: 0.12, core: 0.014 };
const PFX_LOHI: readonly [number, number] = [0, 4];

const fract = (x: number) => x - Math.floor(x);

function h21(x: number, y: number): number {
  let qx = fract(0.1031 * x);
  let qy = fract(0.1031 * y);
  let qz = fract(0.1031 * x);
  const d = qx * (qy + 33.33) + qy * (qz + 33.33) + qz * (qx + 33.33);
  qx += d;
  qy += d;
  qz += d;
  return fract((qx + qy) * qz);
}

function vnoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  let fx = x - ix;
  let fy = y - iy;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = h21(ix, iy);
  const b = h21(ix + 1, iy);
  const c = h21(ix, iy + 1);
  const d = h21(ix + 1, iy + 1);
  return a + (b - a) * fx + (c + (d - c) * fx - (a + (b - a) * fx)) * fy;
}

function fbm(x: number, y: number): number {
  let s = 0.5 * vnoise(x, y);
  [x, y] = [1.6 * x - 1.2 * y, 1.2 * x + 1.6 * y];
  s += 0.25 * vnoise(x, y);
  [x, y] = [1.6 * x - 1.2 * y, 1.2 * x + 1.6 * y];
  s += 0.125 * vnoise(x, y);
  return s / 0.875;
}

function smoothstep035(d: number): number {
  const t = Math.min(1, Math.max(0, d / 0.35));
  return t * t * (3 - 2 * t);
}

interface DistanceField {
  f: Float32Array;
  gx: number;
  gy: number;
  min: number;
  max: number;
  cell: number;
}

export interface BurnOrigin {
  x: number;
  y: number;
}

function buildField({
  w,
  h,
  cell,
  origin,
}: {
  w: number;
  h: number;
  cell: number;
  origin: BurnOrigin;
}): DistanceField {
  const gx = Math.ceil(w / cell) + 3;
  const gy = Math.ceil(h / cell) + 3;
  const f = new Float32Array(gx * gy);
  const ox = origin.x * (w / h);
  const oy = 1 - origin.y;
  const minSide = Math.min(w, h);
  const hi = PFX_LOHI[1];
  let minVal = Infinity;
  let maxVal = -Infinity;

  for (let row = 0; row < gy; row++) {
    for (let col = 0; col < gx; col++) {
      const idx = row * gx + col;
      if (col === 0 || row === 0 || col === gx - 1 || row === gy - 1) {
        f[idx] = hi;
        continue;
      }
      const px = (col - 1) * cell;
      const py = (row - 1) * cell;
      const vx = px / h;
      const vy = (h - py) / h;
      const qx = px / minSide;
      const qy = (h - py) / minSide;
      let d = Math.hypot(vx - ox, vy - oy);
      const n1 = (fbm(1.15 * qx + 3.1 * ox, 1.15 * qy + 3.1 * oy) - 0.5) * 2.4;
      const n2 = vnoise(6 * qx - 5 * ox, 6 * qy - 5 * oy) - 0.5;
      d += (n1 * PFX_PARAMS.warp + 0.03 * n2) * smoothstep035(d);
      f[idx] = d;
      if (d < minVal) minVal = d;
      if (d > maxVal) maxVal = d;
    }
  }
  return { f, gx, gy, min: minVal, max: maxVal, cell };
}

function fieldLevel(field: DistanceField, p: number): number {
  const start = field.min - PFX_PARAMS.spray - 0.01;
  return start + (field.max + 0.01 - start) * p;
}

function evalSignedField(field: DistanceField, level: number, out: Float32Array): Float32Array {
  const src = field.f;
  for (let i = 0; i < src.length; i++) {
    out[i] = level - src[i];
  }
  return out;
}

const MS_TABLE: (readonly (readonly [number, number])[] | null)[] = [
  [],
  [[3, 0]],
  [[0, 1]],
  [[3, 1]],
  [[1, 2]],
  null,
  [[0, 2]],
  [[3, 2]],
  [[2, 3]],
  [[0, 2]],
  null,
  [[1, 2]],
  [[3, 1]],
  [[0, 1]],
  [[3, 0]],
  [],
];

function fieldToSvgPath(val: Float32Array, gx: number, gy: number, cell: number): string {
  const pts = new Map<number, [number, number]>();
  const adj = new Map<number, number[]>();

  const edgeKey = (col: number, row: number, horiz: boolean) => {
    const key = ((row * gx + col) << 1) | (horiz ? 0 : 1);
    if (!pts.has(key)) {
      const a = val[row * gx + col];
      const b = horiz ? val[row * gx + col + 1] : val[(row + 1) * gx + col];
      const u = a / (a - b);
      pts.set(
        key,
        horiz
          ? [(col - 1 + u) * cell, (row - 1) * cell]
          : [(col - 1) * cell, (row - 1 + u) * cell]
      );
    }
    return key;
  };

  const link = (a: number, b: number) => {
    const listA = adj.get(a);
    if (listA) listA.push(b);
    else adj.set(a, [b]);
    const listB = adj.get(b);
    if (listB) listB.push(a);
    else adj.set(b, [a]);
  };

  for (let row = 0; row < gy - 1; row++) {
    for (let col = 0; col < gx - 1; col++) {
      const v0 = val[row * gx + col];
      const v1 = val[row * gx + col + 1];
      const v2 = val[(row + 1) * gx + col + 1];
      const v3 = val[(row + 1) * gx + col];
      const mask =
        (v0 > 0 ? 1 : 0) |
        (v1 > 0 ? 2 : 0) |
        (v2 > 0 ? 4 : 0) |
        (v3 > 0 ? 8 : 0);
      if (mask === 0 || mask === 15) continue;

      const edges = [
        () => edgeKey(col, row, true),
        () => edgeKey(col + 1, row, false),
        () => edgeKey(col, row + 1, true),
        () => edgeKey(col, row, false),
      ];

      let segs = MS_TABLE[mask];
      if (!segs) {
        const avgPos = v0 + v1 + v2 + v3 > 0;
        segs =
          mask === 5
            ? avgPos
              ? [
                  [0, 1],
                  [2, 3],
                ]
              : [
                  [3, 0],
                  [1, 2],
                ]
            : avgPos
              ? [
                  [3, 0],
                  [1, 2],
                ]
              : [
                  [0, 1],
                  [2, 3],
                ];
      }
      for (const [ea, eb] of segs) {
        link(edges[ea](), edges[eb]());
      }
    }
  }

  let d = '';
  const visited = new Set<number>();
  for (const start of adj.keys()) {
    if (visited.has(start)) continue;
    let prev = -1;
    let curr: number | undefined = start;
    let step = 0;
    do {
      visited.add(curr);
      const pt = pts.get(curr);
      if (!pt) break;
      d += `${step++ ? 'L' : 'M'}${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`;
      const neighbors: number[] = adj.get(curr) || [];
      const next: number | undefined =
        neighbors[0] !== prev ? neighbors[0] : neighbors[1];
      prev = curr;
      curr = next;
    } while (curr !== start && curr !== undefined && !visited.has(curr));
    d += 'Z';
  }
  return d;
}

function uploadFieldTexture(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  field: DistanceField
): WebGLTexture | null {
  const [lo, hi] = PFX_LOHI;
  const data = new Uint8Array(field.gx * field.gy * 4);
  for (let i = 0; i < field.f.length; i++) {
    const q = Math.round(65535 * Math.min(1, Math.max(0, (field.f[i] - lo) / (hi - lo))));
    data[4 * i] = q >> 8;
    data[4 * i + 1] = q & 255;
    data[4 * i + 3] = 255;
  }
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, field.gx, field.gy, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  return tex;
}

/* ---------- WebGL Ember Burn-Through Shader Program Manager ---------- */

const GLSL_NOISE = `
float h21(vec2 p){ vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  float a = h21(i), b = h21(i + vec2(1., 0.)), c = h21(i + vec2(0., 1.)), d = h21(i + 1.);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p){
  float s = .5 * vnoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p;
  s += .25 * vnoise(p);     p = mat2(1.6, 1.2, -1.2, 1.6) * p;
  s += .125 * vnoise(p);
  return s / .875;
}`;

const VERT_SRC = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

function buildThroughFrag(): string {
  const cs = getComputedStyle(document.documentElement);
  const black = cs.getPropertyValue('--prim-obsidian-950').trim() || '#0a0808';
  const deep = cs.getPropertyValue('--prim-hero-crimson').trim() || '#b71102';
  const red = cs.getPropertyValue('--prim-hero-scarlet').trim() || '#e41802';
  const hot = cs.getPropertyValue('--prim-ember-400').trim() || '#f67624';
  const pale = cs.getPropertyValue('--prim-hero-cream').trim() || '#ffe0c6';

  const ramp = `vec3 ramp(float h){
  vec3 c = mix(${vec3Glsl(black)}, ${vec3Glsl(deep)}, smoothstep(0., .4, h));
  c = mix(c, ${vec3Glsl(red)}, smoothstep(.3, .72, h));
  c = mix(c, ${vec3Glsl(hot)}, smoothstep(.72, .92, h));
  return mix(c, ${vec3Glsl(pale)}, smoothstep(.93, 1.02, h));
}`;
  return `precision highp float;
uniform vec2 u_res; uniform float u_dpr, u_cell; uniform vec2 u_gn, u_lohi;
uniform float u_n, u_frame, u_spray, u_core, u_band;
uniform sampler2D u_t0, u_t1, u_t2;
uniform vec3 u_f0, u_f1, u_f2;
${GLSL_NOISE}
${ramp}
float dec(vec4 t){ return (t.r * 65280. + t.g * 255.) / 65535.; }
float fieldAt(sampler2D s, vec2 g){
  vec2 f = floor(g), w = g - f;
  vec2 uv = (f + .5) / u_gn, dx = vec2(1. / u_gn.x, 0.), dy = vec2(0., 1. / u_gn.y);
  float a = dec(texture2D(s, uv)), b = dec(texture2D(s, uv + dx)), c = dec(texture2D(s, uv + dy)), d = dec(texture2D(s, uv + dx + dy));
  return mix(u_lohi.x, u_lohi.y, mix(mix(a, b, w.x), mix(c, d, w.x), w.y));
}
vec4 rim(sampler2D s, vec3 f, vec2 px, vec2 g, out float inside){
  float base = fieldAt(s, g);
  float c = f.x - base;
  inside = step(0., c);
  vec2 q = px / min(u_res.x, u_res.y);
  float ember = smoothstep(.35, .75, vnoise(q * 4.2 + f.yz * 7. + f.x * 1.3));
  float gr = h21(px + u_frame * 61.7), g2 = h21(px + 917.3 + u_frame * 37.3);
  float a = smoothstep(-u_spray, 0., c); a *= a;
  float cov = c >= 0. ? exp(-c / u_band) : step(gr, a) * step(-u_spray, c);
  float core = (1. - smoothstep(0., u_core * (.6 + ember), abs(c))) * step(g2, .35 + .65 * ember);
  float edge = .84 + .2 * core * (.45 + .55 * ember) + (g2 - .5) * .32;
  return vec4(ramp(clamp(edge, 0., 1.05)) * cov, cov);
}
void main(){
  vec2 px = gl_FragCoord.xy;
  vec2 g = vec2(px.x, u_res.y - px.y) / u_dpr / u_cell + 1.;
  vec4 acc = vec4(0.), r; float ins;
  if (u_n > .5) { r = rim(u_t0, u_f0, px, g, ins); acc = r; }
  if (u_n > 1.5) { r = rim(u_t1, u_f1, px, g, ins); acc *= 1. - ins; acc = r + acc * (1. - r.a); }
  if (u_n > 2.5) { r = rim(u_t2, u_f2, px, g, ins); acc *= 1. - ins; acc = r + acc * (1. - r.a); }
  gl_FragColor = acc;
}`;
}

interface GlState {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext | WebGL2RenderingContext;
  programs: {
    through: {
      prog: WebGLProgram;
      U: Record<string, WebGLUniformLocation | null>;
    };
  };
}

function createSharedGlPool() {
  const UNIFORMS = 'res dpr cell gn lohi n frame spray core band t0 t1 t2 f0 f1 f2'.split(' ');
  const GL_OPTS: WebGLContextAttributes = {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  };
  let state: GlState | null = null;
  let dead = false;

  function init(): GlState | null {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const gl =
      (canvas.getContext('webgl2', GL_OPTS) as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl', GL_OPTS) as WebGLRenderingContext | null);
    if (!gl) return null;

    const prog = gl.createProgram();
    if (!prog) return null;

    for (const [type, src] of [
      [gl.VERTEX_SHADER, VERT_SRC],
      [gl.FRAGMENT_SHADER, buildThroughFrag()],
    ] as const) {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
    }
    gl.bindAttribLocation(prog, 0, 'a');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return null;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, 1, 1);
    gl.useProgram(prog);

    const U: Record<string, WebGLUniformLocation | null> = {};
    for (const name of UNIFORMS) {
      U[name] = gl.getUniformLocation(prog, `u_${name}`);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const entry: GlState = { canvas, gl, programs: { through: { prog, U } } };
    canvas.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
      if (state === entry) state = null;
    });
    return entry;
  }

  return {
    get(): GlState | null {
      if (dead) return null;
      if (state && state.gl.isContextLost()) state = null;
      if (!state) {
        try {
          state = init();
        } catch {
          state = null;
        }
        if (!state) {
          dead = true;
          return null;
        }
      }
      return state;
    },
    warm(): () => void {
      let cancelled = false;
      const run = () => {
        if (!cancelled && !state && !dead) this.get();
      };
      if (typeof requestIdleCallback === 'function') {
        const id = requestIdleCallback(run, { timeout: 1500 });
        return () => {
          cancelled = true;
          cancelIdleCallback(id);
        };
      }
      const timerId = window.setTimeout(run, 150);
      return () => {
        cancelled = true;
        window.clearTimeout(timerId);
      };
    },
    dispose(): void {
      if (state) {
        state.gl.getExtension('WEBGL_lose_context')?.loseContext();
        state = null;
      }
      dead = true;
    },
  };
}

/* ---------- Multi-Front Preview Burn-Through Controller ---------- */

interface BurnFront {
  target: HTMLElement;
  clone: HTMLElement;
  o: BurnOrigin;
  s: { p: number };
  field: DistanceField;
  val: Float32Array;
  tex: WebGLTexture | null;
  gl: WebGLRenderingContext | WebGL2RenderingContext;
  level: number;
  tween: TweenHandle | null;
}

export interface MelonPeekController {
  show: (slug: string, origin?: BurnOrigin) => void;
  setImmediate: (slug: string) => void;
  originFromRow: (rowEl: HTMLElement) => BurnOrigin;
  destroy: () => void;
}

export function createMelonPeekController(
  frame: HTMLElement,
  options: {
    reducedMotion: boolean;
    onCommit?: (slug: string) => void;
  }
): MelonPeekController {
  const layers = [...frame.children].filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el.classList.contains('pfx__l')
  );
  const bySlug = new Map<string, HTMLElement>();
  for (const el of layers) {
    const slug = el.dataset.slug;
    if (slug) bySlug.set(slug, el);
    const img = el.querySelector<HTMLImageElement>('img.hb-img');
    if (img && typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  }

  const glPool = options.reducedMotion ? null : createSharedGlPool();
  const cancelWarm = glPool?.warm();

  let currentBase = layers.find((el) => el.classList.contains('is-on')) || layers[0];
  let wanted = currentBase;
  let fallbackTween: TweenHandle | null = null;
  let overlayCanvas: HTMLCanvasElement | null = null;
  let overlayCtx: CanvasRenderingContext2D | null = null;
  let sheetEl: HTMLSpanElement | null = null;
  let activeGl: GlState | null = null;
  let stopTicker: (() => void) | null = null;
  let destroyed = false;
  let cw = 0;
  let ch = 0;
  let cssW = 0;
  let cssH = 0;
  let aspect = 1;
  let frameCounter = 0;
  const fronts: BurnFront[] = [];

  const setActiveClass = (target: HTMLElement | undefined) => {
    for (const el of layers) el.classList.toggle('is-on', el === target);
  };

  const commitBase = (target: HTMLElement) => {
    if (target !== currentBase) {
      currentBase = target;
      setActiveClass(target);
      const slug = target.dataset.slug;
      if (slug) {
        frame.dataset.post = slug;
        options.onCommit?.(slug);
      }
    }
  };

  function disposeFront(front: BurnFront) {
    front.tween?.kill();
    front.clone.remove();
    if (front.tex) front.gl.deleteTexture(front.tex);
  }

  function teardownGlOverlay() {
    for (const f of fronts.splice(0)) disposeFront(f);
    stopTicker?.();
    stopTicker = null;
    if (overlayCanvas) {
      overlayCtx?.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
      overlayCanvas.style.visibility = 'hidden';
    }
    if (activeGl) {
      activeGl.canvas.width = 1;
      activeGl.canvas.height = 1;
    }
    activeGl = null;
  }

  function finishFront(front: BurnFront) {
    const idx = fronts.indexOf(front);
    if (idx < 0) return;
    commitBase(front.target);
    for (const old of fronts.splice(0, idx + 1)) disposeFront(old);
    if (!fronts.length) teardownGlOverlay();
  }

  function drawFrame() {
    if (destroyed || !fronts.length || !activeGl) return;
    for (const f of fronts) {
      f.level = fieldLevel(f.field, f.s.p);
      const path = fieldToSvgPath(
        evalSignedField(f.field, f.level, f.val),
        f.field.gx,
        f.field.gy,
        6
      );
      f.clone.style.clipPath = path ? `path(evenodd, "${path}")` : 'inset(100%)';
    }

    frameCounter++;
    const batch = fronts.slice(-3);
    const { canvas, gl, programs } = activeGl;
    const { prog, U } = programs.through;

    if (canvas.width < cw || canvas.height < ch) {
      canvas.width = Math.max(canvas.width, cw);
      canvas.height = Math.max(canvas.height, ch);
    }

    gl.viewport(0, 0, cw, ch);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, cw, ch);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.SCISSOR_TEST);
    gl.useProgram(prog);

    const first = batch[0];
    gl.uniform2f(U.res, cw, ch);
    gl.uniform1f(U.dpr, cw / Math.max(1, cssW));
    gl.uniform1f(U.cell, 6);
    gl.uniform2f(U.gn, first.field.gx, first.field.gy);
    gl.uniform2f(U.lohi, PFX_LOHI[0], PFX_LOHI[1]);
    gl.uniform1f(U.n, batch.length);
    gl.uniform1f(U.frame, frameCounter % 97);
    gl.uniform1f(U.spray, PFX_PARAMS.spray);
    gl.uniform1f(U.core, PFX_PARAMS.core);
    gl.uniform1f(U.band, 0.03);

    for (let i = 0; i < 3; i++) {
      const f = batch[i];
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, (f || first).tex);
      gl.uniform1i(U[`t${i}`], i);
      if (f) gl.uniform3f(U[`f${i}`], f.level, f.o.x * aspect, 1 - f.o.y);
    }

    gl.activeTexture(gl.TEXTURE0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    overlayCtx?.clearRect(0, 0, cw, ch);
    overlayCtx?.drawImage(canvas, 0, canvas.height - ch, cw, ch, 0, 0, cw, ch);
  }

  function startGlFront(target: HTMLElement, origin: BurnOrigin, glCtx: GlState) {
    const rect = frame.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) {
      commitBase(target);
      return;
    }

    if (!fronts.length) {
      activeGl = glCtx;
      if (!overlayCanvas) {
        overlayCanvas = document.createElement('canvas');
        overlayCanvas.className = 'pfx__fx';
        overlayCanvas.setAttribute('aria-hidden', 'true');
        frame.append(overlayCanvas);
        overlayCtx = overlayCanvas.getContext('2d');
      }
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      cw = Math.max(1, Math.round(rect.width * dpr));
      ch = Math.max(1, Math.round(rect.height * dpr));
      cssW = rect.width;
      cssH = rect.height;
      aspect = cw / ch;
      if (overlayCanvas.width !== cw || overlayCanvas.height !== ch) {
        overlayCanvas.width = cw;
        overlayCanvas.height = ch;
      }
      overlayCanvas.style.visibility = 'visible';
    }

    while (fronts.length >= 3) finishFront(fronts[0]);

    const clone = target.cloneNode(true) as HTMLElement;
    clone.classList.add('is-on', 'pfx__clone');
    clone.style.clipPath = 'inset(100%)';
    frame.insertBefore(clone, overlayCanvas);

    const field = buildField({ w: cssW, h: cssH, cell: 6, origin });
    const front: BurnFront = {
      target,
      clone,
      o: origin,
      s: { p: 0 },
      field,
      val: new Float32Array(field.gx * field.gy),
      tex: uploadFieldTexture(activeGl!.gl, field),
      gl: activeGl!.gl,
      level: 0,
      tween: null,
    };

    front.tween = runMelonTween({
      duration: 0.65,
      ease: 'power1.inOut',
      onUpdate: (v) => {
        front.s.p = v;
      },
      onComplete: () => finishFront(front),
    });

    fronts.push(front);
    if (!stopTicker) stopTicker = addMelonTicker(drawFrame);
    drawFrame();
  }

  function runFallbackSwap() {
    if (destroyed || !currentBase || !wanted || wanted === currentBase) return;
    const incoming = wanted;

    if (options.reducedMotion) {
      incoming.classList.add('is-on');
      incoming.style.zIndex = '2';
      incoming.style.opacity = '0';
      fallbackTween = runMelonTween({
        duration: 0.35,
        ease: 'power1.inOut',
        onUpdate: (v) => {
          incoming.style.opacity = String(v);
        },
        onComplete: () => {
          incoming.style.zIndex = '';
          incoming.style.opacity = '';
          fallbackTween = null;
          commitBase(incoming);
          if (wanted !== currentBase) runFallbackSwap();
        },
      });
      return;
    }

    const outgoing = currentBase;
    if (!sheetEl) {
      sheetEl = document.createElement('span');
      sheetEl.className = 'pfx__sheet';
      sheetEl.setAttribute('aria-hidden', 'true');
      frame.append(sheetEl);
    }
    incoming.classList.add('is-on');
    incoming.style.zIndex = '1';
    outgoing.style.zIndex = '3';
    sheetEl.style.zIndex = '2';
    sheetEl.style.visibility = 'visible';
    sheetEl.style.transform = 'translate3d(0, 0%, 0)';

    let outY = 0;
    let sheetY = 0;
    const easeH = EASES.hesitate;
    const dur = 0.62;
    const delay = 0.07;
    const total = dur + delay;

    fallbackTween = runMelonTween({
      duration: total,
      ease: (t) => t,
      onUpdate: (raw) => {
        const tSec = raw * total;
        const pOut = Math.min(1, tSec / dur);
        const pSheet = Math.min(1, Math.max(0, (tSec - delay) / dur));
        outY = -101 * easeH(pOut);
        sheetY = -101 * easeH(pSheet);
        outgoing.style.transform = `translate3d(0, ${outY}%, 0)`;
        if (sheetEl) {
          sheetEl.style.transform = `translate3d(0, ${Math.min(sheetY, outY + 9)}%, 0)`;
        }
      },
      onComplete: () => {
        outgoing.style.transform = '';
        outgoing.style.zIndex = '';
        if (sheetEl) {
          sheetEl.style.transform = 'translate3d(0, 101%, 0)';
          sheetEl.style.visibility = 'hidden';
        }
        incoming.style.zIndex = '';
        fallbackTween = null;
        commitBase(incoming);
        if (wanted !== currentBase) runFallbackSwap();
      },
    });
  }

  return {
    show(slug: string, origin?: BurnOrigin) {
      if (destroyed) return;
      const target = bySlug.get(slug);
      if (!target) return;
      const glCtx = fronts.length
        ? activeGl
        : fallbackTween || options.reducedMotion
          ? null
          : glPool?.get() || null;

      if (glCtx) {
        const latest = fronts.length ? fronts[fronts.length - 1].target : currentBase;
        if (target === latest) return;
        wanted = target;
        startGlFront(target, origin || { x: 0.96, y: 0.5 }, glCtx);
      } else {
        wanted = target;
        if (!fallbackTween && wanted !== currentBase) runFallbackSwap();
      }
    },

    setImmediate(slug: string) {
      if (destroyed) return;
      const target = bySlug.get(slug);
      if (!target) return;
      teardownGlOverlay();
      if (fallbackTween) {
        fallbackTween.kill();
        fallbackTween = null;
        if (sheetEl) {
          sheetEl.style.transform = 'translate3d(0, 101%, 0)';
          sheetEl.style.visibility = 'hidden';
        }
        for (const el of layers) {
          el.style.transform = '';
          el.style.zIndex = '';
          el.style.opacity = '';
        }
      }
      wanted = target;
      commitBase(target);
      setActiveClass(target);
    },

    originFromRow(rowEl: HTMLElement): BurnOrigin {
      const fRect = frame.getBoundingClientRect();
      const rRect = rowEl.getBoundingClientRect();
      const y =
        fRect.height > 0 ? (rRect.top + rRect.height / 2 - fRect.top) / fRect.height : 0.5;
      return { x: 0.96, y: Math.min(1, Math.max(0, y)) };
    },

    destroy() {
      destroyed = true;
      cancelWarm?.();
      teardownGlOverlay();
      fallbackTween?.kill();
      fallbackTween = null;
      overlayCanvas?.remove();
      overlayCanvas = null;
      overlayCtx = null;
      sheetEl?.remove();
      sheetEl = null;
      glPool?.dispose();
    },
  };
}
