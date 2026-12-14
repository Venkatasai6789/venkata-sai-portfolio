# Hero Section — Cinematic Red-Orange Glow Wavy Background

This folder contains the complete, unaltered assets, implementation code, live preview, and video-generation source files created for the **Cinematic Red-Orange Glow Gradient** wavy hero background (modeled on the exact WebGL2 shader pipeline from `https://lukebaffait.fr/`).

---

## Folder Contents

```text
hero section/
├── assets/
│   ├── Cinematic_Red-Orange_Glow_Wavy.mp4        # Exported 1920x1080, 60 fps, 12s seamless loop MP4 (8.34 MB)
│   └── Cinematic_Red-Orange_Glow_Gradient.png    # Original source gradient image (1024x576, 16:9)
├── wavy-hero.js                                  # Drop-in ES module (WebGL2 wavy shader + Mouse Drift + MP4 fallback)
├── setup-wavy-hero.sh                            # Bash script to copy assets & wavy-hero.js into any website project
├── index.html                                    # Ready-to-run demo hero section with mouse drift enabled
├── preview/
│   └── wavy_gradient_preview.html                # Self-contained interactive preview artifact
├── generator/
│   ├── render_wavy.cpp                           # Exact C++/OpenMP port of the WebGL2 flowField + blur shader
│   └── encode_video.py                           # PyAV/libx264 Full HD 60fps MP4 encoder script
└── INSTRUCTIONS.md                               # This guide
```

---

## Video Specifications

- **File:** `assets/Cinematic_Red-Orange_Glow_Wavy.mp4` (`8.34 MB`)
- **Resolution:** `1920×1080` (Full HD 16:9)
- **Frame Rate & Length:** `60 fps` · `12.0s` (`720` frames) · **100% seamless loop** (`0.457 / 255` diff between frame `0` and frame `719`)
- **Codec & Color:** `H.264 High`, `yuv420p`, `CRF 14`, `5.83 Mbps`, `aq-mode=3` anti-banding, `BT.709` color tagging, `+faststart`
- **Shader Fidelity:** Rendered with the exact `lukebaffait.fr` hero pipeline (`flowField` 8-iteration 3D Perlin UV advection + 4-pass 36-tap vertical directional Gaussian blur + `pcg2d`/`randFibo` Fibonacci debanding), verified at `0.134 / 255` mean pixel difference against Chrome WebGL2, applied strictly to `Cinematic_Red-Orange_Glow_Gradient.png`.

---

## Quick Start (Install into Your Website via Bash)

Run the bundled bash script from your website project root:

```bash
# For Next.js / Vite (installs into public/assets and public/js):
bash "/home/antigravity/Downloads/hero section/setup-wavy-hero.sh" public/assets public/js

# For a plain static HTML site (installs into ./assets and ./js):
bash "/home/antigravity/Downloads/hero section/setup-wavy-hero.sh" ./assets ./js
```

> **Note:** To preview `index.html` locally from this folder, serve it over HTTP (ES modules and WebGL textures require a local server rather than `file://`):
> ```bash
> cd "hero section"
> python3 -m http.server 8080
> # Open http://localhost:8080
> ```

---

## How Mouse Drift Works & How to Apply It

Because a pre-rendered `.mp4` has fixed frames, there are **two ways** to apply mouse drift depending on whether you want true real-time wave distortion (WebGL2) or pure video playback with parallax movement. Both are included in `wavy-hero.js`.

### Option A — True Shader Mouse Drift (Exact `lukebaffait.fr` Effect — Recommended)

`initWavyHero()` renders the exact WebGL2 `flowField` + vertical `blur` shader on a `<canvas>` over `Cinematic_Red-Orange_Glow_Gradient.png`. On `pointermove`, cursor coordinates are smoothly interpolated with inertia (`mouseMomentum`) and added to the shader's `uInvPos` uniform, organically shifting and curling the liquid waves in response to the cursor. If WebGL2 is unavailable on a visitor's device, it **automatically falls back** to `Cinematic_Red-Orange_Glow_Wavy.mp4` with smooth parallax drift.

#### Vanilla HTML / JS

```html
<section id="hero" style="position: relative; height: 100vh; overflow: hidden;">
  <div style="position: relative; z-index: 1;">
    <!-- Your hero headline, buttons, navigation, etc. -->
  </div>
</section>

<script type="module">
  import { initWavyHero } from "/js/wavy-hero.js";

  const hero = initWavyHero({
    container: "#hero",
    imageSrc: "/assets/Cinematic_Red-Orange_Glow_Gradient.png",
    videoFallbackSrc: "/assets/Cinematic_Red-Orange_Glow_Wavy.mp4",
    mouseDrift: true,     // Activates mouse drift immediately on load
    mouseStrength: 0.85,  // Wave drift intensity (0.3 = subtle, 0.85 = default, 1.2 = strong)
    mouseMomentum: 0.06,  // Smoothing/inertia per frame (0.04 = slower/silkier, 0.12 = snappier)
    loopDuration: 12.0,   // Ambient wave loop period in seconds
    radius: 0.22,         // Ambient wave travel radius in 3D Perlin noise space
  });

  // Toggle mouse drift at runtime if desired:
  // hero.setMouseDrift(false);
  // hero.setMouseDrift(true);

  // Clean up listeners and canvas when unmounting:
  // hero.destroy();
</script>
```

#### React / Next.js (Client Component)

```jsx
"use client";
import { useEffect, useRef } from "react";
import { initWavyHero } from "../public/js/wavy-hero";

export default function HeroSection({ children }) {
  const heroRef = useRef(null);

  useEffect(() => {
    if (!heroRef.current) return;
    const hero = initWavyHero({
      container: heroRef.current,
      imageSrc: "/assets/Cinematic_Red-Orange_Glow_Gradient.png",
      videoFallbackSrc: "/assets/Cinematic_Red-Orange_Glow_Wavy.mp4",
      mouseDrift: true,
      mouseStrength: 0.85,
      mouseMomentum: 0.06,
    });
    return () => hero.destroy();
  }, []);

  return (
    <section
      ref={heroRef}
      style={{ position: "relative", minHeight: "100vh", overflow: "hidden" }}
    >
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </section>
  );
}
```

---

### Option B — Pure MP4 Video + Smooth Parallax Mouse Drift (Zero-WebGL)

If you want to use **only** the exported `Cinematic_Red-Orange_Glow_Wavy.mp4` `<video>` element (no WebGL canvas) while still having smooth cursor-reactive drift, call `initVideoParallaxFallback()`. It scales the looping video slightly (`scale(1.08)`) inside your `overflow: hidden` hero container and smoothly translates it on `pointermove`:

```html
<section id="hero" style="position: relative; height: 100vh; overflow: hidden;">
  <div style="position: relative; z-index: 1;">
    <!-- Your hero content -->
  </div>
</section>

<script type="module">
  import { initVideoParallaxFallback } from "/js/wavy-hero.js";

  const hero = initVideoParallaxFallback(
    document.querySelector("#hero"),
    "/assets/Cinematic_Red-Orange_Glow_Wavy.mp4",
    true,  // mouseDrift enabled
    0.06,  // smoothing momentum
    28     // maximum parallax shift in pixels
  );

  // Runtime toggle:
  // hero.setMouseDrift(false);
</script>
```

---

### Option C — Plain HTML `<video>` Tag (No JavaScript / No Mouse Drift)

If you just need the ambient looping wavy video background with zero JavaScript:

```html
<section style="position: relative; height: 100vh; overflow: hidden;">
  <video
    src="/assets/Cinematic_Red-Orange_Glow_Wavy.mp4"
    autoplay
    loop
    muted
    playsinline
    style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; z-index: 0;"
  ></video>
  <div style="position: relative; z-index: 1;">
    <!-- Your hero content -->
  </div>
</section>
```

---

## Tuning Mouse Drift Parameters

| Parameter | Default | Effect |
| :--- | :--- | :--- |
| `mouseDrift` | `true` | Turns interactive cursor wave drift on or off (`hero.setMouseDrift(bool)` toggles at runtime). |
| `mouseStrength` | `0.85` | Controls how far the cursor shifts the Perlin flow-field origin (`0.3` subtle, `0.85` balanced, `1.2+` dramatic). |
| `mouseMomentum` | `0.06` | Exponential lerp factor per frame. Lower values (`0.03–0.05`) feel heavier and silkier; higher values (`0.10–0.15`) feel tighter and more responsive. |
| `maxShiftPx` *(Option B)* | `28` | Max horizontal/vertical parallax offset in pixels when using the MP4 video fallback (`scale(1.08)` hides edges cleanly up to ~35–40 px). |

---

## Regenerating the MP4 Video (Optional)

The exact C++/OpenMP renderer (`generator/render_wavy.cpp`) and Python PyAV/libx264 encoder (`generator/encode_video.py`) used to produce `assets/Cinematic_Red-Orange_Glow_Wavy.mp4` are preserved unaltered inside `generator/`. To recompile the renderer:

```bash
g++ -O3 -march=native -ffast-math -fopenmp generator/render_wavy.cpp -o render_wavy_fast -lm
```
