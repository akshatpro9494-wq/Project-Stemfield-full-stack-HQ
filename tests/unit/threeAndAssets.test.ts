import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeAerodynamics,
  computeCircuitOhmsLaw,
  computeLissajous3DPoints,
  computeRoboticsKinematics,
  evaluateAiPerception,
  selectQualityTier,
} from '../../src/features/three/threePhysics';
import {
  ASSET_PROVENANCE_MANIFEST,
  BRAND_LOGO_MANIFEST,
} from '../../src/content/assetManifest';

describe('Three.js Physics & Math Pure Computations', () => {
  it('computes proportional robotics kinematics within [-100, 100] limits', () => {
    const settled = computeRoboticsKinematics({
      measuredDist: 26,
      targetClearance: 25,
      kp: 2.0,
    });
    assert.equal(settled.regime, 'Settled at Target Clearance');
    assert.equal(settled.clampedEffort, 2);

    const saturated = computeRoboticsKinematics({
      measuredDist: 110,
      targetClearance: 15,
      kp: 4.5,
    });
    assert.equal(saturated.clampedEffort, 100);
    assert.equal(saturated.regime, 'Advancing Toward Target');
  });

  it('detects aerodynamic stall above 15 degrees and increases lift quadratically with speed', () => {
    const steadySlow = computeAerodynamics({ aoa: 8, airspeed: 20 });
    const steadyFast = computeAerodynamics({ aoa: 8, airspeed: 40 });
    assert.equal(steadySlow.stalled, false);
    assert.ok(steadyFast.liftN > steadySlow.liftN * 3.5);

    const stalled = computeAerodynamics({ aoa: 20, airspeed: 35 });
    assert.equal(stalled.stalled, true);
    assert.ok(stalled.cl < 1.0);
  });

  it('calculates Ohm’s Law series and parallel circuit current and safe limits accurately', () => {
    const single = computeCircuitOhmsLaw({ voltage: 5, r1: 330, parallelBranch: false });
    assert.equal(single.rEq, 330);
    assert.equal(single.highCurrent, false);

    const parallel = computeCircuitOhmsLaw({ voltage: 12, r1: 330, parallelBranch: true, r2: 330 });
    assert.equal(parallel.rEq, 165);
    assert.equal(parallel.highCurrent, true);
    assert.ok(parallel.currentMa > 70);
  });

  it('evaluates AI perception confidence gating deterministically', () => {
    const abstained = evaluateAiPerception({ stageIndex: 3, threshold: 0.75, sampleConfidence: 0.72 });
    assert.equal(abstained.accepted, false);

    const accepted = evaluateAiPerception({ stageIndex: 3, threshold: 0.7, sampleConfidence: 0.72 });
    assert.equal(accepted.accepted, true);
  });

  it('generates bounded 3D Lissajous harmonic points and selects adaptive quality tiers', () => {
    const pts = computeLissajous3DPoints({ freqA: 3, freqB: 2, phaseDeg: 45, steps: 64 });
    assert.equal(pts.length, 65);
    pts.forEach(([x, y, z]) => {
      assert.ok(Math.abs(x) <= 1.5);
      assert.ok(Math.abs(y) <= 1.0);
      assert.ok(Math.abs(z) <= 1.0);
    });

    assert.equal(
      selectQualityTier({ hardwareConcurrency: 8, isSoftwareGl: false, reducedMotion: true, webglSupported: true }),
      'static'
    );
    assert.equal(
      selectQualityTier({ hardwareConcurrency: 8, isSoftwareGl: true, reducedMotion: false, webglSupported: true }),
      'low'
    );
    assert.equal(
      selectQualityTier({ hardwareConcurrency: 8, isSoftwareGl: false, reducedMotion: false, webglSupported: true }),
      'high'
    );
  });
});

describe('Authentic Media & Brand Provenance Manifest Verification', () => {
  it('ensures every registered brand logo exists in public/brand and uses no external hotlinks', () => {
    for (const logo of BRAND_LOGO_MANIFEST) {
      assert.ok(logo.localPath.startsWith('/brand/'), `Expected /brand/ path for ${logo.id}`);
      const diskPath = path.resolve(process.cwd(), 'public', logo.localPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(diskPath), `Missing brand logo on disk: ${diskPath}`);
      assert.ok(logo.width > 0 && logo.height > 0);
    }
  });

  it('ensures every institutional photograph and WebP variant exists on disk with clean metadata', () => {
    assert.equal(ASSET_PROVENANCE_MANIFEST.length, 17);
    for (const asset of ASSET_PROVENANCE_MANIFEST) {
      assert.ok(asset.localPath.startsWith('/images/'), `Expected /images/ path for ${asset.id}`);
      const jpgPath = path.resolve(process.cwd(), 'public', asset.localPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(jpgPath), `Missing image file on disk: ${jpgPath}`);

      if (asset.webpPath) {
        const webpDisk = path.resolve(process.cwd(), 'public', asset.webpPath.replace(/^\//, ''));
        assert.ok(fs.existsSync(webpDisk), `Missing WebP file on disk: ${webpDisk}`);
      }
      assert.equal(asset.isIllustrativeConcept, false);
      assert.ok(asset.altText.length > 10);
      assert.ok(asset.sourceUrl.startsWith('https://'));
    }
  });
});
