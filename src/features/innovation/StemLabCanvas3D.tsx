import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';
import type { InteractiveModuleKey } from '../../types/domain';
import { attachVisibilityPause, createManagedRenderer, disposeThreeScene } from '../three/ThreeCapabilities';
import { computeLissajous3DPoints } from '../three/threePhysics';

export interface StemLabStateProps {
  moduleKey: InteractiveModuleKey;
  robotics?: {
    measuredDist: number;
    targetClearance: number;
    kp: number;
    baseYawRad: number;
    shoulderPitchRad: number;
    elbowPitchRad: number;
    clampedEffort: number;
  };
  aerospace?: {
    aoa: number;
    airspeed: number;
    stalled: boolean;
    liftN: number;
  };
  circuit?: {
    voltage: number;
    r1: number;
    parallelBranch: boolean;
    currentMa: number;
    highCurrent: boolean;
    ledLuminance: number;
  };
  ai?: {
    stageIndex: number;
    threshold: number;
    accepted: boolean;
  };
  orbital?: {
    freqA: number;
    freqB: number;
    phaseDeg: number;
  };
  onContextFailed: () => void;
}

export default function StemLabCanvas3D(props: StemLabStateProps) {
  const { moduleKey, onContextFailed } = props;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef(props);
  stateRef.current = props;

  const [cameraResetNonce, setCameraResetNonce] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const ctx = createManagedRenderer(container, {
      fov: 40,
      onContextLost: onContextFailed,
    });
    if (!ctx) {
      onContextFailed();
      return undefined;
    }

    const { renderer, scene, camera, isSoftwareGl, dispose, afterDraw } = ctx;

    // Neutral studio ground + lighting
    const keyLight = new THREE.DirectionalLight(0xfff7e8, 2.2);
    keyLight.position.set(4.5, 6.0, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x37b88a, 1.45);
    rimLight.position.set(-4.5, 2.0, -4.0);
    scene.add(rimLight);

    const fill = new THREE.HemisphereLight(0xe3ede7, 0x091f1a, 0.8);
    scene.add(fill);

    const grid = new THREE.GridHelper(6.5, 14, 0x37b88a, 0x163930);
    grid.position.y = -1.35;
    scene.add(grid);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    // Pointer drag yaw/pitch orbit without hijacking page scroll
    let yaw = 0.45;
    let pitch = 0.28;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const resetCamera = () => {
      yaw = 0.45;
      pitch = 0.28;
    };

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      yaw += dx * 0.008;
      pitch = Math.max(-0.3, Math.min(1.05, pitch + dy * 0.006));
    };
    const onPointerUp = () => {
      dragging = false;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // Module-specific builders & live frame updaters
    let updateFrame: (time: number, dt: number) => void = () => {};

    const emeraldMat = new THREE.MeshStandardMaterial({
      color: 0x0d7452,
      roughness: 0.28,
      metalness: 0.48,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xc5a66b,
      roughness: 0.22,
      metalness: 0.85,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x163930,
      roughness: 0.35,
      metalness: 0.65,
    });
    const porcelainMat = new THREE.MeshStandardMaterial({
      color: 0xfaf9f5,
      roughness: 0.45,
      metalness: 0.15,
    });

    if (moduleKey === 'robotics-sensing-control') {
      // Pedestal + articulated 3-joint robotic arm + target ultrasonic sensor block
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.74, 0.24, 24), darkMetalMat);
      base.position.y = -1.23;
      modelGroup.add(base);

      const turntable = new THREE.Group();
      turntable.position.y = -1.08;
      modelGroup.add(turntable);

      const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.28, 20), emeraldMat);
      turntable.add(turret);

      const shoulderPivot = new THREE.Group();
      shoulderPivot.position.y = 0.2;
      turntable.add(shoulderPivot);

      const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), goldMat);
      shoulderPivot.add(shoulderJoint);

      const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.15, 0.22), emeraldMat);
      upperArm.position.y = 0.58;
      shoulderPivot.add(upperArm);

      const elbowPivot = new THREE.Group();
      elbowPivot.position.y = 1.15;
      shoulderPivot.add(elbowPivot);

      const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), goldMat);
      elbowPivot.add(elbowJoint);

      const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 0.16), porcelainMat);
      forearm.position.y = 0.48;
      elbowPivot.add(forearm);

      const clawBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.18), goldMat);
      clawBase.position.y = 0.98;
      elbowPivot.add(clawBase);

      // Obstacle marker showing distance scaling
      const obstacleMat = new THREE.MeshStandardMaterial({
        color: 0x37b88a,
        roughness: 0.3,
        metalness: 0.4,
      });
      const obstacle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 0.32), obstacleMat);
      obstacle.position.set(1.3, -0.99, 0);
      modelGroup.add(obstacle);

      const targetLineGeo = new THREE.RingGeometry(0.22, 0.27, 24);
      const targetRing = new THREE.Mesh(
        targetLineGeo,
        new THREE.MeshBasicMaterial({ color: 0xc5a66b, side: THREE.DoubleSide })
      );
      targetRing.rotation.x = -Math.PI / 2;
      targetRing.position.set(1.0, -1.33, 0);
      modelGroup.add(targetRing);

      updateFrame = () => {
        const rob = stateRef.current.robotics;
        if (!rob) return;
        turntable.rotation.y += (rob.baseYawRad - turntable.rotation.y) * 0.15;
        shoulderPivot.rotation.z += (rob.shoulderPitchRad - shoulderPivot.rotation.z) * 0.15;
        elbowPivot.rotation.z += (rob.elbowPitchRad - elbowPivot.rotation.z) * 0.15;
        obstacle.position.x = 0.7 + (rob.measuredDist / 110) * 1.6;
        targetRing.position.x = 0.7 + (rob.targetClearance / 110) * 1.6;
      };
    } else if (moduleKey === 'aerospace-lift-principles') {
      // Extruded cambered airfoil cross-section
      const foilShape = new THREE.Shape();
      foilShape.moveTo(-1.1, 0);
      foilShape.bezierCurveTo(-0.7, 0.34, 0.2, 0.3, 1.15, -0.02);
      foilShape.bezierCurveTo(0.2, -0.14, -0.65, -0.12, -1.1, 0);

      const wingGeo = new THREE.ExtrudeGeometry(foilShape, {
        depth: 1.6,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: 0.02,
        bevelThickness: 0.02,
      });
      wingGeo.center();

      const wingPivot = new THREE.Group();
      const wingMesh = new THREE.Mesh(wingGeo, emeraldMat);
      wingMesh.rotation.y = Math.PI / 2;
      wingPivot.add(wingMesh);
      modelGroup.add(wingPivot);

      // Lift vector indicator shaft + tip
      const liftShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 12), goldMat);
      liftShaft.position.y = 0.65;
      modelGroup.add(liftShaft);

      // Animated streamlines
      const streamMat = new THREE.MeshStandardMaterial({
        color: 0x37b88a,
        emissive: 0x0d7452,
        emissiveIntensity: 0.45,
        roughness: 0.25,
      });
      const beads: THREE.Mesh[] = [];
      const beadGeo = new THREE.SphereGeometry(0.045, 10, 10);
      for (let i = 0; i < 18; i++) {
        const b = new THREE.Mesh(beadGeo, streamMat);
        b.position.set(((i % 6) - 2.5) * 0.65, (Math.floor(i / 6) - 1) * 0.48, (i % 3 - 1) * 0.45);
        modelGroup.add(b);
        beads.push(b);
      }

      updateFrame = (_t, dt) => {
        const aero = stateRef.current.aerospace;
        if (!aero) return;
        const targetPitch = (aero.aoa * Math.PI) / 180;
        wingPivot.rotation.x += (-targetPitch - wingPivot.rotation.x) * 0.15;

        const scaleLift = Math.max(0.25, Math.min(1.8, aero.liftN / 350));
        liftShaft.scale.y = scaleLift;
        liftShaft.position.y = 0.15 + scaleLift * 0.5;

        streamMat.color.setHex(aero.stalled ? 0xf6a64c : 0x37b88a);
        const speedNorm = aero.airspeed / 24;
        beads.forEach((bead, idx) => {
          bead.position.z += dt * speedNorm * 1.4;
          if (aero.stalled) {
            bead.position.y += Math.sin(_t * 7 + idx) * 0.012;
          }
          if (bead.position.z > 1.9) {
            bead.position.z = -1.9;
            bead.position.y = (Math.floor(idx / 6) - 1) * 0.46;
          }
        });
      };
    } else if (moduleKey === 'electronic-circuit-logic') {
      // 3D Low-voltage breadboard platform
      const board = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.14, 1.9), darkMetalMat);
      board.position.y = -0.75;
      modelGroup.add(board);

      // Battery module
      const battery = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.48), emeraldMat);
      battery.position.set(-1.05, -0.46, 0.35);
      modelGroup.add(battery);

      // Primary resistor R1
      const r1Body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.65, 16), porcelainMat);
      r1Body.rotation.z = Math.PI / 2;
      r1Body.position.set(0, -0.56, -0.42);
      modelGroup.add(r1Body);

      // Parallel resistor R2
      const r2Body = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.65, 16), goldMat);
      r2Body.rotation.z = Math.PI / 2;
      r2Body.position.set(0, -0.56, 0.08);
      modelGroup.add(r2Body);

      // Copper trace loop
      const traceMat = new THREE.MeshStandardMaterial({ color: 0xc5a66b, metalness: 0.85, roughness: 0.25 });
      const traceLoop = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.025, 8, 40), traceMat);
      traceLoop.rotation.x = Math.PI / 2;
      traceLoop.position.set(0, -0.66, 0);
      modelGroup.add(traceLoop);

      // Translucent glowing LED dome
      const ledMat = new THREE.MeshStandardMaterial({
        color: 0x37b88a,
        emissive: 0x37b88a,
        emissiveIntensity: 0.9,
        roughness: 0.18,
        metalness: 0.1,
      });
      const ledDome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 20), ledMat);
      ledDome.position.set(1.05, -0.42, 0.35);
      modelGroup.add(ledDome);

      const ledStem = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.26, 18), darkMetalMat);
      ledStem.position.set(1.05, -0.62, 0.35);
      modelGroup.add(ledStem);

      updateFrame = (time) => {
        const cir = stateRef.current.circuit;
        if (!cir) return;
        r2Body.visible = cir.parallelBranch;
        ledMat.color.setHex(cir.highCurrent ? 0xf6a64c : 0x37b88a);
        ledMat.emissive.setHex(cir.highCurrent ? 0xe07a24 : 0x37b88a);
        ledMat.emissiveIntensity =
          cir.ledLuminance * (cir.highCurrent ? 1.5 + Math.sin(time * 12) * 0.4 : 1.15);
      };
    } else if (moduleKey === 'ai-perception-pipeline') {
      // 4 neural feature planes arranged horizontally in depth
      const planeGeo = new THREE.BoxGeometry(0.08, 1.35, 1.35);
      const planeMats: THREE.MeshStandardMaterial[] = [];
      const planeMeshes: THREE.Mesh[] = [];

      for (let i = 0; i < 4; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: 0x0d7452,
          emissive: 0x0d7452,
          emissiveIntensity: 0.25,
          roughness: 0.25,
          metalness: 0.45,
          transparent: true,
          opacity: 0.82,
        });
        const mesh = new THREE.Mesh(planeGeo, mat);
        mesh.position.set((i - 1.5) * 0.92, 0, 0);
        modelGroup.add(mesh);
        planeMats.push(mat);
        planeMeshes.push(mesh);
      }

      // Synaptic connector rays
      const rayGeo = new THREE.CylinderGeometry(0.015, 0.015, 2.8, 8);
      const rayMat = new THREE.MeshStandardMaterial({ color: 0xc5a66b, metalness: 0.8, roughness: 0.2 });
      [-0.35, 0.35].forEach((offsetY) => {
        const ray = new THREE.Mesh(rayGeo, rayMat);
        ray.rotation.z = Math.PI / 2;
        ray.position.set(0, offsetY, offsetY * 0.4);
        modelGroup.add(ray);
      });

      updateFrame = (time) => {
        const ai = stateRef.current.ai;
        if (!ai) return;
        planeMeshes.forEach((mesh, idx) => {
          const isCurrent = idx === ai.stageIndex;
          const targetScale = isCurrent ? 1.16 : 0.94;
          mesh.scale.lerp(new THREE.Vector3(1, targetScale, targetScale), 0.14);
          const mat = planeMats[idx];
          if (idx === 3) {
            mat.color.setHex(ai.accepted ? 0xc5a66b : 0x37b88a);
          } else {
            mat.color.setHex(isCurrent ? 0x37b88a : 0x0d7452);
          }
          mat.emissiveIntensity = isCurrent ? 0.8 + Math.sin(time * 4) * 0.15 : 0.22;
        });
      };
    } else {
      // mathematical-orbital-geometry: Live 3D Lissajous Tube
      let lastKey = '';
      let tubeMesh: THREE.Mesh | null = null;
      const curveMat = new THREE.MeshStandardMaterial({
        color: 0xc5a66b,
        emissive: 0x5c471b,
        emissiveIntensity: 0.35,
        roughness: 0.22,
        metalness: 0.86,
      });
      const tracer = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 14, 14),
        new THREE.MeshStandardMaterial({
          color: 0x37b88a,
          emissive: 0x37b88a,
          emissiveIntensity: 0.9,
        })
      );
      modelGroup.add(tracer);

      const eqRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.55, 0.012, 8, 64),
        new THREE.MeshBasicMaterial({ color: 0x37b88a, transparent: true, opacity: 0.35 })
      );
      eqRing.rotation.x = Math.PI / 2;
      modelGroup.add(eqRing);

      let cachedPoints: THREE.Vector3[] = [];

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
          const rawPts = computeLissajous3DPoints({
            freqA: orb.freqA,
            freqB: orb.freqB,
            phaseDeg: orb.phaseDeg,
            steps: isSoftwareGl ? 96 : 160,
          });
          cachedPoints = rawPts.map(([x, y, z]) => new THREE.Vector3(x, y, z));
          const curve = new THREE.CatmullRomCurve3(cachedPoints, true);
          const tubeGeo = new THREE.TubeGeometry(curve, isSoftwareGl ? 72 : 136, 0.032, 8, true);
          tubeMesh = new THREE.Mesh(tubeGeo, curveMat);
          modelGroup.add(tubeMesh);
        }

        if (cachedPoints.length > 0) {
          const idx = Math.floor(((time * 0.25) % 1) * (cachedPoints.length - 1));
          const pt = cachedPoints[idx];
          if (pt) tracer.position.copy(pt);
        }
        modelGroup.rotation.y = time * 0.18;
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
    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) {
        prevTimeMs = now;
        return;
      }
      if (isSoftwareGl && now - lastDrawTime < 85) return;
      lastDrawTime = now;

      const dt = Math.min(0.05, Math.max(0, (now - prevTimeMs) / 1000));
      prevTimeMs = now;
      elapsed += dt;

      camera.position.x = Math.sin(yaw) * Math.cos(pitch) * radiusCam;
      camera.position.y = Math.sin(pitch) * radiusCam;
      camera.position.z = Math.cos(yaw) * Math.cos(pitch) * radiusCam;
      camera.lookAt(0, -0.15, 0);

      updateFrame(elapsed, dt);
      renderer.render(scene, camera);
      afterDraw();
    };
    rafId = window.requestAnimationFrame(animate);

    // Trigger reset on nonce change via closure ref helper? We expose reset button outside or via imperative callback
    (container as HTMLElement & { __resetStemCamera?: () => void }).__resetStemCamera = resetCamera;

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      stopVisibility();
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      delete (container as HTMLElement & { __resetStemCamera?: () => void }).__resetStemCamera;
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
    const el = containerRef.current as (HTMLDivElement & { __resetStemCamera?: () => void }) | null;
    el?.__resetStemCamera?.();
  }, [cameraResetNonce]);

  return (
    <div className="relative w-full h-[290px] sm:h-[320px] rounded-[10px] bg-[#081A16] border border-[var(--border-on-dark)] overflow-hidden">
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        role="img"
        aria-label={`Interactive 3D STEM lab viewport for ${moduleKey}`}
      />
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
        <span className="px-2.5 py-1 rounded bg-[#091F1A] border border-[var(--border-on-dark)] text-[11px] font-medium text-[#C6D6CE]">
          Drag canvas to inspect 3D scene
        </span>
        <button
          type="button"
          onClick={() => setCameraResetNonce((n) => n + 1)}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#091F1A] border border-[var(--border-on-dark)] text-[11px] font-semibold text-[#D5B97B] hover:text-white cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          <span>Reset View</span>
        </button>
      </div>
    </div>
  );
}
