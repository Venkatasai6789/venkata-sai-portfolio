import { getDecodedImage } from "./asset-preloader";

export function initWavyHero({
  container,
  imageSrc = "/assets/Cinematic_Red-Orange_Glow_Gradient.png",
  videoFallbackSrc = "/assets/Cinematic_Red-Orange_Glow_Wavy.mp4",
  mouseDrift = true,      // <-- Activates lukebaffait.fr-style cursor wave drift
  mouseStrength = 0.85,   // 0.3 = subtle, 0.85 = matches preview, 1.2 = strong
  mouseMomentum = 0.06,   // Lower = silkier inertia (0.04–0.10)
  loopDuration = 12.0,    // Seamless loop cycle in seconds
  radius = 0.22,
  onReady,
} = {}) {
  const el = typeof container === "string" ? document.querySelector(container) : container;
  if (!el) throw new Error("WavyHero: container not found");

  let readyNotified = false;
  const notifyReady = () => {
    if (readyNotified) return;
    readyNotified = true;
    onReady?.();
  };

  el.style.position = el.style.position || "relative";
  el.style.overflow = "hidden";

  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    display: "block",
    pointerEvents: "none",
    zIndex: "0",
  });
  el.prepend(canvas);

  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) {
    // Automatic MP4 video + smooth CSS parallax mouse-drift fallback
    canvas.remove();
    return initVideoParallaxFallback(el, videoFallbackSrc, mouseDrift, mouseMomentum, 28, notifyReady);
  }

  const VS = `#version 300 es
  precision mediump float;
  in vec2 aPos;
  out vec2 vTextureCoord;
  void main() {
    vTextureCoord = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }`;

  const FS_FLOW = `#version 300 es
  precision highp float;
  in vec2 vTextureCoord;
  uniform sampler2D uTexture;
  uniform float uTimeVal;
  uniform vec2 uInvPos;
  uniform vec2 uResolution;
  vec3 hash33(vec3 p3) {
    p3 = fract(p3 * vec3(0.1031, 0.11369, 0.13787));
    p3 += dot(p3, p3.yxz + 19.19);
    return -1.0 + 2.0 * fract(vec3(
      (p3.x + p3.y) * p3.z,
      (p3.x + p3.z) * p3.y,
      (p3.y + p3.z) * p3.x
    ));
  }
  float perlin_noise(vec3 p) {
    vec3 pi = floor(p), pf = p - pi, w = pf * pf * (3.0 - 2.0 * pf);
    float n000 = dot(pf - vec3(0,0,0), hash33(pi + vec3(0,0,0)));
    float n100 = dot(pf - vec3(1,0,0), hash33(pi + vec3(1,0,0)));
    float n010 = dot(pf - vec3(0,1,0), hash33(pi + vec3(0,1,0)));
    float n110 = dot(pf - vec3(1,1,0), hash33(pi + vec3(1,1,0)));
    float n001 = dot(pf - vec3(0,0,1), hash33(pi + vec3(0,0,1)));
    float n101 = dot(pf - vec3(1,0,1), hash33(pi + vec3(1,0,1)));
    float n011 = dot(pf - vec3(0,1,1), hash33(pi + vec3(0,1,1)));
    float n111 = dot(pf - vec3(1,1,1), hash33(pi + vec3(1,1,1)));
    return mix(
      mix(mix(n000, n100, w.x), mix(n010, n110, w.x), w.y),
      mix(mix(n001, n101, w.x), mix(n011, n111, w.x), w.y),
      w.z
    );
  }
  const float PI = 3.14159265359;
  out vec4 fragColor;
  void main() {
    vec2 uv = vTextureCoord, st = uv;
    float aspectRatio = uResolution.x / max(uResolution.y, 0.001);
    vec2 aspectVec = vec2(aspectRatio, 1.0);
    float freq = 5.0 * (0.168 / ((aspectRatio + 1.0) * 0.5));
    float rad = (360.0 * (0.999 * 6.0)) * PI / 180.0;
    for (int i = 0; i < 8; i++) {
      vec2 scaled = (clamp(st, -1.0, 2.0) - 0.5) * aspectVec + uInvPos;
      float ang = (perlin_noise(vec3((scaled - 0.5) * freq, uTimeVal)) - 0.5) * rad;
      st += vec2(cos(ang), sin(ang)) * 0.02;
    }
    fragColor = texture(uTexture, mix(uv, clamp(st, 0.0, 1.0), 0.51));
  }`;

  const FS_BLUR = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 vTextureCoord;
  uniform sampler2D uTexture;
  uniform vec2 uResolution;
  uniform int uPass;
  uvec2 pcg2d(uvec2 v) {
    v = v * 1664525u + 1013904223u;
    v.x += v.y * v.y * 1664525u + 1013904223u;
    v.y += v.x * v.x * 1664525u + 1013904223u;
    v ^= v >> 16;
    v.x += v.y * v.y * 1664525u + 1013904223u;
    v.y += v.x * v.x * 1664525u + 1013904223u;
    return v;
  }
  float deband() {
    uvec2 v = pcg2d(floatBitsToUint(gl_FragCoord.xy));
    return (float(v.x ^ v.y) / float(0xffffffffu) - 0.5) / 255.0;
  }
  const float W[36] = float[36](
    0.00094768,0.00151965,0.00237008,0.00359517,0.00530410,0.00761097,
    0.01062197,0.01441804,0.01903459,0.02444090,0.03052299,0.03707432,
    0.04379813,0.05032389,0.05623791,0.06112521,0.06461716,0.06643724,
    0.06643724,0.06461716,0.06112521,0.05623791,0.05032389,0.04379813,
    0.03707432,0.03052299,0.02444090,0.01903459,0.01441804,0.01062197,
    0.00761097,0.00530410,0.00359517,0.00237008,0.00151965,0.00094768
  );
  out vec4 fragColor;
  void main() {
    vec2 uv = vTextureCoord;
    float inner = distance(uv, vec2(0.5));
    float outer = max(0.0, 1.0 - inner);
    float amount = (0.5 * (uPass == 1 ? 6.0 : 11.0)) * mix(inner, outer, 1.32);
    float stepV = amount * 0.001 * (uResolution.x / uResolution.y);
    vec4 col = vec4(0.0);
    float wsum = 0.0;
    for (int i = 0; i < 36; i++) {
      col += texture(uTexture, clamp(vec2(uv.x, uv.y + float(i - 18) * stepV), 0.0, 1.0)) * W[i];
      wsum += W[i];
    }
    col /= wsum;
    if (uPass == 3) {
      col.rgb += deband();
      // Subtle GPU-composited edge attenuation and lower vignette for editorial legibility (Zero-Gradient CSS compliant)
      float edgeDist = distance(uv, vec2(0.5, 0.44));
      float radialShade = smoothstep(0.32, 0.85, edgeDist) * 0.34;
      float bottomShade = smoothstep(0.36, 0.0, uv.y) * 0.42;
      float shade = clamp(max(radialShade, bottomShade), 0.0, 0.62);
      col.rgb = mix(col.rgb, vec3(0.0392, 0.0314, 0.0314), shade);
    }
    fragColor = col;
  }`;

  const makeProg = (fs) => {
    const s1 = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(s1, VS); gl.compileShader(s1);
    const s2 = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(s2, fs); gl.compileShader(s2);
    const p = gl.createProgram();
    gl.attachShader(p, s1); gl.attachShader(p, s2); gl.linkProgram(p);
    return p;
  };
  const makeFBO = (w, h) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { fbo, tex, w, h };
  };

  const progFlow = makeProg(FS_FLOW);
  const progBlur = makeProg(FS_BLUR);
  const flowUniforms = {
    uTexture: gl.getUniformLocation(progFlow, "uTexture"),
    uTimeVal: gl.getUniformLocation(progFlow, "uTimeVal"),
    uInvPos: gl.getUniformLocation(progFlow, "uInvPos"),
    uResolution: gl.getUniformLocation(progFlow, "uResolution"),
  };
  const blurUniforms = {
    uTexture: gl.getUniformLocation(progBlur, "uTexture"),
    uResolution: gl.getUniformLocation(progBlur, "uResolution"),
    uPass: gl.getUniformLocation(progBlur, "uPass"),
  };
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  for (const p of [progFlow, progBlur]) {
    const loc = gl.getAttribLocation(p, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  }

  const fboFlow = makeFBO(480, 270);
  const fboB1 = makeFBO(480, 270);
  const imgTex = gl.createTexture();

  // Cached rect prevents forced synchronous layout reads on every pointermove
  const coarseMq = window.matchMedia("(pointer: coarse)");
  let cachedRect = el.getBoundingClientRect();
  let canvasW = 0;
  let canvasH = 0;
  const syncCanvasSize = (force = false) => {
    const cssW = Math.max(320, el.clientWidth);
    const cssH = Math.max(180, el.clientHeight);
    const isCompactMobile = coarseMq.matches && window.innerWidth < 768;
    const maxDpr = isCompactMobile ? 1 : coarseMq.matches ? 1.5 : 2;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(320, Math.round(cssW * dpr));
    const h = Math.max(180, Math.round(cssH * dpr));
    // Avoid reallocating the WebGL drawing buffer on minor mobile URL-bar height churn (prevents 1-frame flash)
    if (!force && coarseMq.matches && Math.abs(w - canvasW) < 2 && Math.abs(h - canvasH) < Math.round(12 * dpr)) {
      return;
    }
    if (canvasW !== w || canvasH !== h) {
      canvasW = w;
      canvasH = h;
      canvas.width = w;
      canvas.height = h;
    }
  };
  syncCanvasSize(true);
  const refreshRect = () => {
    cachedRect = el.getBoundingClientRect();
    syncCanvasSize(false);
  };

  // Mouse drift state (tracks pointer across hero with smooth momentum)
  let targetMX = 0.5, targetMY = 0.5;
  let smoothMX = 0.5, smoothMY = 0.5;
  const onPointerMove = (e) => {
    if (!isVisible || !isDocVisible) return;
    const w = cachedRect.width || 1;
    const h = cachedRect.height || 1;
    targetMX = Math.max(0, Math.min(1, (e.clientX - cachedRect.left) / w));
    targetMY = Math.max(0, Math.min(1, 1 - (e.clientY - cachedRect.top) / h));
  };
  const onPointerLeave = () => { targetMX = 0.5; targetMY = 0.5; };
  el.addEventListener("pointerenter", refreshRect, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("resize", refreshRect, { passive: true });
  el.addEventListener("pointerleave", onPointerLeave, { passive: true });

  const resizeObserver =
    typeof ResizeObserver !== "undefined" ? new ResizeObserver(refreshRect) : null;
  resizeObserver?.observe(el);

  let rafId = 0, lastTs = null, elapsed = 0, destroyed = false;
  let isVisible = true, isDocVisible = !document.hidden, textureUploaded = false;
  const FREQ = 5.0 * (0.168 / ((16 / 9 + 1) * 0.5));

  const scheduleNextFrame = () => {
    if (!destroyed && textureUploaded && isVisible && isDocVisible && !rafId) {
      lastTs = null;
      rafId = requestAnimationFrame(render);
    }
  };

  const pauseLoop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const visibilityObserver =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(
          (entries) => {
            isVisible = entries.some((entry) => entry.isIntersecting);
            if (isVisible && isDocVisible) {
              refreshRect();
              scheduleNextFrame();
            } else {
              pauseLoop();
            }
          },
          { threshold: 0.01 }
        )
      : null;
  visibilityObserver?.observe(el);

  const onVisibilityChange = () => {
    isDocVisible = !document.hidden;
    if (isVisible && isDocVisible) {
      scheduleNextFrame();
    } else {
      pauseLoop();
    }
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  const render = (ts) => {
    rafId = 0;
    if (destroyed || !isVisible || !isDocVisible) return;
    if (lastTs === null) lastTs = ts;
    elapsed = (elapsed + Math.min(0.1, (ts - lastTs) / 1000)) % loopDuration;
    lastTs = ts;

    // Smooth cursor inertia (lerp)
    smoothMX += (targetMX - smoothMX) * mouseMomentum;
    smoothMY += (targetMY - smoothMY) * mouseMomentum;

    const w = canvasW || Math.max(320, canvas.width);
    const h = canvasH || Math.max(180, canvas.height);

    const theta = (2 * Math.PI * elapsed) / loopDuration;
    const tVal = 0.95 + radius * Math.sin(theta);
    let invX = 0.5 + (radius / FREQ) * Math.cos(theta);
    let invY = 0.5 + (radius * 0.25 / FREQ) * Math.sin(theta);

    // Apply interactive mouse drift into the flowField noise origin
    if (mouseDrift) {
      invX += (0.5 - smoothMX) * mouseStrength;
      invY += (0.5 - smoothMY) * mouseStrength;
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, fboFlow.fbo);
    gl.viewport(0, 0, fboFlow.w, fboFlow.h);
    gl.useProgram(progFlow);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, imgTex);
    gl.uniform1i(flowUniforms.uTexture, 0);
    gl.uniform1f(flowUniforms.uTimeVal, tVal);
    gl.uniform2f(flowUniforms.uInvPos, invX, invY);
    gl.uniform2f(flowUniforms.uResolution, w, h);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fboB1.fbo);
    gl.viewport(0, 0, fboB1.w, fboB1.h);
    gl.useProgram(progBlur);
    gl.bindTexture(gl.TEXTURE_2D, fboFlow.tex);
    gl.uniform1i(blurUniforms.uTexture, 0);
    gl.uniform2f(blurUniforms.uResolution, w, h);
    gl.uniform1i(blurUniforms.uPass, 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.bindTexture(gl.TEXTURE_2D, fboB1.tex);
    gl.uniform1i(blurUniforms.uPass, 3);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    notifyReady();
    if (isVisible && isDocVisible) {
      rafId = requestAnimationFrame(render);
    }
  };

  const uploadTexture = (sourceImg) => {
    if (destroyed) return;
    gl.bindTexture(gl.TEXTURE_2D, imgTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceImg);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    textureUploaded = true;
    // Render one immediate frame so preloader readiness always fires even if offscreen
    rafId = requestAnimationFrame(render);
  };

  const cachedImg = getDecodedImage(imageSrc);
  if (cachedImg) {
    uploadTexture(cachedImg);
  } else {
    const img = new Image();
    const isCrossOrigin = /^https?:\/\//i.test(imageSrc) && !imageSrc.startsWith(window.location.origin);
    if (isCrossOrigin) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      if (destroyed) return;
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(() => uploadTexture(img));
      } else {
        uploadTexture(img);
      }
    };
    img.onerror = () => {
      notifyReady();
    };
    img.src = imageSrc;
    if (img.complete && img.naturalWidth > 0) {
      uploadTexture(img);
    }
  }

  return {
    setMouseDrift(enabled) { mouseDrift = Boolean(enabled); },
    destroy() {
      destroyed = true;
      pauseLoop();
      visibilityObserver?.disconnect();
      resizeObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      el.removeEventListener("pointerenter", refreshRect);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", refreshRect);
      el.removeEventListener("pointerleave", onPointerLeave);
      gl.deleteTexture(imgTex);
      gl.deleteTexture(fboFlow.tex);
      gl.deleteFramebuffer(fboFlow.fbo);
      gl.deleteTexture(fboB1.tex);
      gl.deleteFramebuffer(fboB1.fbo);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(progFlow);
      gl.deleteProgram(progBlur);
      canvas.remove();
    },
  };
}

// Option B: Pure MP4 Video + Smooth Parallax Mouse Drift (also used as WebGL2 fallback)
export function initVideoParallaxFallback(el, videoSrc, mouseDrift = true, momentum = 0.06, maxShiftPx = 28, onReady) {
  const video = document.createElement("video");
  video.src = videoSrc;
  video.autoplay = true;
  video.loop = true;
  video.muted = true;
  video.playsInline = true;
  Object.assign(video.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transform: "scale(1.08)",
    willChange: "transform",
    pointerEvents: "none",
    zIndex: "0",
  });
  el.prepend(video);

  let fallbackNotified = false;
  const finishReady = () => {
    if (fallbackNotified) return;
    fallbackNotified = true;
    onReady?.();
  };
  video.addEventListener("loadeddata", finishReady, { once: true });
  video.addEventListener("error", finishReady, { once: true });
  const readyGuardId = window.setTimeout(finishReady, 450);

  let tx = 0, ty = 0, cx = 0, cy = 0, rafId = 0;
  const onMove = (e) => {
    if (!mouseDrift) { tx = 0; ty = 0; return; }
    const r = el.getBoundingClientRect();
    tx = (((e.clientX - r.left) / r.width) - 0.5) * -2 * maxShiftPx;
    ty = (((e.clientY - r.top) / r.height) - 0.5) * -2 * maxShiftPx;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  const tick = () => {
    cx += (tx - cx) * momentum;
    cy += (ty - cy) * momentum;
    video.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) scale(1.08)`;
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return {
    setMouseDrift(enabled) { mouseDrift = Boolean(enabled); },
    destroy() {
      window.clearTimeout(readyGuardId);
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      video.remove();
    },
  };
}
