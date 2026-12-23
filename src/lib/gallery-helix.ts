import * as THREE from 'three';
import type { GalleryItem } from '../data/portfolio';
import { getDecodedImage } from './asset-preloader';

export interface GalleryHoverInfo {
  item: GalleryItem | null;
  clientX: number;
  clientY: number;
}

export interface GalleryHelixOptions {
  frontCanvas: HTMLCanvasElement;
  backCanvas: HTMLCanvasElement;
  items: readonly GalleryItem[];
  reducedMotion: boolean;
  onCardHover?: (info: GalleryHoverInfo) => void;
  onCardClick?: (item: GalleryItem) => void;
}

export interface GalleryHelixController {
  setProgress: (progress: number) => void;
  resize: () => void;
  setReducedMotion: (reduced: boolean) => void;
  destroy: () => void;
}

const CARD_VERT = /* glsl */ `
  varying vec2 vUv;
  varying float vBackFade;
  uniform float uBendH;
  uniform float uBendV;
  uniform float uHover;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Parabolic scroll-velocity bowing along normal/Z + subtle hover lift
    float nx = (uv.x - 0.5) * 2.0;
    float ny = (uv.y - 0.5) * 2.0;
    pos.z += (1.0 - ny * ny) * uBendV * 0.44 + (1.0 - nx * nx) * uBendH * 0.28;
    pos.z += uHover * 0.16;
    pos.xy *= 1.0 + uHover * 0.05;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    // Smooth atmospheric depth separation between front and rear helix arcs
    vBackFade = smoothstep(-3.7, 1.4, worldPos.z);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const CARD_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying float vBackFade;

  uniform sampler2D uMap;
  uniform float uLoaded;
  uniform float uTime;
  uniform float uHover;
  uniform float uOpacity;
  uniform vec2 uSize;
  uniform vec3 uTint0;
  uniform vec3 uTint1;
  uniform vec3 uTint2;
  uniform vec3 uTint3;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    // Flip horizontal UV when viewed from rear half of cylinder
    vec2 sampleUv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);

    // Aspect-normalized SDF rounded rectangle matching architectural micro-radii
    float minDim = min(uSize.x, uSize.y);
    vec2 halfExt = vec2(uSize.x / minDim, uSize.y / minDim) * 0.5;
    vec2 p = (vUv - 0.5) * vec2(uSize.x / minDim, uSize.y / minDim);
    float radius = 0.036;
    float dist = sdRoundedBox(p, halfExt, radius);
    float aa = max(fwidth(dist), 0.002);
    float mask = 1.0 - smoothstep(-aa, aa, dist);
    if (mask <= 0.002) discard;

    // 4-corner Obsidian/Crimson shimmer placeholder while texture loads
    vec3 topGrad = mix(uTint0, uTint1, vUv.x);
    vec3 botGrad = mix(uTint2, uTint3, vUv.x);
    vec3 placeholder = mix(botGrad, topGrad, vUv.y);
    float shimmerWave = 0.5 + 0.5 * sin((vUv.x + vUv.y) * 5.0 - uTime * 2.4);
    placeholder += vec3(0.14, 0.04, 0.02) * shimmerWave * 0.45;

    vec4 texCol = texture2D(uMap, sampleUv);
    vec3 surfaceCol = mix(placeholder, texCol.rgb, uLoaded);

    // Subtle atmospheric shading on rear arc + crisp lift on hover
    float depthShade = mix(0.68, 1.0, vBackFade);
    surfaceCol = surfaceCol * depthShade + vec3(0.016, 0.010, 0.008) * vBackFade;
    surfaceCol += vec3(0.06, 0.028, 0.015) * uHover;

    // Subtle Ember 400 hover rim without idle stroke
    float borderRing = smoothstep(-0.02, -0.006, dist) * (1.0 - smoothstep(-0.004, 0.002, dist));
    vec3 hotBorder = vec3(0.965, 0.463, 0.141) * 0.88;
    surfaceCol = mix(surfaceCol, hotBorder, borderRing * uHover);

    float alpha = mask * uOpacity * mix(0.58, 1.0, vBackFade);
    gl_FragColor = vec4(surfaceCol, alpha);
  }
`;

const POST_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const POST_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tDiffuse;
  uniform vec2 uResolution;
  uniform float uBandPx;
  uniform float uReducedMotion;

  vec2 lensUv(vec2 uv, float bandNorm, float spread) {
    if (uv.y < bandNorm) {
      float d = uv.y;
      float k = smoothstep(bandNorm, 0.0, d);
      float x = 0.5 + (uv.x - 0.5) / (1.0 + 0.30 * k * spread);
      float y = bandNorm - (bandNorm - d) / (1.0 + 0.90 * k * spread);
      return vec2(x, clamp(y, 0.0, 1.0));
    }
    if (uv.y > 1.0 - bandNorm) {
      float d = 1.0 - uv.y;
      float k = smoothstep(bandNorm, 0.0, d);
      float x = 0.5 + (uv.x - 0.5) / (1.0 + 0.30 * k * spread);
      float y = (1.0 - bandNorm) + (bandNorm - d) / (1.0 + 0.90 * k * spread);
      return vec2(x, clamp(y, 0.0, 1.0));
    }
    return uv;
  }

  vec4 sampleSmear(sampler2D tex, vec2 uv, float smearStep) {
    vec4 c0 = texture2D(tex, uv);
    vec4 c1 = texture2D(tex, clamp(uv + vec2(0.0, smearStep), 0.0, 1.0));
    vec4 c2 = texture2D(tex, clamp(uv - vec2(0.0, smearStep), 0.0, 1.0));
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

    // Transparent-preserving optical RGB chromatic lens-stretch at top & bottom viewport rims
    vec2 uvR = lensUv(vUv, bandNorm, 1.12);
    vec2 uvG = lensUv(vUv, bandNorm, 1.00);
    vec2 uvB = lensUv(vUv, bandNorm, 0.88);

    float smearStep = (bandNorm * 0.08) * edgeFactor;
    vec4 sR = sampleSmear(tDiffuse, uvR, smearStep);
    vec4 sG = sampleSmear(tDiffuse, uvG, smearStep);
    vec4 sB = sampleSmear(tDiffuse, uvB, smearStep);

    float outAlpha = clamp((sR.a + sG.a + sB.a) / 3.0, 0.0, 1.0);
    float tipFade = 1.0 - smoothstep(bandNorm * 0.6, 0.0, dEdge);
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
  radius: number
): THREE.PlaneGeometry {
  const geom = new THREE.PlaneGeometry(width, height, 28, 24);
  const pos = geom.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const theta = x / radius;
    pos.setX(i, Math.sin(theta) * radius);
    pos.setZ(i, Math.cos(theta) * radius - radius + z);
  }

  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

function createPlaceholderTexture(): THREE.DataTexture {
  const tex = new THREE.DataTexture(new Uint8Array([13, 11, 11, 255]), 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

interface CardSlot {
  item: GalleryItem;
  index: number;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  material: THREE.ShaderMaterial;
  geometry: THREE.PlaneGeometry;
  strandAngle: number;
  isFront: boolean;
  isWithinVerticalWindow: boolean;
  hoverAmount: number;
  loadedTarget: number;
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
  const camera = new THREE.PerspectiveCamera(40, width / Math.max(1, height), 0.1, 40);
  camera.position.set(0, 0, 10.6);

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

  // Build 14 cylindrical curved card meshes (no background grid)
  const placeholderTex = createPlaceholderTexture();
  const textureLoader = new THREE.TextureLoader();
  const slots: CardSlot[] = [];
  const hitMeshes: THREE.Object3D[] = [];
  const curveRadius = 3.7;

  items.forEach((item, index) => {
    const aspect = item.image.width / Math.max(1, item.image.height);
    let baseW: number;
    let baseH: number;
    if (aspect >= 1) {
      baseW = 1.78;
      baseH = baseW / Math.min(aspect, 1.75);
    } else {
      baseH = 1.72;
      baseW = Math.max(0.86, baseH * aspect);
    }

    const geometry = createCurvedCardGeometry(baseW, baseH, curveRadius);
    const material = new THREE.ShaderMaterial({
      vertexShader: CARD_VERT,
      fragmentShader: CARD_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: placeholderTex },
        uLoaded: { value: 0 },
        uTime: { value: 0 },
        uHover: { value: 0 },
        uOpacity: { value: 1 },
        uBendH: { value: 0 },
        uBendV: { value: 0 },
        uSize: { value: new THREE.Vector2(baseW, baseH) },
        uTint0: { value: new THREE.Color(item.tint[0]) },
        uTint1: { value: new THREE.Color(item.tint[1]) },
        uTint2: { value: new THREE.Color(item.tint[2]) },
        uTint3: { value: new THREE.Color(item.tint[3]) },
      },
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData.slotIndex = index;
    scene.add(mesh);
    hitMeshes.push(mesh);

    // 4-strand 360-degree distribution wrapping evenly around the center phrase
    const jitter = (((index * 0.61803398875) % 1) - 0.5) * 0.44;
    const strandAngle = (index % 4) * (Math.PI / 2) + jitter;

    const slot: CardSlot = {
      item,
      index,
      mesh,
      material,
      geometry,
      strandAngle,
      isFront: true,
      isWithinVerticalWindow: false,
      hoverAmount: 0,
      loadedTarget: 0,
      texture: null,
    };
    slots.push(slot);

    const cachedImg = getDecodedImage(item.image.src);
    if (cachedImg) {
      const tex = new THREE.Texture(cachedImg);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.needsUpdate = true;
      slot.texture = tex;
      slot.material.uniforms.uMap.value = tex;
      slot.material.uniforms.uLoaded.value = 1;
      slot.loadedTarget = 1;
    } else {
      textureLoader.load(
        item.image.src,
        (tex) => {
          if (destroyed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          slot.texture = tex;
          slot.material.uniforms.uMap.value = tex;
          slot.loadedTarget = 1;
          wakeLoop();
        },
        undefined,
        () => {
          // Keep shimmer tint placeholder gracefully on load failure
        }
      );
    }
  });

  // Finite non-looping helix cursor bounds: bottom entry -> 360° orbit around phrase -> complete top exit
  const minCursor = -3.4;
  const maxCursor = Math.max(0, items.length - 1) + 4.4;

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

  let pointerNdcX = 0;
  let pointerNdcY = 0;
  let camOffsetX = 0;
  let camOffsetY = 0;
  let pointerClientX = 0;
  let pointerClientY = 0;
  let pointerActive = false;
  let hoveredSlotIdx: number | null = null;

  const raycaster = new THREE.Raycaster();
  const pointerVec = new THREE.Vector2();
  const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');

  const updateCameraFraming = () => {
    const aspect = width / Math.max(1, height);
    camera.aspect = aspect;
    camera.position.z = aspect < 0.72 ? 12.2 : 10.6;
    camera.updateProjectionMatrix();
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
    wakeLoop();
  };

  const onPointerLeave = () => {
    pointerActive = false;
    pointerNdcX = 0;
    pointerNdcY = 0;
    if (hoveredSlotIdx !== null) {
      hoveredSlotIdx = null;
      frontCanvas.style.cursor = '';
      options.onCardHover?.({ item: null, clientX: 0, clientY: 0 });
    }
    wakeLoop();
  };

  const onClick = (event: MouseEvent) => {
    const rect = frontCanvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerVec.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(pointerVec, camera);

    // Ensure all active cards in window are temporarily raycastable regardless of pass visibility
    for (const s of slots) s.mesh.visible = s.isWithinVerticalWindow;
    const hits = raycaster.intersectObjects(hitMeshes, false);
    if (hits.length > 0) {
      const idx = hits[0].object.userData.slotIndex as number | undefined;
      if (typeof idx === 'number' && slots[idx]) {
        options.onCardClick?.(slots[idx].item);
      }
    }
  };

  frontCanvas.addEventListener('pointerenter', refreshCanvasRect, { passive: true });
  frontCanvas.addEventListener('pointermove', onPointerMove, { passive: true });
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

    // Smooth cursor damping + scroll-reactive bowing
    const prevCursor = currentCursor;
    currentCursor += (targetCursor - currentCursor) * Math.min(1, dt * 11);
    const velocity = (currentCursor - prevCursor) / dt;
    const targetBendV = THREE.MathUtils.clamp(-velocity * 0.024, -0.16, 0.16);
    const targetBendH = THREE.MathUtils.clamp(velocity * 0.028, -0.24, 0.24);
    bendV += (targetBendV - bendV) * Math.min(1, dt * 8);
    bendH += (targetBendH - bendH) * Math.min(1, dt * 8);
    lastCursor = currentCursor;

    // Subtle pointer camera parallax
    const targetCamX = pointerActive ? pointerNdcX * 0.42 : 0;
    const targetCamY = pointerActive ? -pointerNdcY * 0.26 : 0;
    camOffsetX += (targetCamX - camOffsetX) * Math.min(1, dt * 5.5);
    camOffsetY += (targetCamY - camOffsetY) * Math.min(1, dt * 5.5);
    camera.position.x = camOffsetX;
    camera.position.y = camOffsetY;
    camera.lookAt(0, 0, 0);

    const isCompact = width < 768;
    const orbitRadius = isCompact ? 2.55 : 3.7;
    const verticalSpacing = isCompact ? 1.06 : 1.18;
    const cardScale = isCompact ? 0.72 : width < 1100 ? 0.88 : 1.0;

    for (const slot of slots) {
      const delta = slot.index - currentCursor;
      const y = -delta * verticalSpacing;

      if (Math.abs(y) > 5.4) {
        slot.isWithinVerticalWindow = false;
        slot.mesh.visible = false;
        continue;
      }
      slot.isWithinVerticalWindow = true;

      // Full 360-degree vertical cylindrical helix around the centered 2-line phrase
      const theta = slot.strandAngle + delta * 0.68;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      slot.mesh.position.set(sinT * orbitRadius, y, cosT * orbitRadius);
      slot.mesh.rotation.set(0, theta * 0.86, 0);
      slot.mesh.scale.setScalar(cardScale);

      // Front half of cylinder sweeps OVER the center text; rear half glides BEHIND it
      slot.isFront = cosT > 0.08;

      const edgeFade = 1.0 - THREE.MathUtils.smoothstep(Math.abs(y), 3.4, 5.1);
      const isHovered = hoveredSlotIdx === slot.index;
      slot.hoverAmount += ((isHovered ? 1 : 0) - slot.hoverAmount) * Math.min(1, dt * 12);

      const curLoaded = slot.material.uniforms.uLoaded.value as number;
      slot.material.uniforms.uLoaded.value =
        curLoaded + (slot.loadedTarget - curLoaded) * Math.min(1, dt * 7);

      slot.material.uniforms.uTime.value = elapsedSec;
      slot.material.uniforms.uHover.value = slot.hoverAmount;
      slot.material.uniforms.uOpacity.value = edgeFade;
      slot.material.uniforms.uBendH.value = bendH;
      slot.material.uniforms.uBendV.value = bendV;
    }

    // Raycast across both front & rear active cards (prioritizing nearest to camera)
    if (pointerActive && finePointerMq.matches && !reducedMotion) {
      for (const s of slots) s.mesh.visible = s.isWithinVerticalWindow;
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

    // PASS 1: Rear-arc cards (z <= 0) -> post-process optical lens -> blit to backCanvas (behind text)
    let hasBackCards = false;
    let hasFrontCards = false;
    for (const s of slots) {
      if (!s.isWithinVerticalWindow) continue;
      if (s.isFront) hasFrontCards = true;
      else hasBackCards = true;
    }

    if (hasBackCards) {
      for (const s of slots) s.mesh.visible = s.isWithinVerticalWindow && !s.isFront;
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
    } else if (backCtx) {
      backCtx.clearRect(0, 0, backCanvas.width, backCanvas.height);
    }

    // PASS 2: Front-arc cards (z > 0) -> post-process optical lens -> stays on frontCanvas (in front of text)
    if (hasFrontCards) {
      for (const s of slots) s.mesh.visible = s.isWithinVerticalWindow && s.isFront;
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

    const targetCamX = pointerActive ? pointerNdcX * 0.42 : 0;
    const targetCamY = pointerActive ? -pointerNdcY * 0.26 : 0;
    const stillSettling =
      Math.abs(targetCursor - currentCursor) > 0.0004 ||
      Math.abs(lastCursor - currentCursor) > 0.0004 ||
      Math.abs(bendV) > 0.0008 ||
      Math.abs(bendH) > 0.0008 ||
      Math.abs(targetCamX - camOffsetX) > 0.0008 ||
      Math.abs(targetCamY - camOffsetY) > 0.0008 ||
      slots.some(
        (s) =>
          (hoveredSlotIdx === s.index ? s.hoverAmount < 0.995 : s.hoverAmount > 0.005) ||
          Math.abs((s.material.uniforms.uLoaded.value as number) - s.loadedTarget) > 0.01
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
      frontCanvas.removeEventListener('pointermove', onPointerMove);
      frontCanvas.removeEventListener('pointerleave', onPointerLeave);
      frontCanvas.removeEventListener('click', onClick);
      frontCanvas.style.cursor = '';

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
