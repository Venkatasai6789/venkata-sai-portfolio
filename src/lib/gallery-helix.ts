import * as THREE from 'three';
import type { GalleryItem, GalleryProjectId } from '../data/portfolio';
import { getDecodedImage } from './asset-preloader';

export interface GalleryHoverInfo {
  item: GalleryItem | null;
  clientX: number;
  clientY: number;
}

export interface GalleryAtmosphereState {
  intro: number;
  outro: number;
}

export interface GalleryHelixOptions {
  frontCanvas: HTMLCanvasElement;
  backCanvas: HTMLCanvasElement;
  items: readonly GalleryItem[];
  reducedMotion: boolean;
  onCardHover?: (info: GalleryHoverInfo) => void;
  onCardClick?: (item: GalleryItem) => void;
  onActiveWaveChange?: (info: { index: number; item: GalleryItem }) => void;
}

export interface GalleryHelixController {
  setProgress: (progress: number) => void;
  setAtmosphere: (state: GalleryAtmosphereState) => void;
  setActiveProject: (projectId: 'all' | GalleryProjectId) => void;
  setZeroGravity: (enabled: boolean) => void;
  resize: () => void;
  setReducedMotion: (reduced: boolean) => void;
  destroy: () => void;
}

const CYLINDER_RADIUS = 3.55;
const ANGLE_STEP = Math.PI / 16; // 11.25 deg — calm 6G Studio 4-column wall instead of dizzy spiral
const CARD_CORNER_RADIUS = 0.036;
const GRID_RADIUS = 32;
const GRID_HEIGHT = 220;
const GRID_COLS = 160;
const GRID_CELL_Y = (2 * Math.PI * GRID_RADIUS) / GRID_COLS;

// Deterministic hash in [0, 1] so card tilts & float seeds never jitter on remount
function seededUnit(index: number, channel: number): number {
  const x = Math.sin((index + 1) * 127.1 + (channel + 1) * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Balanced 5-slot curved showcase arc framed cleanly clear of topbar & bottom edge blur
const FOCUSED_ARC_SLOTS = [
  { theta: -0.60, y: 1.18, zOffset: 0.25 },
  { theta: 0.58, y: 1.14, zOffset: 0.25 },
  { theta: -0.68, y: -1.02, zOffset: 0.35 },
  { theta: 0.66, y: -0.98, zOffset: 0.35 },
  { theta: 0.02, y: -1.48, zOffset: 0.52 },
] as const;

// 6G Studio-inspired curved cylindrical architectural grid backdrop
const GRID_VERT = /* glsl */ `
  uniform float uFlat;
  uniform float uUnscale;
  uniform float uBendH;
  uniform float uBendV;
  varying vec2 vUv;
  varying float vY;

  void main() {
    vUv = uv;
    vY = position.y;
    float theta = uv.x * 6.2831853;
    vec3 laid = vec3(
      -${GRID_RADIUS.toFixed(1)} * (theta - 3.1415927) * uUnscale,
      position.y,
      -${GRID_RADIUS.toFixed(1)}
    );
    vec4 at = projectionMatrix * modelViewMatrix * vec4(mix(position, laid, uFlat), 1.0);
    if (at.w > 0.0) {
      vec2 q = clamp(at.xy / at.w, -1.0, 1.0);
      at.xy *= 1.0 - 0.15 * ((1.0 - q.x * q.x) * uBendH + (1.0 - q.y * q.y) * uBendV) * (1.0 - uFlat);
    }
    gl_Position = at;
  }
`;

const GRID_FRAG = /* glsl */ `
  precision highp float;
  uniform float uScroll;
  uniform float uFlat;
  uniform float uAlpha;
  uniform float uStrength;
  uniform vec3 uColor;
  uniform float uLine;
  varying vec2 vUv;
  varying float vY;

  float gridLines(vec2 p) {
    vec2 d = abs(fract(p - 0.5) - 0.5);
    vec2 w = max(fwidth(p), vec2(0.0005));
    float px = max(uLine, 1.0);
    vec2 l = 1.0 - smoothstep(vec2(0.0), w * px, d);
    return max(l.x, l.y) * uLine / px;
  }

  void main() {
    // Gentle screw parallax drifting slower behind the 4-column poster wall
    vec2 p = vec2(
      vUv.x * ${GRID_COLS.toFixed(1)} + uScroll * 0.42 * (1.0 - uFlat),
      (vY - uScroll * 0.18) / ${GRID_CELL_Y.toFixed(4)}
    );
    float line = gridLines(p / 4.0) * uStrength;
    float vFade = 1.0 - smoothstep(${(GRID_HEIGHT / 2 - 42).toFixed(1)}, ${(GRID_HEIGHT / 2).toFixed(1)}, abs(vY));
    float a = line * vFade * uAlpha;
    gl_FragColor = vec4(uColor, a);
  }
`;

// 6G Studio-inspired curved card vertex shader with parabolic velocity bend & zero-G tumble
const CARD_VERT = /* glsl */ `
  uniform float uCenter;
  uniform vec2 uSize;
  uniform float uBendH;
  uniform float uBendV;
  uniform vec2 uTumble;
  uniform float uHover;
  varying vec2 vUv;
  varying float vBack;
  varying float vFacing;

  void main() {
    vUv = uv;
    vec3 start = position;
    vec3 outNorm = normal;
    vec2 q = (uv - 0.5) * 2.0;

    // Parabolic bowing across & along card driven by scroll velocity
    vec3 p = start - outNorm * ((1.0 - q.x * q.x) * uBendH + (1.0 - q.y * q.y) * uBendV) * (uSize.y / 2.09);
    vec3 n = outNorm;

    // Pivot scale + zero-G tumble cleanly around card surface center
    vec3 pivot = vec3(0.0, 0.0, 0.0);
    p = pivot + (p - pivot) * (1.0 + uHover * 0.055);

    if (abs(uTumble.x) > 0.0001 || abs(uTumble.y) > 0.0001) {
      float cx = cos(uTumble.x);
      float sx = sin(uTumble.x);
      float cz = cos(uTumble.y);
      float sz = sin(uTumble.y);
      mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx);
      mat3 rz = mat3(cz, sz, 0.0, -sz, cz, 0.0, 0.0, 0.0, 1.0);
      p = pivot + rz * rx * (p - pivot);
      n = rz * rx * n;
    }

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vBack = clamp((-mv.z - uCenter) / ${CYLINDER_RADIUS.toFixed(2)} * 0.5 + 0.5, 0.0, 1.0);
    vFacing = abs(dot(normalize(normalMatrix * n), normalize(-mv.xyz)));
    gl_Position = projectionMatrix * mv;
  }
`;

// Luminous SDF rounded-rect shader (no discard -> preserves early-Z GPU culling, blends rear cards to #FAF1EA)
const CARD_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform vec3 uBg;
  uniform float uHover;
  uniform float uFade;
  uniform float uHide;
  uniform float uOpacity;
  uniform float uLoad;
  uniform vec3 uTint0;
  uniform vec3 uTint1;
  uniform vec3 uTint2;
  uniform vec3 uTint3;
  uniform float uClock;
  varying vec2 vUv;
  varying float vBack;
  varying float vFacing;

  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    vec2 q = abs(p) - (uSize * 0.5 - ${CARD_CORNER_RADIUS.toFixed(3)});
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - ${CARD_CORNER_RADIUS.toFixed(3)};
    float w = max(fwidth(d), 0.002);
    float mask = 1.0 - smoothstep(-w, w, d);

    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec3 col = texture2D(uMap, uv).rgb;

    // 4-corner pixel-extracted shimmer placeholder while WebP texture decodes
    if (uLoad > 0.001) {
      vec2 at2 = clamp((uv - 0.25) * 2.0, 0.0, 1.0);
      vec3 base = mix(mix(uTint2, uTint3, at2.x), mix(uTint0, uTint1, at2.x), at2.y);
      float bandAt = fract(uClock / 2.2) * 2.2 - 0.6;
      float band = exp(-pow((vUv.x * 0.8 + vUv.y * 0.2 - bandAt) * 3.5, 2.0));
      vec3 lit = mix(base, vec3(1.0), band * 0.26);
      col = mix(col, lit, uLoad);
    }

    // 6G Studio airy atmospheric separation: gently desaturate & veil rear arc toward #FAF1EA
    float back = vBack * (1.0 - uHover);
    float grey = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(col, vec3(grey), back * 0.14);
    col *= mix(0.92, 1.0, vFacing);
    col = mix(col, uBg, clamp(back * 0.20 + uFade * 0.72, 0.0, 1.0));

    // Clean focus rim strictly on pointer hover (zero idle border)
    float rim = smoothstep(-0.022, -0.008, d) * (1.0 - smoothstep(-0.004, 0.002, d));
    col = mix(col, vec3(0.965, 0.463, 0.141), rim * uHover * 0.85);

    float alpha = mask * uOpacity * (1.0 - uHide) * mix(0.68, 1.0, 1.0 - back * 0.55);
    gl_FragColor = vec4(col, alpha);
  }
`;

const POST_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// 6G Studio top/bottom optical RGB chromatic lens stretch (preserves transparency for back/front sandwich)
const POST_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tDiffuse;
  uniform vec2 uResolution;
  uniform float uBandPx;
  uniform float uReducedMotion;

  vec2 lensUv(vec2 uv, float bandNorm, float spread) {
    float d = min(uv.y, 1.0 - uv.y);
    float t = clamp(1.0 - d / bandNorm, 0.0, 1.0);
    float k = t * t * (3.0 - 2.0 * t) * spread;
    float x = 0.5 + (uv.x - 0.5) / (1.0 + 0.30 * k);
    float ds = bandNorm - max(bandNorm - d, 0.0) / (1.0 + 0.90 * k);
    ds = d < bandNorm ? ds : d;
    return vec2(x, clamp(uv.y < 0.5 ? ds : 1.0 - ds, 0.0, 1.0));
  }

  vec4 sampleSmear(sampler2D tex, vec2 uv, float stepY) {
    vec4 c0 = texture2D(tex, uv);
    vec4 c1 = texture2D(tex, clamp(uv + vec2(0.0, stepY), 0.0, 1.0));
    vec4 c2 = texture2D(tex, clamp(uv - vec2(0.0, stepY), 0.0, 1.0));
    float w0 = 0.5 * c0.a;
    float w1 = 0.25 * c1.a;
    float w2 = 0.25 * c2.a;
    float wSum = max(w0 + w1 + w2, 0.0001);
    vec3 rgb = (c0.rgb * w0 + c1.rgb * w1 + c2.rgb * w2) / wSum;
    float a = c0.a * 0.5 + c1.a * 0.25 + c2.a * 0.25;
    return vec4(rgb, a);
  }

  void main() {
    if (uReducedMotion > 0.5) {
      gl_FragColor = texture2D(tDiffuse, vUv);
      return;
    }

    float bandNorm = clamp(uBandPx / max(uResolution.y, 1.0), 0.02, 0.22);
    float dEdge = min(vUv.y, 1.0 - vUv.y);
    float edgeFactor = smoothstep(bandNorm, 0.0, dEdge);

    if (edgeFactor <= 0.001) {
      gl_FragColor = texture2D(tDiffuse, vUv);
      return;
    }

    vec2 uvR = lensUv(vUv, bandNorm, 1.12);
    vec2 uvG = lensUv(vUv, bandNorm, 1.00);
    vec2 uvB = lensUv(vUv, bandNorm, 0.88);

    float smearStep = bandNorm * 0.075 * edgeFactor;
    vec4 sR = sampleSmear(tDiffuse, uvR, smearStep);
    vec4 sG = sampleSmear(tDiffuse, uvG, smearStep);
    vec4 sB = sampleSmear(tDiffuse, uvB, smearStep);

    float outAlpha = clamp((sR.a + sG.a + sB.a) / 3.0, 0.0, 1.0);
    float tipFade = 1.0 - smoothstep(bandNorm * 0.56, 0.0, dEdge);
    vec3 rgbOut = vec3(
      sR.a > 0.001 ? sR.r : sG.r,
      sG.g,
      sB.a > 0.001 ? sB.b : sG.b
    );

    gl_FragColor = vec4(rgbOut, outAlpha * tipFade);
  }
`;

function createCurvedCardGeometry(
  width: number,
  height: number,
  radius: number,
  segX = 24,
  segY = 18
): THREE.PlaneGeometry {
  const geom = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geom.attributes.position as THREE.BufferAttribute;
  const norm = geom.attributes.normal as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const theta = x / radius;
    pos.setXYZ(i, Math.sin(theta) * radius, y, Math.cos(theta) * radius - radius);
    norm.setXYZ(i, Math.sin(theta), 0, Math.cos(theta));
  }

  pos.needsUpdate = true;
  norm.needsUpdate = true;
  geom.computeBoundingSphere();
  return geom;
}

function createPlaceholderTexture(): THREE.DataTexture {
  const tex = new THREE.DataTexture(new Uint8Array([239, 228, 218, 255]), 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

interface CardSlot {
  item: GalleryItem;
  index: number;
  strand: number;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  material: THREE.ShaderMaterial;
  geometry: THREE.PlaneGeometry;
  hitGeometry: THREE.PlaneGeometry;
  seed: readonly [number, number, number, number, number];
  tiltX: number;
  tiltY: number;
  shellOffset: number;
  isFront: boolean;
  isRenderable: boolean;
  hoverAmount: number;
  hideAmount: number;
  hideTarget: number;
  focusBlend: number;
  posX: number;
  posY: number;
  posZ: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scaleNow: number;
  initializedPose: boolean;
  loadTarget: number;
  texture: THREE.Texture | null;
}

export function createGalleryHelixController(
  options: GalleryHelixOptions
): GalleryHelixController {
  const { frontCanvas, backCanvas, items } = options;
  const backCtx = backCanvas.getContext('2d');

  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
  let width = frontCanvas.clientWidth || window.innerWidth;
  let height = frontCanvas.clientHeight || window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.5 : 2);

  const renderer = new THREE.WebGLRenderer({
    canvas: frontCanvas,
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(dpr);
  renderer.setSize(width, height, false);
  renderer.setClearColor(0x000000, 0);

  const syncBackCanvasSize = () => {
    backCanvas.width = frontCanvas.width;
    backCanvas.height = frontCanvas.height;
  };
  syncBackCanvasSize();

  const scene = new THREE.Scene();
  // 6G Studio telephoto lens framing (fov=30°, distance=14)
  const camera = new THREE.PerspectiveCamera(30, width / Math.max(1, height), 0.1, 100);
  camera.position.set(0, 0, 14);

  const alabasterColor = new THREE.Color('#faf1ea');
  const gridLineColor = new THREE.Color('#160d0b');

  // Curved architectural grid backdrop (BackSide cylinder, matches 6G Studio room curvature)
  const gridGeom = new THREE.CylinderGeometry(
    GRID_RADIUS,
    GRID_RADIUS,
    GRID_HEIGHT,
    128,
    48,
    true
  );
  const gridUniforms = {
    uScroll: { value: 0 },
    uFlat: { value: 0.25 },
    uUnscale: { value: 1 },
    uAlpha: { value: 0.6 },
    uStrength: { value: 0.088 },
    uColor: { value: gridLineColor },
    uLine: { value: 1.15 },
    uBendH: { value: 0 },
    uBendV: { value: 0 },
  };
  const gridMat = new THREE.ShaderMaterial({
    vertexShader: GRID_VERT,
    fragmentShader: GRID_FRAG,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    uniforms: gridUniforms,
  });
  const gridMesh = new THREE.Mesh(gridGeom, gridMat);
  gridMesh.renderOrder = -1;
  gridMesh.frustumCulled = false;
  scene.add(gridMesh);

  // Offscreen render target for optical top/bottom RGB chromatic lens stretch
  const makeTarget = (w: number, h: number) => {
    const rtW = Math.max(1, Math.round(w * dpr));
    const rtH = Math.max(1, Math.round(h * dpr));
    const useMsaa = !isCoarsePointer && w >= 768 && renderer.capabilities.isWebGL2;
    try {
      return new THREE.WebGLRenderTarget(rtW, rtH, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        samples: useMsaa ? 4 : 0,
      });
    } catch {
      return new THREE.WebGLRenderTarget(rtW, rtH, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
      });
    }
  };

  let renderTarget = makeTarget(width, height);

  const postScene = new THREE.Scene();
  const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postUniforms = {
    tDiffuse: { value: renderTarget.texture },
    uResolution: { value: new THREE.Vector2(width * dpr, height * dpr) },
    uBandPx: { value: Math.min(76, Math.max(44, height * 0.065)) * dpr },
    uReducedMotion: { value: options.reducedMotion ? 1.0 : 0.0 },
  };
  const postMat = new THREE.ShaderMaterial({
    vertexShader: POST_VERT,
    fragmentShader: POST_FRAG,
    uniforms: postUniforms,
    transparent: false,
    depthTest: false,
    depthWrite: false,
  });
  const postQuadGeom = new THREE.PlaneGeometry(2, 2);
  const postQuad = new THREE.Mesh(postQuadGeom, postMat);
  postScene.add(postQuad);

  // Build 30 equal-area curved poster meshes distributed cleanly across 4 structured columns
  const placeholderTex = createPlaceholderTexture();
  const textureLoader = new THREE.TextureLoader();
  const slots: CardSlot[] = [];
  const hitMeshes: THREE.Object3D[] = [];
  const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const baseArea = 2.08;
  const shellOffsets = [-0.24, 0.28, 0.56];

  items.forEach((item, index) => {
    const aspect = item.image.width / Math.max(1, item.image.height);
    const cardW = Math.sqrt(baseArea * aspect);
    const cardH = Math.sqrt(baseArea / aspect);

    const geometry = createCurvedCardGeometry(cardW, cardH, CYLINDER_RADIUS, 24, 18);
    const hitGeometry = createCurvedCardGeometry(cardW, cardH, CYLINDER_RADIUS, 6, 1);

    const material = new THREE.ShaderMaterial({
      vertexShader: CARD_VERT,
      fragmentShader: CARD_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: placeholderTex },
        uSize: { value: new THREE.Vector2(cardW, cardH) },
        uBg: { value: alabasterColor },
        uHover: { value: 0 },
        uFade: { value: 0 },
        uHide: { value: 0 },
        uOpacity: { value: 1 },
        uLoad: { value: 1 },
        uCenter: { value: 14 },
        uClock: { value: 0 },
        uBendH: { value: 0 },
        uBendV: { value: 0 },
        uTumble: { value: new THREE.Vector2(0, 0) },
        uTint0: { value: new THREE.Color(item.tint[0]) },
        uTint1: { value: new THREE.Color(item.tint[1]) },
        uTint2: { value: new THREE.Color(item.tint[2]) },
        uTint3: { value: new THREE.Color(item.tint[3]) },
      },
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData.slotIndex = index;
    mesh.userData.hit = hitGeometry;
    mesh.raycast = function (raycasterRef, intersects) {
      const saved = this.geometry;
      this.geometry = this.userData.hit as THREE.PlaneGeometry;
      THREE.Mesh.prototype.raycast.call(this, raycasterRef, intersects);
      this.geometry = saved;
    };
    scene.add(mesh);
    hitMeshes.push(mesh);

    const seed: readonly [number, number, number, number, number] = [
      seededUnit(index, 0) * Math.PI * 2,
      seededUnit(index, 1) * Math.PI * 2,
      seededUnit(index, 2) * Math.PI * 2,
      seededUnit(index, 3) * Math.PI * 2,
      seededUnit(index, 4) * Math.PI * 2,
    ];

    const slot: CardSlot = {
      item,
      index,
      strand: index % 4,
      mesh,
      material,
      geometry,
      hitGeometry,
      seed,
      tiltX: (seededUnit(index, 5) - 0.5) * 0.085,
      tiltY: (seededUnit(index, 6) - 0.5) * 0.065,
      shellOffset: shellOffsets[index % shellOffsets.length],
      isFront: true,
      isRenderable: false,
      hoverAmount: 0,
      hideAmount: 0,
      hideTarget: 0,
      focusBlend: 0,
      posX: 0,
      posY: 0,
      posZ: 0,
      rotX: 0,
      rotY: 0,
      rotZ: 0,
      scaleNow: 1,
      initializedPose: false,
      loadTarget: 1,
      texture: null,
    };
    slots.push(slot);

    const cachedImg = getDecodedImage(item.thumbSrc) ?? getDecodedImage(item.image.src);
    if (cachedImg) {
      const tex = new THREE.Texture(cachedImg);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.needsUpdate = true;
      slot.texture = tex;
      slot.material.uniforms.uMap.value = tex;
      slot.material.uniforms.uLoad.value = 0;
      slot.loadTarget = 0;
    } else {
      textureLoader.load(
        item.thumbSrc,
        (tex) => {
          if (destroyed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAnisotropy;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          slot.texture = tex;
          slot.material.uniforms.uMap.value = tex;
          slot.loadTarget = 0;
          wakeLoop();
        },
        undefined,
        () => {
          // Keep 4-corner extracted palette placeholder cleanly on load error
        }
      );
    }
  });

  // Finite scroll bounds: subtle teaser at landing (progress=0), complete clear past top rim at exit (progress=1)
  const minCursor = -3.6;
  const maxCursor = Math.max(0, items.length - 1) + 7.0;

  let destroyed = false;
  let reducedMotion = options.reducedMotion;
  let isIntersecting = true;
  let isDocumentVisible = !document.hidden;
  let rafId = 0;

  let targetProgress = 0;
  let targetCursor = minCursor;
  let currentCursor = minCursor;
  let lastCursor = minCursor;
  let bendV = 0;
  let bendH = 0;

  let introAmount = 0;
  let outroAmount = 0;
  let targetZeroGravity = 0;
  let zeroGravityAmount = 0;
  let activeProject: 'all' | GalleryProjectId = 'all';
  let lastReportedWaveIdx = -1;

  // Camera parallax & gentle horizontal cylinder drag (vertical wheel stays untouched)
  let pointerNdcX = 0;
  let pointerNdcY = 0;
  let pointerClientX = 0;
  let pointerClientY = 0;
  let pointerActive = false;
  let camOffsetX = 0;
  let camOffsetY = 0;
  let hoveredSlotIdx: number | null = null;

  let isDragging = false;
  let dragStartX = 0;
  let dragStartAngle = 0;
  let dragMoved = false;
  let targetOrbitAngle = 0;
  let currentOrbitAngle = 0;

  const raycaster = new THREE.Raycaster();
  const pointerVec = new THREE.Vector2();

  const updateCameraFraming = () => {
    const aspect = width / Math.max(1, height);
    camera.aspect = aspect;
    camera.position.z = aspect < 0.72 ? 15.8 : aspect < 1.1 ? 14.8 : 14.0;
    camera.updateProjectionMatrix();
    const gridScale = Math.max(22, camera.position.z + 18) / GRID_RADIUS;
    gridMesh.scale.set(gridScale, 1, gridScale);
    gridUniforms.uUnscale.value = 1 / gridScale;
  };
  updateCameraFraming();

  const wakeLoop = () => {
    if (!rafId && !destroyed && !reducedMotion && isIntersecting && isDocumentVisible) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(renderLoop);
    }
  };

  let cachedCanvasRect = frontCanvas.getBoundingClientRect();
  const refreshCanvasRect = () => {
    cachedCanvasRect = frontCanvas.getBoundingClientRect();
  };

  const onPointerDown = (event: PointerEvent) => {
    if (!finePointerMq.matches || event.button !== 0 || reducedMotion) return;
    isDragging = true;
    dragMoved = false;
    dragStartX = event.clientX;
    dragStartAngle = targetOrbitAngle;
    frontCanvas.style.cursor = 'grabbing';
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!finePointerMq.matches || reducedMotion) return;
    if (cachedCanvasRect.width <= 0 || cachedCanvasRect.height <= 0) {
      refreshCanvasRect();
    }
    if (cachedCanvasRect.width <= 0 || cachedCanvasRect.height <= 0) return;

    pointerClientX = event.clientX;
    pointerClientY = event.clientY;
    pointerNdcX = ((event.clientX - cachedCanvasRect.left) / cachedCanvasRect.width) * 2 - 1;
    pointerNdcY = -((event.clientY - cachedCanvasRect.top) / cachedCanvasRect.height) * 2 + 1;
    pointerActive = true;

    if (isDragging) {
      const dx = event.clientX - dragStartX;
      if (Math.abs(dx) > 5) dragMoved = true;
      targetOrbitAngle = dragStartAngle + dx * 0.0042;
    }
    wakeLoop();
  };

  const onPointerUp = () => {
    if (!isDragging) return;
    isDragging = false;
    frontCanvas.style.cursor = hoveredSlotIdx !== null ? 'pointer' : '';
    wakeLoop();
  };

  const onPointerLeave = () => {
    pointerActive = false;
    pointerNdcX = 0;
    pointerNdcY = 0;
    isDragging = false;
    if (hoveredSlotIdx !== null) {
      hoveredSlotIdx = null;
      frontCanvas.style.cursor = '';
      options.onCardHover?.({ item: null, clientX: 0, clientY: 0 });
    }
    wakeLoop();
  };

  const onClick = (event: MouseEvent) => {
    if (dragMoved) {
      dragMoved = false;
      return;
    }
    const rect = frontCanvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerVec.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(pointerVec, camera);

    for (const s of slots) {
      s.mesh.visible = s.isRenderable && s.hideAmount < 0.55;
    }
    const hits = raycaster.intersectObjects(hitMeshes, false);
    if (hits.length > 0) {
      const idx = hits[0].object.userData.slotIndex as number | undefined;
      if (typeof idx === 'number' && slots[idx]) {
        options.onCardClick?.(slots[idx].item);
      }
    }
  };

  frontCanvas.addEventListener('pointerenter', refreshCanvasRect, { passive: true });
  frontCanvas.addEventListener('pointerdown', onPointerDown, { passive: true });
  frontCanvas.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  frontCanvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
  frontCanvas.addEventListener('click', onClick);

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      isIntersecting = entries.some((entry) => entry.isIntersecting);
      if (isIntersecting && isDocumentVisible) wakeLoop();
    },
    { threshold: 0.01 }
  );
  intersectionObserver.observe(frontCanvas);

  const onVisibilityChange = () => {
    isDocumentVisible = !document.hidden;
    if (isIntersecting && isDocumentVisible) wakeLoop();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  let lastFrameTime = performance.now();

  const layoutCardsAndRender = (now: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    const elapsedSec = now * 0.001;

    // Smooth cursor damping + scroll-velocity parabolic bowing
    const prevCursor = currentCursor;
    currentCursor += (targetCursor - currentCursor) * Math.min(1, dt * 10);
    const velocity = (currentCursor - prevCursor) / dt;
    const targetBendV = THREE.MathUtils.clamp(-velocity * 0.016, -0.14, 0.14);
    const targetBendH = THREE.MathUtils.clamp(velocity * 0.02, -0.19, 0.19);
    bendV += (targetBendV - bendV) * Math.min(1, dt * 7.5);
    bendH += (targetBendH - bendH) * Math.min(1, dt * 7.5);
    lastCursor = currentCursor;

    // Smooth Zero Gravity float transition + gentle horizontal orbit drag
    zeroGravityAmount += (targetZeroGravity - zeroGravityAmount) * Math.min(1, dt * 4.5);
    currentOrbitAngle += (targetOrbitAngle - currentOrbitAngle) * Math.min(1, dt * 7.5);

    // Subtle pointer camera parallax
    const targetCamX = pointerActive && !isDragging ? pointerNdcX * 0.42 : 0;
    const targetCamY = pointerActive && !isDragging ? -pointerNdcY * 0.24 : 0;
    camOffsetX += (targetCamX - camOffsetX) * Math.min(1, dt * 5.2);
    camOffsetY += (targetCamY - camOffsetY) * Math.min(1, dt * 5.2);
    camera.position.x = camOffsetX;
    camera.position.y = camOffsetY;
    camera.lookAt(0, 0, 0);

    const isCompact = width < 768;
    const orbitRadius = isCompact ? 2.75 : CYLINDER_RADIUS;
    const verticalSpacing = isCompact ? 0.50 : 0.56;
    const cardScaleBase = isCompact ? 0.72 : width < 1100 ? 0.88 : 1.0;

    // Report active wave index (0..29) for quiet bottom-left counter (skip overwrite while filtering a project)
    const waveIdx = Math.max(0, Math.min(items.length - 1, Math.round(currentCursor)));
    if (activeProject === 'all' && waveIdx !== lastReportedWaveIdx && items[waveIdx]) {
      lastReportedWaveIdx = waveIdx;
      options.onActiveWaveChange?.({ index: waveIdx, item: items[waveIdx] });
    }

    // Update curved architectural grid backdrop (bows & drifts in lockstep with cards)
    const gridVisibility = THREE.MathUtils.clamp(0.45 + 0.55 * introAmount, 0, 1) * (1 - outroAmount);
    gridUniforms.uScroll.value = currentCursor * 0.35 + currentOrbitAngle * 1.4;
    gridUniforms.uAlpha.value = gridVisibility;
    gridUniforms.uFlat.value = THREE.MathUtils.clamp((1 - introAmount) * 0.28 + outroAmount * 0.55, 0, 0.7);
    gridUniforms.uBendH.value = bendH;
    gridUniforms.uBendV.value = bendV;
    gridMesh.visible = gridVisibility > 0.005;

    const introScaleBoost = THREE.MathUtils.lerp(0.95, 1.0, introAmount);
    const introZSettle = (1 - introAmount) * -0.55;
    const cardStageOpacity = THREE.MathUtils.clamp(0.55 + 0.45 * introAmount, 0, 1);

    // Pre-assign focused arc slot order when a single project filter is selected
    let focusedOrder = 0;
    const isFiltering = activeProject !== 'all';

    for (const slot of slots) {
      const matchesFilter = !isFiltering || slot.item.projectId === activeProject;
      slot.hideTarget = matchesFilter ? 0 : 1;
      slot.hideAmount += (slot.hideTarget - slot.hideAmount) * Math.min(1, dt * 7.2);

      const targetFocus = isFiltering && matchesFilter ? 1 : 0;
      slot.focusBlend += (targetFocus - slot.focusBlend) * Math.min(1, dt * 6.0);

      // Compute calm 4-column cylindrical wall pose (true 6G Studio geometry)
      const delta = slot.index - currentCursor;
      const helixY = -delta * verticalSpacing;
      const helixTheta = slot.strand * (Math.PI / 2) + slot.index * ANGLE_STEP + currentOrbitAngle;

      let goalX = Math.sin(helixTheta) * orbitRadius;
      let goalY = helixY;
      let goalZ = Math.cos(helixTheta) * orbitRadius + introZSettle;
      let goalRotY = helixTheta;
      let goalRotX = slot.tiltX;
      let goalRotZ = slot.tiltY;
      let goalScale = cardScaleBase * introScaleBoost;

      // In single-project focus mode, smoothly arrange the project's 5 posters into a balanced curved arc
      if (isFiltering && matchesFilter) {
        const arc = FOCUSED_ARC_SLOTS[focusedOrder % FOCUSED_ARC_SLOTS.length];
        focusedOrder += 1;
        const arcTheta = arc.theta + currentOrbitAngle * 0.45;
        const arcRadius = isCompact ? 2.55 : orbitRadius + arc.zOffset;
        const arcX = Math.sin(arcTheta) * arcRadius;
        const arcY = isCompact ? arc.y * 0.88 : arc.y;
        const arcZ = Math.cos(arcTheta) * arcRadius;
        goalX = THREE.MathUtils.lerp(goalX, arcX, slot.focusBlend);
        goalY = THREE.MathUtils.lerp(goalY, arcY, slot.focusBlend);
        goalZ = THREE.MathUtils.lerp(goalZ, arcZ, slot.focusBlend);
        goalRotY = THREE.MathUtils.lerp(goalRotY, arcTheta * 0.72, slot.focusBlend);
        goalRotX = THREE.MathUtils.lerp(goalRotX, slot.tiltX * 0.4, slot.focusBlend);
        goalRotZ = THREE.MathUtils.lerp(goalRotZ, slot.tiltY * 0.4, slot.focusBlend);
        goalScale = THREE.MathUtils.lerp(
          goalScale,
          (isCompact ? 0.84 : 1.12) * introScaleBoost,
          slot.focusBlend
        );
      }

      // 6G Studio Zero Gravity free-float drift + subtle tumble
      let tumbleX = 0;
      let tumbleY = 0;
      if (zeroGravityAmount > 0.001) {
        const zf = zeroGravityAmount;
        const radial = slot.shellOffset * zf + Math.sin(elapsedSec * 0.28 + slot.seed[1]) * 0.16 * zf;
        const tangent = Math.sin(elapsedSec * 0.34 + slot.seed[0]) * 0.36 * zf;
        goalX += Math.sin(goalRotY) * radial + Math.cos(goalRotY) * tangent;
        goalY += Math.sin(elapsedSec * 0.26 + slot.seed[2]) * 0.44 * zf;
        goalZ += Math.cos(goalRotY) * radial - Math.sin(goalRotY) * tangent;
        tumbleX = Math.sin(elapsedSec * 0.45 + slot.seed[3]) * 0.26 * zf;
        tumbleY = Math.cos(elapsedSec * 0.38 + slot.seed[4]) * 0.24 * zf;
      }

      if (!slot.initializedPose) {
        slot.posX = goalX;
        slot.posY = goalY;
        slot.posZ = goalZ;
        slot.rotX = goalRotX;
        slot.rotY = goalRotY;
        slot.rotZ = goalRotZ;
        slot.scaleNow = goalScale;
        slot.initializedPose = true;
      } else {
        const k = Math.min(1, dt * (isFiltering ? 7.5 : 14));
        slot.posX += (goalX - slot.posX) * k;
        slot.posY += (goalY - slot.posY) * k;
        slot.posZ += (goalZ - slot.posZ) * k;
        slot.rotX += (goalRotX - slot.rotX) * k;
        slot.rotY += (goalRotY - slot.rotY) * k;
        slot.rotZ += (goalRotZ - slot.rotZ) * k;
        slot.scaleNow += (goalScale - slot.scaleNow) * k;
      }

      const tooFarY = Math.abs(slot.posY) > 4.65;
      if (tooFarY && !isFiltering) {
        slot.isRenderable = false;
        slot.mesh.visible = false;
        continue;
      }
      if (slot.hideAmount > 0.992) {
        slot.isRenderable = false;
        slot.mesh.visible = false;
        continue;
      }

      slot.isRenderable = true;
      slot.mesh.position.set(slot.posX, slot.posY, slot.posZ);
      slot.mesh.rotation.set(slot.rotX, slot.rotY, slot.rotZ);
      slot.mesh.scale.setScalar(slot.scaleNow);

      // Front arc passes IN FRONT of centered phrase; rear arc passes BEHIND it
      slot.isFront = slot.posZ > 0.12;

      const edgeFade = isFiltering
        ? 0
        : THREE.MathUtils.smoothstep(Math.abs(slot.posY), 2.55, 4.4);
      const isHovered = hoveredSlotIdx === slot.index && slot.hideAmount < 0.45;
      slot.hoverAmount += ((isHovered ? 1 : 0) - slot.hoverAmount) * Math.min(1, dt * 12);

      const curLoad = slot.material.uniforms.uLoad.value as number;
      slot.material.uniforms.uLoad.value =
        curLoad + (slot.loadTarget - curLoad) * Math.min(1, dt * 7);

      slot.material.uniforms.uClock.value = elapsedSec;
      slot.material.uniforms.uHover.value = slot.hoverAmount;
      slot.material.uniforms.uFade.value = edgeFade;
      slot.material.uniforms.uHide.value = slot.hideAmount;
      slot.material.uniforms.uOpacity.value =
        cardStageOpacity * (1 - edgeFade) * (1 - outroAmount);
      slot.material.uniforms.uCenter.value = camera.position.z;
      slot.material.uniforms.uBendH.value = bendH;
      slot.material.uniforms.uBendV.value = bendV;
      (slot.material.uniforms.uTumble.value as THREE.Vector2).set(tumbleX, tumbleY);
    }

    // Raycast across active front + rear cards
    if (pointerActive && finePointerMq.matches && !reducedMotion && !isDragging) {
      for (const s of slots) {
        s.mesh.visible = s.isRenderable && s.hideAmount < 0.55;
      }
      pointerVec.set(pointerNdcX, pointerNdcY);
      raycaster.setFromCamera(pointerVec, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const nextIdx =
        hits.length > 0 && typeof hits[0].object.userData.slotIndex === 'number'
          ? (hits[0].object.userData.slotIndex as number)
          : null;

      if (nextIdx !== hoveredSlotIdx) {
        hoveredSlotIdx = nextIdx;
        frontCanvas.style.cursor = nextIdx !== null ? 'pointer' : '';
      }
      options.onCardHover?.({
        item: nextIdx !== null ? slots[nextIdx].item : null,
        clientX: pointerClientX,
        clientY: pointerClientY,
      });
    }

    // PASS 1: Curved architectural grid + Rear-arc cards -> optical lens -> blit onto backCanvas
    for (const s of slots) {
      s.mesh.visible = s.isRenderable && !s.isFront;
    }
    gridMesh.visible = gridVisibility > 0.005;
    renderer.setRenderTarget(renderTarget);
    renderer.clear();
    renderer.render(scene, camera);

    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(postScene, postCamera);

    if (backCtx) {
      backCtx.clearRect(0, 0, backCanvas.width, backCanvas.height);
      backCtx.drawImage(frontCanvas, 0, 0);
    }

    // PASS 2: Front-arc cards only (grid hidden) -> optical lens -> stays on frontCanvas over phrase
    let hasFrontCards = false;
    for (const s of slots) {
      const vis = s.isRenderable && s.isFront;
      s.mesh.visible = vis;
      if (vis) hasFrontCards = true;
    }
    gridMesh.visible = false;

    if (hasFrontCards) {
      renderer.setRenderTarget(renderTarget);
      renderer.clear();
      renderer.render(scene, camera);

      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(postScene, postCamera);
    } else {
      renderer.setRenderTarget(null);
      renderer.clear();
    }
  };

  const renderLoop = (now: number) => {
    rafId = 0;
    if (destroyed || reducedMotion || !isIntersecting || !isDocumentVisible) return;

    layoutCardsAndRender(now);

    const targetCamX = pointerActive && !isDragging ? pointerNdcX * 0.42 : 0;
    const targetCamY = pointerActive && !isDragging ? -pointerNdcY * 0.24 : 0;
    const stillSettling =
      zeroGravityAmount > 0.002 ||
      targetZeroGravity > 0.002 ||
      Math.abs(targetCursor - currentCursor) > 0.0005 ||
      Math.abs(lastCursor - currentCursor) > 0.0005 ||
      Math.abs(targetOrbitAngle - currentOrbitAngle) > 0.0005 ||
      Math.abs(bendV) > 0.0008 ||
      Math.abs(bendH) > 0.0008 ||
      Math.abs(targetCamX - camOffsetX) > 0.0008 ||
      Math.abs(targetCamY - camOffsetY) > 0.0008 ||
      slots.some(
        (s) =>
          (hoveredSlotIdx === s.index ? s.hoverAmount < 0.995 : s.hoverAmount > 0.005) ||
          Math.abs(s.hideTarget - s.hideAmount) > 0.005 ||
          Math.abs((activeProject !== 'all' && s.item.projectId === activeProject ? 1 : 0) - s.focusBlend) > 0.005 ||
          Math.abs((s.material.uniforms.uLoad.value as number) - s.loadTarget) > 0.01
      );

    if (stillSettling) {
      rafId = requestAnimationFrame(renderLoop);
    }
  };

  if (!reducedMotion) {
    wakeLoop();
  }

  return {
    setProgress(progress: number) {
      targetProgress = THREE.MathUtils.clamp(progress, 0, 1);
      targetCursor = THREE.MathUtils.lerp(minCursor, maxCursor, targetProgress);
      wakeLoop();
    },
    setAtmosphere({ intro, outro }: GalleryAtmosphereState) {
      introAmount = THREE.MathUtils.clamp(intro, 0, 1);
      outroAmount = THREE.MathUtils.clamp(outro, 0, 1);
      wakeLoop();
    },
    setActiveProject(projectId: 'all' | GalleryProjectId) {
      if (activeProject === projectId) return;
      activeProject = projectId;
      hoveredSlotIdx = null;
      frontCanvas.style.cursor = '';
      options.onCardHover?.({ item: null, clientX: 0, clientY: 0 });
      if (projectId === 'all') {
        lastReportedWaveIdx = -1;
      }
      wakeLoop();
    },
    setZeroGravity(enabled: boolean) {
      targetZeroGravity = enabled ? 1 : 0;
      wakeLoop();
    },
    resize() {
      if (destroyed) return;
      width = frontCanvas.clientWidth || window.innerWidth;
      height = frontCanvas.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.5 : 2);

      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      syncBackCanvasSize();
      refreshCanvasRect();

      renderTarget.dispose();
      renderTarget = makeTarget(width, height);
      postUniforms.tDiffuse.value = renderTarget.texture;
      postUniforms.uResolution.value.set(width * dpr, height * dpr);
      postUniforms.uBandPx.value = Math.min(76, Math.max(44, height * 0.065)) * dpr;

      updateCameraFraming();
      wakeLoop();
    },
    setReducedMotion(reduced: boolean) {
      reducedMotion = reduced;
      postUniforms.uReducedMotion.value = reduced ? 1.0 : 0.0;
      if (reduced && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!reduced) {
        wakeLoop();
      }
    },
    destroy() {
      destroyed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      frontCanvas.removeEventListener('pointerenter', refreshCanvasRect);
      frontCanvas.removeEventListener('pointerdown', onPointerDown);
      frontCanvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      frontCanvas.removeEventListener('pointerleave', onPointerLeave);
      frontCanvas.removeEventListener('click', onClick);
      frontCanvas.style.cursor = '';

      gridGeom.dispose();
      gridMat.dispose();
      for (const slot of slots) {
        slot.geometry.dispose();
        slot.hitGeometry.dispose();
        slot.material.dispose();
        slot.texture?.dispose();
      }
      placeholderTex.dispose();
      postQuadGeom.dispose();
      postMat.dispose();
      renderTarget.dispose();
      renderer.dispose();
    },
  };
}
