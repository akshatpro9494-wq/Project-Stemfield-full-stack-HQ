import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface ThreeSceneContext {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  isSoftwareGl: boolean;
  pmremGenerator: THREE.PMREMGenerator;
  envRenderTarget: THREE.WebGLRenderTarget;
  dispose: () => void;
  afterDraw: () => void;
}

export function canUseWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext | null): boolean {
  if (!gl) return true;
  try {
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugExt) {
      const rendererName = String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) || '');
      if (/swiftshader|llvmpipe|software|mesa offscreen|microsoft basic render/i.test(rendererName)) {
        return true;
      }
    }
    const vendor = String(gl.getParameter(gl.VENDOR) || '');
    const renderer = String(gl.getParameter(gl.RENDERER) || '');
    return /swiftshader|llvmpipe|software/i.test(`${vendor} ${renderer}`);
  } catch {
    return false;
  }
}

export function createManagedRenderer(
  container: HTMLElement,
  options?: { fov?: number; near?: number; far?: number; onContextLost?: () => void }
): ThreeSceneContext | null {
  if (!canUseWebGL()) return null;

  const probeCanvas = document.createElement('canvas');
  const probeGl =
    (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
    (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
  const isSoftwareGl = detectSoftwareWebGL(probeGl);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
      stencil: false,
      preserveDrawingBuffer: false,
    });
  } catch {
    return null;
  }

  const width = Math.max(1, container.clientWidth);
  const height = Math.max(1, container.clientHeight);
  const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);

  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !isSoftwareGl;
  if (!isSoftwareGl) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    options?.fov ?? 42,
    width / height,
    options?.near ?? 0.1,
    options?.far ?? 100
  );

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  roomEnv.dispose();
  scene.environment = envRenderTarget.texture;
  scene.environmentIntensity = 0.72;

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    options?.onContextLost?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

  const gl = renderer.getContext();
  const isWebGL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;

  const afterDraw = () => {
    if (!isSoftwareGl) return;
    if (isWebGL2) {
      const gl2 = gl as WebGL2RenderingContext;
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl2.flush();
      if (sync) gl2.deleteSync(sync);
    } else {
      gl.flush();
    }
  };

  const dispose = () => {
    renderer.domElement.removeEventListener('webglcontextlost', handleContextLost, false);
    disposeThreeScene(scene);
    envRenderTarget.dispose();
    pmremGenerator.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return {
    renderer,
    scene,
    camera,
    isSoftwareGl,
    pmremGenerator,
    envRenderTarget,
    dispose,
    afterDraw,
  };
}

export function disposeThreeScene(scene: THREE.Scene): void {
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
      obj.geometry?.dispose();
      const mat = obj.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => disposeMaterial(m));
      } else if (mat) {
        disposeMaterial(mat);
      }
    }
  });
}

function disposeMaterial(mat: THREE.Material): void {
  const rec = mat as unknown as Record<string, unknown>;
  for (const value of Object.values(rec)) {
    if (value instanceof THREE.Texture) {
      value.dispose();
    }
  }
  mat.dispose();
}

export function attachVisibilityPause(
  element: HTMLElement,
  onActiveChange: (isActive: boolean) => void
): () => void {
  let inView = true;
  let docVisible = typeof document === 'undefined' ? true : !document.hidden;

  const emit = () => onActiveChange(inView && docVisible);

  const observer =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            const first = entries[0];
            if (first) {
              inView = first.isIntersecting;
              emit();
            }
          },
          { threshold: 0.05 }
        )
      : null;

  observer?.observe(element);

  const onVisibility = () => {
    docVisible = !document.hidden;
    emit();
  };
  document.addEventListener('visibilitychange', onVisibility);

  return () => {
    observer?.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
