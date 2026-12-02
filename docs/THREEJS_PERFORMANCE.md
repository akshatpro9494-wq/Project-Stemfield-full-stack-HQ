# Three.js & Interactive WebGL Performance Architecture (v2.1)

## 1. SSR Isolation & Zero Initial Bundle Overhead

All Three.js modules (`HeroSculptureScene.tsx`, `EcosystemNetworkScene.tsx`, `StemLabCanvas3D.tsx`) are dynamically imported inside `useEffect` only on the client when:
- `prefers-reduced-motion` is false, AND
- the manual `sf_disable_3d_scenes` header toggle is enabled (`3D On`).

Server-side rendering (`src/entry-server.tsx`) and static fallbacks never evaluate `three` or WebGL globals.

## 2. Adaptive GPU & Software WebGL Handling (`ThreeCapabilities.ts`)

- **WebGL Probe**: Checks `webgl2`/`webgl` and reads `WEBGL_debug_renderer_info` to detect software renderers (`SwiftShader`, `llvmpipe`, `Mesa OffScreen`).
- **Software GL Tiering**: Disables hardware MSAA (`antialias: false`), clamps DPR to `1`, skips shadow maps, simplifies mesh tessellation (`selectQualityTier`), throttles render cadence (`~85ms`), and inserts `gl.fenceSync` + `gl.flush()` so headless/low-GPU devices stay fluid.
- **Hardware GPU Tiering**: Enables MSAA, soft PCF shadow maps, capped DPR up to `2`, and smooth `RoomEnvironment` PMREM reflections.

## 3. Lifecycle, Pause & Cleanup

- `IntersectionObserver` + `document.visibilitychange` automatically pause `requestAnimationFrame` whenever a 3D canvas scrolls off-screen or its tab loses visibility.
- `webglcontextlost` hooks degrade gracefully to crisp accessible SVG fallbacks.
- Every unmount traverses the Three.js scene (`disposeThreeScene`) and disposes geometries, materials, textures, PMREM targets, and the `WebGLRenderer`.
- No CSS `backdrop-blur` overlays are placed above active WebGL canvases.
