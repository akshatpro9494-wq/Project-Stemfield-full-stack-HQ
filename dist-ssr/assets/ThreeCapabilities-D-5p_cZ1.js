import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
// src/features/three/ThreeCapabilities.ts
function canUseWebGL() {
	if (typeof window === "undefined" || typeof document === "undefined") return false;
	try {
		const canvas = document.createElement("canvas");
		return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl")));
	} catch {
		return false;
	}
}
function detectSoftwareWebGL(gl) {
	if (!gl) return true;
	try {
		const debugExt = gl.getExtension("WEBGL_debug_renderer_info");
		if (debugExt) {
			const rendererName = String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) || "");
			if (/swiftshader|llvmpipe|software|mesa offscreen|microsoft basic render/i.test(rendererName)) return true;
		}
		const vendor = String(gl.getParameter(gl.VENDOR) || "");
		const renderer = String(gl.getParameter(gl.RENDERER) || "");
		return /swiftshader|llvmpipe|software/i.test(`${vendor} ${renderer}`);
	} catch {
		return false;
	}
}
function createManagedRenderer(container, options) {
	if (!canUseWebGL()) return null;
	const probeCanvas = document.createElement("canvas");
	const isSoftwareGl = detectSoftwareWebGL(probeCanvas.getContext("webgl2") || probeCanvas.getContext("webgl"));
	let renderer;
	try {
		renderer = new THREE.WebGLRenderer({
			antialias: !isSoftwareGl,
			alpha: true,
			powerPreference: "high-performance",
			stencil: false,
			preserveDrawingBuffer: false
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
	if (!isSoftwareGl) renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.domElement.style.display = "block";
	renderer.domElement.style.width = "100%";
	renderer.domElement.style.height = "100%";
	container.innerHTML = "";
	container.appendChild(renderer.domElement);
	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(options?.fov ?? 42, width / height, options?.near ?? .1, options?.far ?? 100);
	const pmremGenerator = new THREE.PMREMGenerator(renderer);
	pmremGenerator.compileEquirectangularShader();
	const roomEnv = new RoomEnvironment();
	const envRenderTarget = pmremGenerator.fromScene(roomEnv, .04);
	roomEnv.dispose();
	scene.environment = envRenderTarget.texture;
	scene.environmentIntensity = .72;
	const handleContextLost = (e) => {
		e.preventDefault();
		options?.onContextLost?.();
	};
	renderer.domElement.addEventListener("webglcontextlost", handleContextLost, false);
	const gl = renderer.getContext();
	const isWebGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
	const afterDraw = () => {
		if (!isSoftwareGl) return;
		if (isWebGL2) {
			const gl2 = gl;
			const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
			gl2.flush();
			if (sync) gl2.deleteSync(sync);
		} else gl.flush();
	};
	const dispose = () => {
		renderer.domElement.removeEventListener("webglcontextlost", handleContextLost, false);
		disposeThreeScene(scene);
		envRenderTarget.dispose();
		pmremGenerator.dispose();
		renderer.dispose();
		if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
	};
	return {
		renderer,
		scene,
		camera,
		isSoftwareGl,
		pmremGenerator,
		envRenderTarget,
		dispose,
		afterDraw
	};
}
function disposeThreeScene(scene) {
	scene.traverse((obj) => {
		if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
			obj.geometry?.dispose();
			const mat = obj.material;
			if (Array.isArray(mat)) mat.forEach((m) => disposeMaterial(m));
			else if (mat) disposeMaterial(mat);
		}
	});
}
function disposeMaterial(mat) {
	const rec = mat;
	for (const value of Object.values(rec)) if (value instanceof THREE.Texture) value.dispose();
	mat.dispose();
}
function attachVisibilityPause(element, onActiveChange) {
	let inView = true;
	let docVisible = typeof document === "undefined" ? true : !document.hidden;
	const emit = () => onActiveChange(inView && docVisible);
	const observer = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((entries) => {
		const first = entries[0];
		if (first) {
			inView = first.isIntersecting;
			emit();
		}
	}, { threshold: .05 }) : null;
	observer?.observe(element);
	const onVisibility = () => {
		docVisible = !document.hidden;
		emit();
	};
	document.addEventListener("visibilitychange", onVisibility);
	return () => {
		observer?.disconnect();
		document.removeEventListener("visibilitychange", onVisibility);
	};
}
export { createManagedRenderer as n, disposeThreeScene as r, attachVisibilityPause as t };
