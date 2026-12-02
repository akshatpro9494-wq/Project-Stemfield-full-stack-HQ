import { useEffect, useRef } from "react";
import { n as createManagedRenderer, t as attachVisibilityPause } from "./ThreeCapabilities-D-5p_cZ1.js";
import { jsx } from "react/jsx-runtime";
import * as THREE from "three";
// src/features/three/EcosystemNetworkScene.tsx
function EcosystemNetworkScene({ nodes, selectedSlug, onSelectSlug, onContextFailed }) {
	const containerRef = useRef(null);
	const selectedRef = useRef(selectedSlug);
	const onSelectRef = useRef(onSelectSlug);
	selectedRef.current = selectedSlug;
	onSelectRef.current = onSelectSlug;
	useEffect(() => {
		const container = containerRef.current;
		if (!container) return void 0;
		const ctx = createManagedRenderer(container, {
			fov: 40,
			onContextLost: onContextFailed
		});
		if (!ctx) {
			onContextFailed();
			return;
		}
		const { renderer, scene, camera, isSoftwareGl, dispose, afterDraw } = ctx;
		camera.position.set(0, 2.35, 6.4);
		camera.lookAt(0, 0, 0);
		const keyLight = new THREE.DirectionalLight(0xfff8ec, 2.1);
		keyLight.position.set(4, 6, 4);
		scene.add(keyLight);
		const rimLight = new THREE.DirectionalLight(3651722, 1.35);
		rimLight.position.set(-5, 2, -4);
		scene.add(rimLight);
		const fill = new THREE.HemisphereLight(0xe3ede7, 597786, .75);
		scene.add(fill);
		const constellation = new THREE.Group();
		scene.add(constellation);
		const outerRingMat = new THREE.MeshStandardMaterial({
			color: 0xc5a66b,
			roughness: .25,
			metalness: .85,
			transparent: true,
			opacity: .55
		});
		const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.35, .015, 8, isSoftwareGl ? 48 : 84), outerRingMat);
		outerRing.rotation.x = Math.PI / 2;
		constellation.add(outerRing);
		const innerRing = new THREE.Mesh(new THREE.TorusGeometry(.95, .012, 8, isSoftwareGl ? 36 : 64), outerRingMat);
		innerRing.rotation.x = Math.PI / 2;
		constellation.add(innerRing);
		const corpCore = new THREE.Mesh(new THREE.OctahedronGeometry(.46, 0), new THREE.MeshStandardMaterial({
			color: 0xc5a66b,
			roughness: .2,
			metalness: .88
		}));
		corpCore.userData = { slug: "corporate" };
		constellation.add(corpCore);
		const sphereGeo = new THREE.SphereGeometry(.28, isSoftwareGl ? 12 : 24, isSoftwareGl ? 12 : 24);
		const haloGeo = new THREE.TorusGeometry(.42, .018, 8, 36);
		const interactiveMeshes = [];
		const nodeEntries = [];
		const satelliteNodes = nodes.filter((n) => !n.isCorporate);
		satelliteNodes.forEach((node, index) => {
			const angle = index / satelliteNodes.length * Math.PI * 2 - Math.PI / 2;
			const radius = 2.35;
			const x = Math.cos(angle) * radius;
			const z = Math.sin(angle) * radius;
			const y = Math.sin(angle * 2) * .22;
			const mat = new THREE.MeshStandardMaterial({
				color: new THREE.Color(node.color),
				emissive: 881746,
				emissiveIntensity: .25,
				roughness: .28,
				metalness: .55
			});
			const mesh = new THREE.Mesh(sphereGeo, mat);
			mesh.position.set(x, y, z);
			mesh.userData = { slug: node.slug };
			constellation.add(mesh);
			interactiveMeshes.push(mesh);
			const halo = new THREE.Mesh(haloGeo, outerRingMat);
			halo.position.set(x, y, z);
			halo.rotation.x = Math.PI / 2;
			constellation.add(halo);
			const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(Math.cos(angle) * .95, 0, Math.sin(angle) * .95), new THREE.Vector3(x, y, z)]);
			const lineMat = new THREE.LineBasicMaterial({
				color: 3651722,
				transparent: true,
				opacity: .35
			});
			const spoke = new THREE.Line(lineGeo, lineMat);
			constellation.add(spoke);
			nodeEntries.push({
				slug: node.slug,
				mesh,
				halo,
				material: mat
			});
		});
		const raycaster = new THREE.Raycaster();
		const pointer = new THREE.Vector2();
		let hoveredSlug = null;
		const hitTest = (e) => {
			const rect = container.getBoundingClientRect();
			if (!rect.width || !rect.height) return null;
			pointer.x = (e.clientX - rect.left) / rect.width * 2 - 1;
			pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
			raycaster.setFromCamera(pointer, camera);
			return raycaster.intersectObjects(interactiveMeshes, false)[0]?.object?.userData?.slug ?? null;
		};
		const onPointerMove = (e) => {
			const hit = hitTest(e);
			hoveredSlug = hit;
			container.style.cursor = hit ? "pointer" : "default";
		};
		const onClick = (e) => {
			const rect = container.getBoundingClientRect();
			if (!rect.width || !rect.height) return;
			pointer.x = (e.clientX - rect.left) / rect.width * 2 - 1;
			pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
			raycaster.setFromCamera(pointer, camera);
			const slug = raycaster.intersectObjects(interactiveMeshes, false)[0]?.object?.userData?.slug;
			if (slug) onSelectRef.current(slug);
		};
		container.addEventListener("pointermove", onPointerMove, { passive: true });
		container.addEventListener("click", onClick);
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
			constellation.rotation.y += dt * .14;
			corpCore.rotation.y -= dt * .45;
			nodeEntries.forEach((entry) => {
				const isSelected = entry.slug === selectedRef.current;
				const isHovered = entry.slug === hoveredSlug;
				const targetScale = isSelected ? 1.32 : isHovered ? 1.18 : 1;
				entry.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), .15);
				entry.halo.scale.setScalar(isSelected ? 1.4 : 1);
				entry.material.emissiveIntensity = isSelected ? .9 : isHovered ? .55 : .25;
			});
			renderer.render(scene, camera);
			afterDraw();
		};
		rafId = window.requestAnimationFrame(animate);
		return () => {
			window.cancelAnimationFrame(rafId);
			resizeObserver.disconnect();
			stopVisibility();
			container.removeEventListener("pointermove", onPointerMove);
			container.removeEventListener("click", onClick);
			sphereGeo.dispose();
			haloGeo.dispose();
			outerRingMat.dispose();
			dispose();
		};
	}, [nodes, onContextFailed]);
	return /* @__PURE__ */ jsx("div", {
		ref: containerRef,
		className: "w-full h-full",
		role: "img",
		"aria-label": "Interactive 3D constellation mapping Stemfield Eduventures Corporate Anchor and its 5 associated educational initiatives"
	});
}
export { EcosystemNetworkScene as default };
