import { useEffect, useRef } from "react";
import { n as createManagedRenderer, t as attachVisibilityPause } from "./ThreeCapabilities-D-5p_cZ1.js";
import { jsx } from "react/jsx-runtime";
import * as THREE from "three";
// src/features/three/HeroSculptureScene.tsx
function HeroSculptureScene({ onContextFailed }) {
	const containerRef = useRef(null);
	useEffect(() => {
		const container = containerRef.current;
		if (!container) return void 0;
		const ctx = createManagedRenderer(container, {
			fov: 38,
			onContextLost: onContextFailed
		});
		if (!ctx) {
			onContextFailed();
			return;
		}
		const { renderer, scene, camera, isSoftwareGl, dispose, afterDraw } = ctx;
		camera.position.set(0, .35, 6.2);
		camera.lookAt(0, 0, 0);
		const keyLight = new THREE.DirectionalLight(0xfff6e5, 2.2);
		keyLight.position.set(4.5, 5.2, 5);
		scene.add(keyLight);
		const rimLight = new THREE.DirectionalLight(3651722, 1.55);
		rimLight.position.set(-5, -2.5, -3.5);
		scene.add(rimLight);
		const fillLight = new THREE.HemisphereLight(0xe3ede7, 597786, .7);
		scene.add(fillLight);
		const rootGroup = new THREE.Group();
		scene.add(rootGroup);
		const coreGeo = new THREE.IcosahedronGeometry(.95, 1);
		const coreMat = new THREE.MeshStandardMaterial({
			color: 881746,
			roughness: .24,
			metalness: .38,
			flatShading: true
		});
		const coreMesh = new THREE.Mesh(coreGeo, coreMat);
		rootGroup.add(coreMesh);
		const cageGeo = new THREE.IcosahedronGeometry(1.16, 1);
		const cageWire = new THREE.WireframeGeometry(cageGeo);
		const cageMat = new THREE.LineBasicMaterial({
			color: 3651722,
			transparent: true,
			opacity: .45
		});
		const cageLines = new THREE.LineSegments(cageWire, cageMat);
		cageGeo.dispose();
		rootGroup.add(cageLines);
		const goldMat = new THREE.MeshStandardMaterial({
			color: 0xc5a66b,
			roughness: .22,
			metalness: .88
		});
		const ringSpecs = [
			{
				radius: 1.52,
				tube: .022,
				rx: .42,
				ry: .2,
				rz: .15
			},
			{
				radius: 1.88,
				tube: .018,
				rx: -.58,
				ry: .35,
				rz: -.25
			},
			{
				radius: 2.22,
				tube: .014,
				rx: .18,
				ry: -.42,
				rz: .65
			}
		];
		const ringGroups = [];
		const nodeGeo = new THREE.SphereGeometry(.08, isSoftwareGl ? 10 : 18, isSoftwareGl ? 10 : 18);
		const jadeMat = new THREE.MeshStandardMaterial({
			color: 3651722,
			emissive: 881746,
			emissiveIntensity: .55,
			roughness: .2,
			metalness: .5
		});
		const goldNodeMat = new THREE.MeshStandardMaterial({
			color: 0xd5b97b,
			emissive: 7033634,
			emissiveIntensity: .35,
			roughness: .2,
			metalness: .85
		});
		ringSpecs.forEach((spec, idx) => {
			const grp = new THREE.Group();
			grp.rotation.set(spec.rx, spec.ry, spec.rz);
			const torus = new THREE.Mesh(new THREE.TorusGeometry(spec.radius, spec.tube, isSoftwareGl ? 8 : 14, isSoftwareGl ? 48 : 88), goldMat);
			grp.add(torus);
			const nodeA = new THREE.Mesh(nodeGeo, idx % 2 === 0 ? jadeMat : goldNodeMat);
			nodeA.position.set(spec.radius, 0, 0);
			grp.add(nodeA);
			const nodeB = new THREE.Mesh(nodeGeo, idx % 2 === 0 ? goldNodeMat : jadeMat);
			nodeB.position.set(-spec.radius * .707, spec.radius * .707, 0);
			grp.add(nodeB);
			rootGroup.add(grp);
			ringGroups.push(grp);
		});
		let targetTiltX = 0;
		let targetTiltY = 0;
		const onPointerMove = (e) => {
			const rect = container.getBoundingClientRect();
			if (!rect.width || !rect.height) return;
			const nx = (e.clientX - rect.left) / rect.width * 2 - 1;
			const ny = (e.clientY - rect.top) / rect.height * 2 - 1;
			targetTiltY = nx * .28;
			targetTiltX = -ny * .18;
		};
		const onPointerLeave = () => {
			targetTiltX = 0;
			targetTiltY = 0;
		};
		container.addEventListener("pointermove", onPointerMove, { passive: true });
		container.addEventListener("pointerleave", onPointerLeave, { passive: true });
		let isVisible = true;
		const stopVisibility = attachVisibilityPause(container, (active) => {
			isVisible = active;
		});
		const resizeObserver = new ResizeObserver(() => {
			const w = Math.max(1, container.clientWidth);
			const h = Math.max(1, container.clientHeight);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			renderer.setSize(w, h);
		});
		resizeObserver.observe(container);
		let rafId = 0;
		let lastDrawTime = 0;
		let prevTimeMs = performance.now();
		const animate = (now) => {
			rafId = window.requestAnimationFrame(animate);
			if (!isVisible) {
				prevTimeMs = now;
				return;
			}
			if (isSoftwareGl && now - lastDrawTime < 85) return;
			lastDrawTime = now;
			const dt = Math.min(.05, Math.max(0, (now - prevTimeMs) / 1e3));
			prevTimeMs = now;
			coreMesh.rotation.y += dt * .26;
			coreMesh.rotation.x += dt * .11;
			cageLines.rotation.y -= dt * .16;
			if (ringGroups[0]) ringGroups[0].rotation.z += dt * .22;
			if (ringGroups[1]) ringGroups[1].rotation.y -= dt * .17;
			if (ringGroups[2]) ringGroups[2].rotation.x += dt * .13;
			rootGroup.rotation.x += (targetTiltX - rootGroup.rotation.x) * .08;
			rootGroup.rotation.y += (targetTiltY - rootGroup.rotation.y) * .08;
			renderer.render(scene, camera);
			afterDraw();
		};
		rafId = window.requestAnimationFrame(animate);
		return () => {
			window.cancelAnimationFrame(rafId);
			resizeObserver.disconnect();
			stopVisibility();
			container.removeEventListener("pointermove", onPointerMove);
			container.removeEventListener("pointerleave", onPointerLeave);
			nodeGeo.dispose();
			goldMat.dispose();
			jadeMat.dispose();
			goldNodeMat.dispose();
			dispose();
		};
	}, [onContextFailed]);
	return /* @__PURE__ */ jsx("div", {
		ref: containerRef,
		className: "w-full h-full",
		"aria-label": "Interactive 3D Living Emerald orbital sculpture representing Stemfield's interconnected learning domains",
		role: "img"
	});
}
export { HeroSculptureScene as default };
