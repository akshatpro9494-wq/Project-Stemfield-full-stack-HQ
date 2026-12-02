import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, RotateCcw } from 'lucide-react';
import type { InteractiveModuleKey } from '../../types/domain';
import { Button } from '../../components/ui/Primitives';
import { useThreePreferences } from '../../context/ThreePreferencesContext';
import {
  computeAerodynamics,
  computeCircuitOhmsLaw,
  computeRoboticsKinematics,
  evaluateAiPerception,
} from '../three/threePhysics';
import type { StemLabStateProps } from './StemLabCanvas3D';

function useLazyStem3DCanvas(shouldRender3D: boolean) {
  const [CanvasComp, setCanvasComp] = useState<React.ComponentType<StemLabStateProps> | null>(null);
  const [contextFailed, setContextFailed] = useState(false);

  useEffect(() => {
    if (!shouldRender3D || contextFailed) return undefined;
    let cancelled = false;
    import('./StemLabCanvas3D')
      .then((mod) => {
        if (!cancelled) setCanvasComp(() => mod.default);
      })
      .catch(() => {
        if (!cancelled) setContextFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [shouldRender3D, contextFailed]);

  return {
    show3D: shouldRender3D && !contextFailed && CanvasComp !== null,
    CanvasComp,
    onContextFailed: () => setContextFailed(true),
  };
}

export function StemInteractiveModule({ moduleKey }: { moduleKey: InteractiveModuleKey }) {
  const { shouldRender3D } = useThreePreferences();
  const threeState = useLazyStem3DCanvas(shouldRender3D);

  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--border-on-dark)] bg-[#091F1A] text-[var(--fg-on-dark)] p-6 lg:p-8 dark-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[var(--border-on-dark)]">
        <div>
          <p className="text-xs font-semibold text-[#D5B97B]">
            Illustrative Learning Concept · {threeState.show3D ? 'Interactive 3D & Parametric Simulation' : 'Interactive SVG Parametric Simulation'}
          </p>
          <p className="text-xs text-[#C6D6CE] mt-0.5">
            Original conceptual educational demonstration — does not depict proprietary hardware telemetry.
          </p>
        </div>
      </div>

      {moduleKey === 'robotics-sensing-control' && <RoboticsControlModule threeState={threeState} />}
      {moduleKey === 'aerospace-lift-principles' && <AerospaceLiftModule threeState={threeState} />}
      {moduleKey === 'electronic-circuit-logic' && <CircuitLogicModule threeState={threeState} />}
      {moduleKey === 'ai-perception-pipeline' && <AiPerceptionModule threeState={threeState} />}
      {moduleKey === 'mathematical-orbital-geometry' && <OrbitalGeometryModule threeState={threeState} />}
    </div>
  );
}

type Lazy3DState = ReturnType<typeof useLazyStem3DCanvas>;

function RoboticsControlModule({ threeState }: { threeState: Lazy3DState }) {
  const [measuredDist, setMeasuredDist] = useState(48);
  const [targetClearance, setTargetClearance] = useState(25);
  const [kp, setKp] = useState(2.2);

  const kin = useMemo(
    () => computeRoboticsKinematics({ measuredDist, targetClearance, kp }),
    [measuredDist, targetClearance, kp]
  );

  const { CanvasComp, show3D, onContextFailed } = threeState;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-7">
        {show3D && CanvasComp ? (
          <CanvasComp
            moduleKey="robotics-sensing-control"
            robotics={{
              measuredDist,
              targetClearance,
              kp,
              baseYawRad: kin.baseYawRad,
              shoulderPitchRad: kin.shoulderPitchRad,
              elbowPitchRad: kin.elbowPitchRad,
              clampedEffort: kin.clampedEffort,
            }}
            onContextFailed={onContextFailed}
          />
        ) : (
          <svg
            viewBox="0 0 560 220"
            className="w-full h-auto rounded-[10px] bg-[#081A16] border border-[var(--border-on-dark)]"
            role="img"
            aria-label="Robotics ultrasonic distance sensing and proportional motor drive diagram"
          >
            <line x1="30" y1="170" x2="530" y2="170" stroke="rgba(221,232,223,0.2)" strokeWidth="1" />
            <rect x="48" y="114" width="96" height="44" rx="6" fill="#0D7452" stroke="#C5A66B" strokeWidth="1.5" />
            <circle cx="72" cy="162" r="10" fill="#E3EDE7" />
            <circle cx="120" cy="162" r="10" fill="#E3EDE7" />
            <polygon
              points={`144,136 ${144 + measuredDist * 3},106 ${144 + measuredDist * 3},166`}
              fill="rgba(197, 166, 107, 0.18)"
              stroke="#C5A66B"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            <line
              x1={144 + targetClearance * 3}
              y1="82"
              x2={144 + targetClearance * 3}
              y2="175"
              stroke="#E3EDE7"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
            <text x={144 + targetClearance * 3} y="74" textAnchor="middle" fill="#C6D6CE" fontSize="11">
              Target: {targetClearance} cm
            </text>
            <rect
              x={144 + measuredDist * 3}
              y="90"
              width="28"
              height="80"
              rx="3"
              fill="#163930"
              stroke="#E3EDE7"
              strokeWidth="1.2"
            />
            <text x={158 + measuredDist * 3} y="82" textAnchor="middle" fill="#FAF9F5" fontSize="11">
              Obstacle ({measuredDist} cm)
            </text>
          </svg>
        )}
        <p className="mt-3 text-xs text-[#C6D6CE]">
          Control Law: Motor Drive = clamp(Kp × (Measured Distance − Target Clearance), −100%, +100%)
        </p>
      </div>

      <div className="lg:col-span-5 space-y-5">
        <div>
          <label htmlFor="rob-dist" className="flex justify-between text-sm font-medium mb-1.5">
            <span>Sensor Distance</span>
            <span className="tabular-nums text-[#D5B97B]">{measuredDist} cm</span>
          </label>
          <input
            id="rob-dist"
            type="range"
            min={10}
            max={110}
            value={measuredDist}
            onChange={(e) => setMeasuredDist(Number(e.target.value))}
            className="w-full accent-[#C5A66B]"
          />
        </div>

        <div>
          <label htmlFor="rob-target" className="flex justify-between text-sm font-medium mb-1.5">
            <span>Target Clearance</span>
            <span className="tabular-nums text-[#D5B97B]">{targetClearance} cm</span>
          </label>
          <input
            id="rob-target"
            type="range"
            min={15}
            max={60}
            value={targetClearance}
            onChange={(e) => setTargetClearance(Number(e.target.value))}
            className="w-full accent-[#C5A66B]"
          />
        </div>

        <div>
          <label htmlFor="rob-kp" className="flex justify-between text-sm font-medium mb-1.5">
            <span>Proportional Gain (Kp)</span>
            <span className="tabular-nums text-[#D5B97B]">{kp.toFixed(1)}</span>
          </label>
          <input
            id="rob-kp"
            type="range"
            min={0.5}
            max={5.0}
            step={0.1}
            value={kp}
            onChange={(e) => setKp(Number(e.target.value))}
            className="w-full accent-[#C5A66B]"
          />
        </div>

        <div className="pt-4 border-t border-[var(--border-on-dark)] grid grid-cols-2 gap-4 text-sm" aria-live="polite">
          <div>
            <p className="text-xs text-[#C6D6CE]">Distance Error</p>
            <p className="text-lg font-semibold tabular-nums">
              {kin.errorCm > 0 ? `+${kin.errorCm}` : kin.errorCm} cm
            </p>
          </div>
          <div>
            <p className="text-xs text-[#C6D6CE]">Motor Drive Output</p>
            <p className="text-lg font-semibold tabular-nums">{kin.clampedEffort}%</p>
          </div>
          <div className="col-span-2 flex items-center justify-between gap-2 text-xs font-semibold text-[#D5B97B]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>State: {kin.regime}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setMeasuredDist(48);
                setTargetClearance(25);
                setKp(2.2);
              }}
              className="inline-flex items-center gap-1 text-white hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AerospaceLiftModule({ threeState }: { threeState: Lazy3DState }) {
  const [aoa, setAoa] = useState(8);
  const [airspeed, setAirspeed] = useState(32);

  const aero = useMemo(() => computeAerodynamics({ aoa, airspeed }), [aoa, airspeed]);
  const { CanvasComp, show3D, onContextFailed } = threeState;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-7">
        {show3D && CanvasComp ? (
          <CanvasComp
            moduleKey="aerospace-lift-principles"
            aerospace={{
              aoa,
              airspeed,
              stalled: aero.stalled,
              liftN: aero.liftN,
            }}
            onContextFailed={onContextFailed}
          />
        ) : (
          <svg
            viewBox="0 0 560 220"
            className="w-full h-auto rounded-[10px] bg-[#081A16] border border-[var(--border-on-dark)]"
            role="img"
            aria-label="Aerodynamic airfoil angle of attack and lift vector diagram"
          >
            <path d="M 30 70 Q 250 65 530 70" stroke="rgba(221,232,223,0.3)" fill="none" strokeWidth="1.2" />
            <path d="M 30 110 Q 250 100 530 110" stroke="rgba(221,232,223,0.45)" fill="none" strokeWidth="1.2" />
            <path d="M 30 150 Q 250 156 530 150" stroke="rgba(221,232,223,0.3)" fill="none" strokeWidth="1.2" />
            <g transform={`translate(260, 114) rotate(${-aoa})`}>
              <path
                d="M -90 4 C -60 -22, 20 -20, 95 2 C 25 14, -55 16, -90 4 Z"
                fill="#0D7452"
                stroke="#C5A66B"
                strokeWidth="1.5"
              />
            </g>
            <line
              x1="260"
              y1="114"
              x2="260"
              y2={Math.max(24, 114 - Math.min(82, aero.liftN / 12))}
              stroke="#C5A66B"
              strokeWidth="2.5"
            />
            <text x="272" y="42" fill="#D5B97B" fontSize="12" fontWeight="600">
              Lift: {aero.liftN} N
            </text>
            <text x="34" y="34" fill="#C6D6CE" fontSize="11">
              Airflow → {airspeed} m/s
            </text>
          </svg>
        )}
      </div>

      <div className="lg:col-span-5 space-y-5">
        <div>
          <label htmlFor="aero-aoa" className="flex justify-between text-sm font-medium mb-1.5">
            <span>Angle of Attack</span>
            <span className="tabular-nums text-[#D5B97B]">{aoa}°</span>
          </label>
          <input
            id="aero-aoa"
            type="range"
            min={0}
            max={22}
            value={aoa}
            onChange={(e) => setAoa(Number(e.target.value))}
            className="w-full accent-[#C5A66B]"
          />
        </div>
        <div>
          <label htmlFor="aero-speed" className="flex justify-between text-sm font-medium mb-1.5">
            <span>Airspeed</span>
            <span className="tabular-nums text-[#D5B97B]">{airspeed} m/s</span>
          </label>
          <input
            id="aero-speed"
            type="range"
            min={12}
            max={60}
            value={airspeed}
            onChange={(e) => setAirspeed(Number(e.target.value))}
            className="w-full accent-[#C5A66B]"
          />
        </div>
        <div className="pt-4 border-t border-[var(--border-on-dark)] grid grid-cols-3 gap-3 text-sm" aria-live="polite">
          <div>
            <p className="text-xs text-[#C6D6CE]">Coeff. CL</p>
            <p className="font-semibold tabular-nums">{aero.cl.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs text-[#C6D6CE]">Lift Force</p>
            <p className="font-semibold tabular-nums">{aero.liftN} N</p>
          </div>
          <div>
            <p className="text-xs text-[#C6D6CE]">Induced Drag</p>
            <p className="font-semibold tabular-nums">{aero.dragN} N</p>
          </div>
          <div className="col-span-3 flex items-center justify-between gap-2 text-xs font-semibold">
            {aero.stalled ? (
              <span className="inline-flex items-center gap-1.5 text-[#F6C48C]">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                Boundary-Layer Stall Onset (&gt;15°)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[#DDE8DF]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                Attached Steady Lift Regime
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setAoa(8);
                setAirspeed(32);
              }}
              className="inline-flex items-center gap-1 text-white hover:underline cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CircuitLogicModule({ threeState }: { threeState: Lazy3DState }) {
  const [voltage, setVoltage] = useState(5);
  const [r1, setR1] = useState(330);
  const [parallelBranch, setParallelBranch] = useState(false);

  const cir = useMemo(
    () => computeCircuitOhmsLaw({ voltage, r1, parallelBranch, r2: 330 }),
    [voltage, r1, parallelBranch]
  );
  const { CanvasComp, show3D, onContextFailed } = threeState;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-7">
        {show3D && CanvasComp ? (
          <CanvasComp
            moduleKey="electronic-circuit-logic"
            circuit={{
              voltage,
              r1,
              parallelBranch,
              currentMa: cir.currentMa,
              highCurrent: cir.highCurrent,
              ledLuminance: cir.ledLuminance,
            }}
            onContextFailed={onContextFailed}
          />
        ) : (
          <svg
            viewBox="0 0 560 220"
            className="w-full h-auto rounded-[10px] bg-[#081A16] border border-[var(--border-on-dark)]"
            role="img"
            aria-label="DC Ohm's Law circuit diagram"
          >
            <rect x="90" y="45" width="380" height="130" fill="none" stroke="#DDE8DF" strokeWidth="1.5" />
            <rect x="64" y="88" width="52" height="44" rx="4" fill="#0D7452" stroke="#C5A66B" strokeWidth="1.5" />
            <text x="90" y="114" textAnchor="middle" fill="#F7F6F0" fontSize="13" fontWeight="600">
              {voltage} V
            </text>
            <rect x="230" y="31" width="96" height="28" rx="4" fill="#163930" stroke="#C5A66B" strokeWidth="1.5" />
            <text x="278" y="49" textAnchor="middle" fill="#F7F6F0" fontSize="12">
              R1: {r1} Ω
            </text>
            {parallelBranch && (
              <g>
                <line x1="190" y1="45" x2="190" y2="105" stroke="#C5A66B" strokeWidth="1.4" />
                <line x1="190" y1="105" x2="365" y2="105" stroke="#C5A66B" strokeWidth="1.4" />
                <line x1="365" y1="45" x2="365" y2="105" stroke="#C5A66B" strokeWidth="1.4" />
                <rect x="230" y="91" width="96" height="28" rx="4" fill="#163930" stroke="#C5A66B" strokeWidth="1.4" />
                <text x="278" y="109" textAnchor="middle" fill="#D5B97B" fontSize="12">
                  R2: 330 Ω
                </text>
              </g>
            )}
            <text x="278" y="198" textAnchor="middle" fill="#C6D6CE" fontSize="12">
              Equivalent Resistance: {cir.rEq.toFixed(1)} Ω · Total Current: {cir.currentMa.toFixed(1)} mA
            </text>
          </svg>
        )}
      </div>

      <div className="lg:col-span-5 space-y-5">
        <div>
          <label htmlFor="cir-v" className="flex justify-between text-sm font-medium mb-1.5">
            <span>DC Supply Voltage</span>
            <span className="tabular-nums text-[#D5B97B]">{voltage} V</span>
          </label>
          <input
            id="cir-v"
            type="range"
            min={3}
            max={12}
            step={0.5}
            value={voltage}
            onChange={(e) => setVoltage(Number(e.target.value))}
            className="w-full accent-[#C5A66B]"
          />
        </div>

        <div>
          <label htmlFor="cir-r1" className="flex justify-between text-sm font-medium mb-1.5">
            <span>Primary Resistor (R1)</span>
            <span className="tabular-nums text-[#D5B97B]">{r1} Ω</span>
          </label>
          <input
            id="cir-r1"
            type="range"
            min={100}
            max={1000}
            step={10}
            value={r1}
            onChange={(e) => setR1(Number(e.target.value))}
            className="w-full accent-[#C5A66B]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={parallelBranch ? 'secondary' : 'dark'}
            size="sm"
            onClick={() => setParallelBranch(false)}
          >
            Single Path
          </Button>
          <Button
            variant={parallelBranch ? 'dark' : 'secondary'}
            size="sm"
            onClick={() => setParallelBranch(true)}
          >
            Parallel Branch (+330 Ω)
          </Button>
        </div>

        <div className="pt-4 border-t border-[var(--border-on-dark)] grid grid-cols-3 gap-3 text-sm" aria-live="polite">
          <div>
            <p className="text-xs text-[#C6D6CE]">R_eq</p>
            <p className="font-semibold tabular-nums">{cir.rEq.toFixed(1)} Ω</p>
          </div>
          <div>
            <p className="text-xs text-[#C6D6CE]">Current (I)</p>
            <p className="font-semibold tabular-nums">{cir.currentMa.toFixed(1)} mA</p>
          </div>
          <div>
            <p className="text-xs text-[#C6D6CE]">Power</p>
            <p className="font-semibold tabular-nums">{cir.powerMw} mW</p>
          </div>
          <div className="col-span-3 flex items-center justify-between gap-2 text-xs font-semibold">
            {cir.highCurrent ? (
              <span className="inline-flex items-center gap-1.5 text-[#F6C48C]">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                High Current (&gt;35 mA): Increase resistance to protect 20 mA LED
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[#DDE8DF]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                Within Safe Classroom Load Range
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setVoltage(5);
                setR1(330);
                setParallelBranch(false);
              }}
              className="inline-flex items-center gap-1 text-white hover:underline cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const PIPELINE_STAGES = [
  {
    id: 'quantize',
    title: '01. Input Quantization',
    detail: 'Raw sensor pixels are normalized into a bounded 2D intensity grid (0.0–1.0).',
  },
  {
    id: 'features',
    title: '02. Edge & Feature Extraction',
    detail: 'Gradient filters detect geometric edges, aspect ratios, and corner symmetry.',
  },
  {
    id: 'scoring',
    title: '03. Class Probability Scoring',
    detail: 'Extracted feature vectors are compared against learned class prototypes.',
  },
  {
    id: 'threshold',
    title: '04. Confidence Gate',
    detail: 'Predictions below the human-configured confidence threshold trigger safe abstention.',
  },
];

function AiPerceptionModule({ threeState }: { threeState: Lazy3DState }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [threshold, setThreshold] = useState(0.75);

  const ai = useMemo(
    () => evaluateAiPerception({ stageIndex, threshold, sampleConfidence: 0.72 }),
    [stageIndex, threshold]
  );
  const { CanvasComp, show3D, onContextFailed } = threeState;

  return (
    <div className="space-y-6">
      {show3D && CanvasComp && (
        <CanvasComp
          moduleKey="ai-perception-pipeline"
          ai={{
            stageIndex,
            threshold,
            accepted: ai.accepted,
          }}
          onContextFailed={onContextFailed}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PIPELINE_STAGES.map((stage, idx) => {
          const active = idx === stageIndex;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setStageIndex(idx)}
              aria-pressed={active}
              className={`text-left p-4 rounded-[10px] border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0D7452] border-[#C5A66B] text-white'
                  : 'bg-[#081A16] border-[var(--border-on-dark)] text-[#C6D6CE] hover:text-white'
              }`}
            >
              <p className="text-sm font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
                {stage.title}
              </p>
              <p className="text-xs mt-1.5 leading-relaxed opacity-90">{stage.detail}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-4 border-t border-[var(--border-on-dark)]">
        <div className="lg:col-span-6">
          <label htmlFor="ai-thresh" className="flex justify-between text-sm font-medium mb-1.5">
            <span>Decision Confidence Threshold</span>
            <span className="tabular-nums text-[#D5B97B]">{(threshold * 100).toFixed(0)}%</span>
          </label>
          <input
            id="ai-thresh"
            type="range"
            min={0.4}
            max={0.95}
            step={0.05}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-full accent-[#C5A66B]"
          />
          <p className="text-xs text-[#C6D6CE] mt-2">
            Selected stage: <strong className="text-white">{PIPELINE_STAGES[stageIndex].title}</strong>
          </p>
        </div>

        <div className="lg:col-span-6 rounded-[10px] bg-[#081A16] border border-[var(--border-on-dark)] p-4 text-sm" aria-live="polite">
          <p className="text-xs text-[#C6D6CE]">
            Ambiguous Sample Input · Model Top Score:{' '}
            <span className="tabular-nums font-semibold text-white">72%</span>
          </p>
          <p className="mt-2 font-semibold flex items-center gap-2">
            {ai.accepted ? (
              <>
                <Info className="w-4 h-4 text-[#D5B97B] shrink-0" aria-hidden="true" />
                <span>Outcome: {ai.decisionLabel}</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#37B88A] shrink-0" aria-hidden="true" />
                <span>Outcome: {ai.decisionLabel}</span>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

function OrbitalGeometryModule({ threeState }: { threeState: Lazy3DState }) {
  const [freqA, setFreqA] = useState(3);
  const [freqB, setFreqB] = useState(2);
  const [phaseDeg, setPhaseDeg] = useState(45);

  const pathData = useMemo(() => {
    const pts: string[] = [];
    const phase = (phaseDeg * Math.PI) / 180;
    const steps = 240;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const x = 220 + 165 * Math.sin(freqA * t + phase);
      const y = 115 + 85 * Math.sin(freqB * t);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [freqA, freqB, phaseDeg]);

  const { CanvasComp, show3D, onContextFailed } = threeState;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-7">
        {show3D && CanvasComp ? (
          <CanvasComp
            moduleKey="mathematical-orbital-geometry"
            orbital={{ freqA, freqB, phaseDeg }}
            onContextFailed={onContextFailed}
          />
        ) : (
          <svg
            viewBox="0 0 440 230"
            className="w-full h-auto rounded-[10px] bg-[#081A16] border border-[var(--border-on-dark)]"
            role="img"
            aria-label="Parametric harmonic orbital geometry locus curve"
          >
            <line x1="20" y1="115" x2="420" y2="115" stroke="rgba(221,232,223,0.18)" strokeWidth="1" />
            <line x1="220" y1="15" x2="220" y2="215" stroke="rgba(221,232,223,0.18)" strokeWidth="1" />
            <path d={pathData} fill="none" stroke="#C5A66B" strokeWidth="1.8" />
          </svg>
        )}
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div>
          <label htmlFor="geo-fa" className="flex justify-between text-sm font-medium mb-1">
            <span>Horizontal Harmonic (a)</span>
            <span className="tabular-nums text-[#D5B97B]">{freqA}</span>
          </label>
          <input
            id="geo-fa"
            type="range"
            min={1}
            max={6}
            value={freqA}
            onChange={(e) => setFreqA(Number(e.target.value))}
            className="w-full accent-[#C5A66B]"
          />
        </div>
        <div>
          <label htmlFor="geo-fb" className="flex justify-between text-sm font-medium mb-1">
            <span>Vertical Harmonic (b)</span>
            <span className="tabular-nums text-[#D5B97B]">{freqB}</span>
          </label>
          <input
            id="geo-fb"
            type="range"
            min={1}
            max={6}
            value={freqB}
            onChange={(e) => setFreqB(Number(e.target.value))}
            className="w-full accent-[#C5A66B]"
          />
        </div>
        <div>
          <label htmlFor="geo-phase" className="flex justify-between text-sm font-medium mb-1">
            <span>Phase Offset (δ)</span>
            <span className="tabular-nums text-[#D5B97B]">{phaseDeg}°</span>
          </label>
          <input
            id="geo-phase"
            type="range"
            min={0}
            max={180}
            step={5}
            value={phaseDeg}
            onChange={(e) => setPhaseDeg(Number(e.target.value))}
            className="w-full accent-[#C5A66B]"
          />
        </div>
        <div className="pt-3 border-t border-[var(--border-on-dark)] flex items-center justify-between text-xs text-[#C6D6CE]">
          <span className="font-mono">
            x=sin({freqA}t+{phaseDeg}°), y=sin({freqB}t)
          </span>
          <button
            type="button"
            onClick={() => {
              setFreqA(3);
              setFreqB(2);
              setPhaseDeg(45);
            }}
            className="inline-flex items-center gap-1 text-white hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
