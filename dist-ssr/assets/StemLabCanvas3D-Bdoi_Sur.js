import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { n as createManagedRenderer, r as disposeThreeScene, t as attachVisibilityPause } from "./ThreeCapabilities-D-5p_cZ1.js";
import { t as computeLissajous3DPoints } from "../entry-server.js";
import { jsx, jsxs } from "react/jsx-runtime";
import * as THREE from "three";
// src/features/innovation/StemLabCanvas3D.tsx
function StemLabCanvas3D(props) {
	const { moduleKey, onContextFailed } = props;
	const containerRef = useRef(null);
	const stateRef = useRef(props);
	stateRef.current = props;
	const [cameraResetNonce, setCameraResetNonce] = useState(0);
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
		const keyLight = new THREE.DirectionalLight(0xfff7e8, 2.2);
		keyLight.position.set(4.5, 6, 4.5);
		scene.add(keyLight);
		const rimLight = new THREE.DirectionalLight(3651722, 1.45);
		rimLight.position.set(-4.5, 2, -4);
		scene.add(rimLight);
		const fill = new THREE.HemisphereLight(0xe3ede7, 597786, .8);
		scene.add(fill);
		const grid = new THREE.GridHelper(6.5, 14, 3651722, 1456432);
		grid.position.y = -1.35;
		scene.add(grid);
		const modelGroup = new THREE.Group();
		scene.add(modelGroup);
		let yaw = .45;
		let pitch = .28;
		let dragging = false;
		let lastX = 0;
		let lastY = 0;
		const resetCamera = () => {
			yaw = .45;
			pitch = .28;
		};
		const onPointerDown = (e) => {
			dragging = true;
			lastX = e.clientX;
			lastY = e.clientY;
		};
		const onPointerMove = (e) => {
			if (!dragging) return;
			const dx = e.clientX - lastX;
			const dy = e.clientY - lastY;
			lastX = e.clientX;
			lastY = e.clientY;
			yaw += dx * .008;
			pitch = Math.max(-.3, Math.min(1.05, pitch + dy * .006));
		};
		const onPointerUp = () => {
			dragging = false;
		};
		container.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("pointermove", onPointerMove);
		window.addEventListener("pointerup", onPointerUp);
		let updateFrame = () => {};
		const emeraldMat = new THREE.MeshStandardMaterial({
			color: 881746,
			roughness: .28,
			metalness: .48
		});
		const goldMat = new THREE.MeshStandardMaterial({
			color: 0xc5a66b,
			roughness: .22,
			metalness: .85
		});
		const darkMetalMat = new THREE.MeshStandardMaterial({
			color: 1456432,
			roughness: .35,
			metalness: .65
		});
		const porcelainMat = new THREE.MeshStandardMaterial({
			color: 0xfaf9f5,
			roughness: .45,
			metalness: .15
		});
		if (moduleKey === "robotics-sensing-control") {
			const base = new THREE.Mesh(new THREE.CylinderGeometry(.62, .74, .24, 24), darkMetalMat);
			base.position.y = -1.23;
			modelGroup.add(base);
			const turntable = new THREE.Group();
			turntable.position.y = -1.08;
			modelGroup.add(turntable);
			const turret = new THREE.Mesh(new THREE.CylinderGeometry(.38, .44, .28, 20), emeraldMat);
			turntable.add(turret);
			const shoulderPivot = new THREE.Group();
			shoulderPivot.position.y = .2;
			turntable.add(shoulderPivot);
			const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(.18, 16, 16), goldMat);
			shoulderPivot.add(shoulderJoint);
			const upperArm = new THREE.Mesh(new THREE.BoxGeometry(.22, 1.15, .22), emeraldMat);
			upperArm.position.y = .58;
			shoulderPivot.add(upperArm);
			const elbowPivot = new THREE.Group();
			elbowPivot.position.y = 1.15;
			shoulderPivot.add(elbowPivot);
			const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(.15, 16, 16), goldMat);
			elbowPivot.add(elbowJoint);
			const forearm = new THREE.Mesh(new THREE.BoxGeometry(.16, .95, .16), porcelainMat);
			forearm.position.y = .48;
			elbowPivot.add(forearm);
			const clawBase = new THREE.Mesh(new THREE.BoxGeometry(.28, .12, .18), goldMat);
			clawBase.position.y = .98;
			elbowPivot.add(clawBase);
			const obstacleMat = new THREE.MeshStandardMaterial({
				color: 3651722,
				roughness: .3,
				metalness: .4
			});
			const obstacle = new THREE.Mesh(new THREE.BoxGeometry(.32, .72, .32), obstacleMat);
			obstacle.position.set(1.3, -.99, 0);
			modelGroup.add(obstacle);
			const targetLineGeo = new THREE.RingGeometry(.22, .27, 24);
			const targetRing = new THREE.Mesh(targetLineGeo, new THREE.MeshBasicMaterial({
				color: 0xc5a66b,
				side: THREE.DoubleSide
			}));
			targetRing.rotation.x = -Math.PI / 2;
			targetRing.position.set(1, -1.33, 0);
			modelGroup.add(targetRing);
			updateFrame = () => {
				const rob = stateRef.current.robotics;
				if (!rob) return;
				turntable.rotation.y += (rob.baseYawRad - turntable.rotation.y) * .15;
				shoulderPivot.rotation.z += (rob.shoulderPitchRad - shoulderPivot.rotation.z) * .15;
				elbowPivot.rotation.z += (rob.elbowPitchRad - elbowPivot.rotation.z) * .15;
				obstacle.position.x = .7 + rob.measuredDist / 110 * 1.6;
				targetRing.position.x = .7 + rob.targetClearance / 110 * 1.6;
			};
		} else if (moduleKey === "aerospace-lift-principles") {
			const foilShape = new THREE.Shape();
			foilShape.moveTo(-1.1, 0);
			foilShape.bezierCurveTo(-.7, .34, .2, .3, 1.15, -.02);
			foilShape.bezierCurveTo(.2, -.14, -.65, -.12, -1.1, 0);
			const wingGeo = new THREE.ExtrudeGeometry(foilShape, {
				depth: 1.6,
				bevelEnabled: true,
				bevelSegments: 2,
				steps: 1,
				bevelSize: .02,
				bevelThickness: .02
			});
			wingGeo.center();
			const wingPivot = new THREE.Group();
			const wingMesh = new THREE.Mesh(wingGeo, emeraldMat);
			wingMesh.rotation.y = Math.PI / 2;
			wingPivot.add(wingMesh);
			modelGroup.add(wingPivot);
			const liftShaft = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1, 12), goldMat);
			liftShaft.position.y = .65;
			modelGroup.add(liftShaft);
			const streamMat = new THREE.MeshStandardMaterial({
				color: 3651722,
				emissive: 881746,
				emissiveIntensity: .45,
				roughness: .25
			});
			const beads = [];
			const beadGeo = new THREE.SphereGeometry(.045, 10, 10);
			for (let i = 0; i < 18; i++) {
				const b = new THREE.Mesh(beadGeo, streamMat);
				b.position.set((i % 6 - 2.5) * .65, (Math.floor(i / 6) - 1) * .48, (i % 3 - 1) * .45);
				modelGroup.add(b);
				beads.push(b);
			}
			updateFrame = (_t, dt) => {
				const aero = stateRef.current.aerospace;
				if (!aero) return;
				const targetPitch = aero.aoa * Math.PI / 180;
				wingPivot.rotation.x += (-targetPitch - wingPivot.rotation.x) * .15;
				const scaleLift = Math.max(.25, Math.min(1.8, aero.liftN / 350));
				liftShaft.scale.y = scaleLift;
				liftShaft.position.y = .15 + scaleLift * .5;
				streamMat.color.setHex(aero.stalled ? 0xf6a64c : 3651722);
				const speedNorm = aero.airspeed / 24;
				beads.forEach((bead, idx) => {
					bead.position.z += dt * speedNorm * 1.4;
					if (aero.stalled) bead.position.y += Math.sin(_t * 7 + idx) * .012;
					if (bead.position.z > 1.9) {
						bead.position.z = -1.9;
						bead.position.y = (Math.floor(idx / 6) - 1) * .46;
					}
				});
			};
		} else if (moduleKey === "electronic-circuit-logic") {
			const board = new THREE.Mesh(new THREE.BoxGeometry(3.1, .14, 1.9), darkMetalMat);
			board.position.y = -.75;
			modelGroup.add(board);
			const battery = new THREE.Mesh(new THREE.BoxGeometry(.56, .44, .48), emeraldMat);
			battery.position.set(-1.05, -.46, .35);
			modelGroup.add(battery);
			const r1Body = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .65, 16), porcelainMat);
			r1Body.rotation.z = Math.PI / 2;
			r1Body.position.set(0, -.56, -.42);
			modelGroup.add(r1Body);
			const r2Body = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .65, 16), goldMat);
			r2Body.rotation.z = Math.PI / 2;
			r2Body.position.set(0, -.56, .08);
			modelGroup.add(r2Body);
			const traceMat = new THREE.MeshStandardMaterial({
				color: 0xc5a66b,
				metalness: .85,
				roughness: .25
			});
			const traceLoop = new THREE.Mesh(new THREE.TorusGeometry(.75, .025, 8, 40), traceMat);
			traceLoop.rotation.x = Math.PI / 2;
			traceLoop.position.set(0, -.66, 0);
			modelGroup.add(traceLoop);
			const ledMat = new THREE.MeshStandardMaterial({
				color: 3651722,
				emissive: 3651722,
				emissiveIntensity: .9,
				roughness: .18,
				metalness: .1
			});
			const ledDome = new THREE.Mesh(new THREE.SphereGeometry(.26, 20, 20), ledMat);
			ledDome.position.set(1.05, -.42, .35);
			modelGroup.add(ledDome);
			const ledStem = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .26, 18), darkMetalMat);
			ledStem.position.set(1.05, -.62, .35);
			modelGroup.add(ledStem);
			updateFrame = (time) => {
				const cir = stateRef.current.circuit;
				if (!cir) return;
				r2Body.visible = cir.parallelBranch;
				ledMat.color.setHex(cir.highCurrent ? 0xf6a64c : 3651722);
				ledMat.emissive.setHex(cir.highCurrent ? 0xe07a24 : 3651722);
				ledMat.emissiveIntensity = cir.ledLuminance * (cir.highCurrent ? 1.5 + Math.sin(time * 12) * .4 : 1.15);
			};
		} else if (moduleKey === "ai-perception-pipeline") {
			const planeGeo = new THREE.BoxGeometry(.08, 1.35, 1.35);
			const planeMats = [];
			const planeMeshes = [];
			for (let i = 0; i < 4; i++) {
				const mat = new THREE.MeshStandardMaterial({
					color: 881746,
					emissive: 881746,
					emissiveIntensity: .25,
					roughness: .25,
					metalness: .45,
					transparent: true,
					opacity: .82
				});
				const mesh = new THREE.Mesh(planeGeo, mat);
				mesh.position.set((i - 1.5) * .92, 0, 0);
				modelGroup.add(mesh);
				planeMats.push(mat);
				planeMeshes.push(mesh);
			}
			const rayGeo = new THREE.CylinderGeometry(.015, .015, 2.8, 8);
			const rayMat = new THREE.MeshStandardMaterial({
				color: 0xc5a66b,
				metalness: .8,
				roughness: .2
			});
			[-.35, .35].forEach((offsetY) => {
				const ray = new THREE.Mesh(rayGeo, rayMat);
				ray.rotation.z = Math.PI / 2;
				ray.position.set(0, offsetY, offsetY * .4);
				modelGroup.add(ray);
			});
			updateFrame = (time) => {
				const ai = stateRef.current.ai;
				if (!ai) return;
				planeMeshes.forEach((mesh, idx) => {
					const isCurrent = idx === ai.stageIndex;
					const targetScale = isCurrent ? 1.16 : .94;
					mesh.scale.lerp(new THREE.Vector3(1, targetScale, targetScale), .14);
					const mat = planeMats[idx];
					if (idx === 3) mat.color.setHex(ai.accepted ? 0xc5a66b : 3651722);
					else mat.color.setHex(isCurrent ? 3651722 : 881746);
					mat.emissiveIntensity = isCurrent ? .8 + Math.sin(time * 4) * .15 : .22;
				});
			};
		} else {
			let lastKey = "";
			let tubeMesh = null;
			const curveMat = new THREE.MeshStandardMaterial({
				color: 0xc5a66b,
				emissive: 6047515,
				emissiveIntensity: .35,
				roughness: .22,
				metalness: .86
			});
			const tracer = new THREE.Mesh(new THREE.SphereGeometry(.085, 14, 14), new THREE.MeshStandardMaterial({
				color: 3651722,
				emissive: 3651722,
				emissiveIntensity: .9
			}));
			modelGroup.add(tracer);
			const eqRing = new THREE.Mesh(new THREE.TorusGeometry(1.55, .012, 8, 64), new THREE.MeshBasicMaterial({
				color: 3651722,
				transparent: true,
				opacity: .35
			}));
			eqRing.rotation.x = Math.PI / 2;
			modelGroup.add(eqRing);
			let cachedPoints = [];
			updateFrame = (time) => {
				const orb = stateRef.current.orbital;
				if (!orb) return;
				const key = `${orb.freqA}-${orb.freqB}-${orb.phaseDeg}`;
				if (key !== lastKey) {
					lastKey = key;
					if (tubeMesh) {
						tubeMesh.geometry.dispose();
						modelGroup.remove(tubeMesh);
					}
					cachedPoints = computeLissajous3DPoints({
						freqA: orb.freqA,
						freqB: orb.freqB,
						phaseDeg: orb.phaseDeg,
						steps: isSoftwareGl ? 96 : 160
					}).map(([x, y, z]) => new THREE.Vector3(x, y, z));
					const curve = new THREE.CatmullRomCurve3(cachedPoints, true);
					const tubeGeo = new THREE.TubeGeometry(curve, isSoftwareGl ? 72 : 136, .032, 8, true);
					tubeMesh = new THREE.Mesh(tubeGeo, curveMat);
					modelGroup.add(tubeMesh);
				}
				if (cachedPoints.length > 0) {
					const idx = Math.floor(time * .25 % 1 * (cachedPoints.length - 1));
					const pt = cachedPoints[idx];
					if (pt) tracer.position.copy(pt);
				}
				modelGroup.rotation.y = time * .18;
			};
		}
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
		let elapsed = 0;
		const radiusCam = 5.4;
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
			elapsed += dt;
			camera.position.x = Math.sin(yaw) * Math.cos(pitch) * radiusCam;
			camera.position.y = Math.sin(pitch) * radiusCam;
			camera.position.z = Math.cos(yaw) * Math.cos(pitch) * radiusCam;
			camera.lookAt(0, -.15, 0);
			updateFrame(elapsed, dt);
			renderer.render(scene, camera);
			afterDraw();
		};
		rafId = window.requestAnimationFrame(animate);
		container.__resetStemCamera = resetCamera;
		return () => {
			window.cancelAnimationFrame(rafId);
			resizeObserver.disconnect();
			stopVisibility();
			container.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("pointermove", onPointerMove);
			window.removeEventListener("pointerup", onPointerUp);
			delete container.__resetStemCamera;
			disposeThreeScene(scene);
			emeraldMat.dispose();
			goldMat.dispose();
			darkMetalMat.dispose();
			porcelainMat.dispose();
			dispose();
		};
	}, [moduleKey, onContextFailed]);
	useEffect(() => {
		if (cameraResetNonce === 0) return;
		containerRef.current?.__resetStemCamera?.();
	}, [cameraResetNonce]);
	return /* @__PURE__ */ jsxs("div", {
		className: "relative w-full h-[290px] sm:h-[320px] rounded-[10px] bg-[#081A16] border border-[var(--border-on-dark)] overflow-hidden",
		children: [/* @__PURE__ */ jsx("div", {
			ref: containerRef,
			className: "w-full h-full cursor-grab active:cursor-grabbing",
			role: "img",
			"aria-label": `Interactive 3D STEM lab viewport for ${moduleKey}`
		}), /* @__PURE__ */ jsxs("div", {
			className: "absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none",
			children: [/* @__PURE__ */ jsx("span", {
				className: "px-2.5 py-1 rounded bg-[#091F1A] border border-[var(--border-on-dark)] text-[11px] font-medium text-[#C6D6CE]",
				children: "Drag canvas to inspect 3D scene"
			}), /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: () => setCameraResetNonce((n) => n + 1),
				className: "pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#091F1A] border border-[var(--border-on-dark)] text-[11px] font-semibold text-[#D5B97B] hover:text-white cursor-pointer",
				children: [/* @__PURE__ */ jsx(RotateCcw, {
					className: "w-3 h-3",
					"aria-hidden": "true"
				}), /* @__PURE__ */ jsx("span", { children: "Reset View" })]
			})]
		})]
	});
}
export { StemLabCanvas3D as default };
