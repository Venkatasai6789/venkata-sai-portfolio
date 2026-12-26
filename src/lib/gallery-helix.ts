import * as THREE from 'three';
import type { GalleryItem } from '../data/portfolio';
import { getDecodedImage } from './asset-preloader';

export interface GalleryAtmosphereState {
  intro: number;
  outro: number;
}

export interface GalleryHelixOptions {
  frontCanvas: HTMLCanvasElement;
  backCanvas: HTMLCanvasElement;
  items: readonly GalleryItem[];
  reducedMotion: boolean;
}

export interface GalleryHelixController {
  setProgress: (progress: number) => void;
  setAtmosphere: (state: GalleryAtmosphereState) => void;
  resize: () => void;
  setReducedMotion: (reduced: boolean) => void;
  destroy: () => void;
}

const CYLINDER_RADIUS = 3.55;
const ANGLE_STEP = Math.PI / 16; // 11.25 deg — calm 6G Studio 4-column wall
const CARD_CORNER_RADIUS = 0.036;

// Deterministic hash in [0, 1] so card micro-tilts never jitter on remount
function seededUnit(index: number, channel: number): number {
  const x = Math.sin((index + 1) * 127.1 + (channel + 1) * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Curved card vertex shader with parabolic scroll-velocity bowing (no hover scale/effects)
const CARD_VERT = /* glsl */ `
  uniform float uCenter;
  uniform vec2 uSize;
  uniform float uBendH;
  uniform float uBendV;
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
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vBack = clamp((-mv.z - uCenter) / ${CYLINDER_RADIUS.toFixed(2)} * 0.5 + 0.5, 0.0, 1.0);
    vFacing = abs(dot(normalize(normalMatrix * outNorm), normalize(-mv.xyz)));
    gl_Position = projectionMatrix * mv;
  }
`;

// Luminous SDF rounded-rect shader (no discard, no hover rim, blends rear cards gently into #FAF1EA)
const CARD_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform vec3 uBg;
  uniform float uFade;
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

    // Airy atmospheric separation: softly desaturate & veil rear arc toward #FAF1EA
    float grey = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(col, vec3(grey), vBack * 0.14);
    col *= mix(0.92, 1.0, vFacing);
    col = mix(col, uBg, clamp(vBack * 0.20 + uFade * 0.72, 0.0, 1.0));

    float alpha = mask * uOpacity * mix(0.68, 1.0, 1.0 - vBack * 0.55);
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

// Top/bottom optical RGB chromatic lens stretch preserving transparency between back & front canvases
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
  index: number;
  strand: number;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  material: THREE.ShaderMaterial;
  geometry: THREE.PlaneGeometry;
  tiltX: number;
  tiltY: number;
  isFront: boolean;
  isRenderable: boolean;
  loadTarget: number;
  texture: THREE.Texture | null;
}

export function createGalleryHelixController(
  options: GalleryHelixOptions
): GalleryHelixController {
  const { frontCanvas, backCanvas, items } = options;
  const backCtx = backCanvas.getContext('2d');

  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  let width = frontCanvas.clientWidth || window.innerWidth;
  let height = frontCanvas.clientHeight || window.innerHeight;
  const resolveDpr = (w: number) =>
    Math.min(window.devicePixelRatio || 1, isCoarsePointer && w < 768 ? 1.25 : isCoarsePointer ? 1.5 : 2);
  let dpr = resolveDpr(width);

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
  // Telephoto lens framing (fov=30°, distance=14) over pure spotless #FAF1EA alabaster (zero grid lines)
  const camera = new THREE.PerspectiveCamera(30, width / Math.max(1, height), 0.1, 100);
  camera.position.set(0, 0, 14);

  const alabasterColor = new THREE.Color('#faf1ea');

  // Offscreen render target for optical top/bottom RGB chromatic lens stretch
  // CARD_FRAG already performs analytical SDF smoothstep edge anti-aliasing, avoiding costly 4x MSAA resolves
  const makeTarget = (w: number, h: number) => {
    const rtW = Math.max(1, Math.round(w * dpr));
    const rtH = Math.max(1, Math.round(h * dpr));
    return new THREE.WebGLRenderTarget(rtW, rtH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      samples: 0,
    });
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

  // Build 30 equal-area curved poster meshes arranged cleanly across 4 structured columns
  const placeholderTex = createPlaceholderTexture();
  const textureLoader = new THREE.TextureLoader();
  const slots: CardSlot[] = [];
  const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const baseArea = 2.08;

  items.forEach((item, index) => {
    const aspect = item.image.width / Math.max(1, item.image.height);
    const cardW = Math.sqrt(baseArea * aspect);
    const cardH = Math.sqrt(baseArea / aspect);

    const segX = isCoarsePointer ? 10 : 16;
    const segY = isCoarsePointer ? 6 : 10;
    const geometry = createCurvedCardGeometry(cardW, cardH, CYLINDER_RADIUS, segX, segY);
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
        uFade: { value: 0 },
        uOpacity: { value: 1 },
        uLoad: { value: 1 },
        uCenter: { value: 14 },
        uClock: { value: 0 },
        uBendH: { value: 0 },
        uBendV: { value: 0 },
        uTint0: { value: new THREE.Color(item.tint[0]) },
        uTint1: { value: new THREE.Color(item.tint[1]) },
        uTint2: { value: new THREE.Color(item.tint[2]) },
        uTint3: { value: new THREE.Color(item.tint[3]) },
      },
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const slot: CardSlot = {
      index,
      strand: index % 4,
      mesh,
      material,
      geometry,
      tiltX: (seededUnit(index, 5) - 0.5) * 0.085,
      tiltY: (seededUnit(index, 6) - 0.5) * 0.065,
      isFront: true,
      isRenderable: false,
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
          // Keep extracted 4-corner palette placeholder gracefully on load failure
        }
      );
    }
  });

  // Span from pre-entry scroll continuously through the pinned showcase so all 30 posters pass center before Footer fade-out
  const minCursor = -2.8;
  const maxCursor = Math.max(0, items.length - 1) + 2.2;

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
  let clearedForOutro = false;
  let backHasContent = false;

  const updateCameraFraming = () => {
    const aspect = width / Math.max(1, height);
    camera.aspect = aspect;
    camera.position.z = aspect < 0.72 ? 15.8 : aspect < 1.1 ? 14.8 : 14.0;
    camera.updateProjectionMatrix();
  };
  updateCameraFraming();

  const wakeLoop = () => {
    if (!rafId && !destroyed && !reducedMotion && isIntersecting && isDocumentVisible) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(renderLoop);
    }
  };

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
    if (outroAmount >= 0.999) {
      if (!clearedForOutro) {
        clearedForOutro = true;
        if (backCtx && backHasContent) {
          backCtx.clearRect(0, 0, backCanvas.width, backCanvas.height);
          backHasContent = false;
        }
        renderer.setRenderTarget(null);
        renderer.clear();
      }
      return;
    }
    clearedForOutro = false;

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

    camera.position.x = 0;
    camera.position.y = 0;
    camera.lookAt(0, 0, 0);

    const isCompact = width < 768;
    const orbitRadius = isCompact ? 2.75 : CYLINDER_RADIUS;
    const verticalSpacing = isCompact ? 0.50 : 0.56;
    const cardScale =
      (isCompact ? 0.72 : width < 1100 ? 0.88 : 1.0) *
      THREE.MathUtils.lerp(0.94, 1.0, introAmount);
    const introZSettle = (1 - introAmount) * -0.45;
    const cardStageOpacity = THREE.MathUtils.clamp(0.45 + 0.55 * introAmount, 0, 1);

    let hasBackCards = false;
    let hasFrontCards = false;

    for (const slot of slots) {
      const delta = slot.index - currentCursor;
      const posY = -delta * verticalSpacing;

      if (Math.abs(posY) > 4.65) {
        slot.isRenderable = false;
        slot.mesh.visible = false;
        continue;
      }

      const theta = slot.strand * (Math.PI / 2) + slot.index * ANGLE_STEP;
      const posX = Math.sin(theta) * orbitRadius;
      const posZ = Math.cos(theta) * orbitRadius + introZSettle;

      slot.isRenderable = true;
      slot.mesh.position.set(posX, posY, posZ);
      slot.mesh.rotation.set(slot.tiltX, theta, slot.tiltY);
      slot.mesh.scale.setScalar(cardScale);

      // Front arc passes IN FRONT of centered phrase; rear arc passes BEHIND it
      slot.isFront = posZ > 0.12;
      if (slot.isFront) hasFrontCards = true;
      else hasBackCards = true;

      const edgeFade = THREE.MathUtils.smoothstep(Math.abs(posY), 2.55, 4.4);
      const curLoad = slot.material.uniforms.uLoad.value as number;
      slot.material.uniforms.uLoad.value =
        curLoad + (slot.loadTarget - curLoad) * Math.min(1, dt * 7);

      slot.material.uniforms.uClock.value = elapsedSec;
      slot.material.uniforms.uFade.value = edgeFade;
      slot.material.uniforms.uOpacity.value =
        cardStageOpacity * (1 - edgeFade) * (1 - outroAmount);
      slot.material.uniforms.uCenter.value = camera.position.z;
      slot.material.uniforms.uBendH.value = bendH;
      slot.material.uniforms.uBendV.value = bendV;
    }

    // PASS 1: Rear-arc posters -> optical lens -> backCanvas (skip empty pass cleanly)
    if (hasBackCards) {
      for (const s of slots) {
        s.mesh.visible = s.isRenderable && !s.isFront;
      }
      renderer.setRenderTarget(renderTarget);
      renderer.clear();
      renderer.render(scene, camera);

      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(postScene, postCamera);

      if (backCtx) {
        backCtx.clearRect(0, 0, backCanvas.width, backCanvas.height);
        backCtx.drawImage(frontCanvas, 0, 0);
        backHasContent = true;
      }
    } else if (backCtx && backHasContent) {
      backCtx.clearRect(0, 0, backCanvas.width, backCanvas.height);
      backHasContent = false;
    }

    // PASS 2: Front-arc posters only -> optical lens -> frontCanvas (in front of centered phrase)
    if (hasFrontCards) {
      for (const s of slots) {
        s.mesh.visible = s.isRenderable && s.isFront;
      }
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

    const stillSettling =
      Math.abs(targetCursor - currentCursor) > 0.0005 ||
      Math.abs(lastCursor - currentCursor) > 0.0005 ||
      Math.abs(bendV) > 0.0008 ||
      Math.abs(bendH) > 0.0008 ||
      slots.some(
        (s) => Math.abs((s.material.uniforms.uLoad.value as number) - s.loadTarget) > 0.01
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
    resize() {
      if (destroyed) return;
      const nextW = frontCanvas.clientWidth || window.innerWidth;
      const nextH = frontCanvas.clientHeight || window.innerHeight;
      // Ignore small height-only jitter on touch devices (mobile URL bar expand/collapse) to avoid WebGL buffer flashes
      if (isCoarsePointer && Math.abs(nextW - width) < 1 && Math.abs(nextH - height) < 12) {
        return;
      }
      width = nextW;
      height = nextH;
      dpr = resolveDpr(width);

      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      syncBackCanvasSize();
      backHasContent = false;
      clearedForOutro = false;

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

      for (const slot of slots) {
        slot.geometry.dispose();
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
