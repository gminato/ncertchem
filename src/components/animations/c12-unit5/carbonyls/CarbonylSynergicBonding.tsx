'use client'

import { useRef, useState } from 'react'
import { PI_TONE, SIGMA_TONE } from './carbonyl-geometry'
import { synergicStepState } from './synergic-steps'
import { SMath } from '@/lib/stable-math'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '../motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'

export interface CarbonylSynergicBondingProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 560
const H = 440

const MX = 134
const MY = 222
const CX = 386
const CY = 222
const OX = 488
const OY = 222

/** Smooth orbital teardrop lobe anchored at (0,0) pointing along +x. */
function lobePath(len: number, halfWidth: number): string {
  return `M 0 0 C ${(len * 0.42).toFixed(1)} ${(-halfWidth).toFixed(1)}, ${len.toFixed(1)} ${(-halfWidth * 0.85).toFixed(1)}, ${len.toFixed(1)} 0 C ${len.toFixed(1)} ${(halfWidth * 0.85).toFixed(1)}, ${(len * 0.42).toFixed(1)} ${halfWidth.toFixed(1)}, 0 0 Z`
}

/** A pair of electron dots placed along a lobe axis at distance d from origin. */
function ElectronPair({
  x,
  y,
  angleDeg,
  color,
}: {
  x: number
  y: number
  angleDeg: number
  color: string
}) {
  const rad = (angleDeg * Math.PI) / 180
  const px = -SMath.sin(rad) * 5.5
  const py = SMath.cos(rad) * 5.5
  return (
    <g>
      <circle cx={x + px} cy={y + py} r={3.6} fill={color} />
      <circle cx={x - px} cy={y - py} r={3.6} fill={color} />
    </g>
  )
}

export function CarbonylSynergicBonding({ step, reducedMotion }: CarbonylSynergicBondingProps) {
  const state = synergicStepState(step)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replay, setReplay] = useState({ kind: state.kind, tick: 0 })

  const play = useProgressPlay(`${state.kind}-${replay.kind === state.kind ? replay.tick : 0}`, reducedMotion, 1.9)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 3.6, 0.35)

  const targetMcWidth =
    state.mcBondStrength === 'synergic' ? 5.5 : state.mcBondStrength === 'single' ? 2.6 : 0
  const tweened = useTween(
    {
      negOpacity: state.metalNegativeTint ? 1 : 0,
      vacantFill: state.vacantMetalFilled ? 1 : 0,
      piFill: state.piStarFilled ? 1 : 0,
      mcWidth: targetMcWidth,
    },
    reducedMotion,
    1.05,
  )

  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const coStretch = state.piStarFilled && !reducedMotion ? SMath.sin(cycle * Math.PI * 2) * 1.4 : 0
  const curOX = OX + coStretch

  const dLobe = lobePath(88, 28)
  const vacantMLobe = lobePath(78, 20)
  const lonePairLobe = lobePath(72, 19)
  const piStarC = lobePath(78, 24)
  const piStarO = lobePath(44, 15)

  // Quadratic Bezier curves for continuous 2-way electron flow packets
  const sigmaP0 = { x: CX - 66, y: CY - 12 }
  const sigmaP1 = { x: (MX + CX) / 2, y: CY - 30 }
  const sigmaP2 = { x: MX + 70, y: MY - 12 }

  const piUpper0 = { x: MX + 64, y: MY - 66 }
  const piUpper1 = { x: (MX + CX) / 2, y: MY - 120 }
  const piUpper2 = { x: CX - 48, y: CY - 66 }

  const piLower0 = { x: MX + 64, y: MY + 66 }
  const piLower1 = { x: (MX + CX) / 2, y: MY + 120 }
  const piLower2 = { x: CX - 48, y: CY + 66 }

  const sigmaReveal = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.05, 0.6))
  const piReveal = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.15, 0.75))

  const packetTs = reducedMotion ? [0.5] : [cycle, (cycle + 0.5) % 1]

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={`${state.heading}. ${state.caption}`}
        className={motionStyles.scrollySvg}
      >
        <defs>
          <marker id="syn-sigma" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill={SIGMA_TONE} />
          </marker>
          <marker id="syn-pi" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill={PI_TONE} />
          </marker>
        </defs>

        {/* Title */}
        <text x={W / 2} y={34} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--fg)">
          {state.heading}
        </text>

        {/* Metal negative tint halo in Step 2 (sigma donation before pi back donation) */}
        <circle
          cx={MX}
          cy={MY}
          r={42 + (state.metalNegativeTint ? 2 * pulse : 0)}
          fill="var(--delta-minus)"
          fillOpacity={0.2 * tweened.negOpacity}
          stroke="var(--delta-minus)"
          strokeOpacity={0.65 * tweened.negOpacity}
          strokeWidth={2}
          strokeDasharray="4 3"
        />
        {state.metalNegativeTint && (
          <text x={MX - 52} y={MY + 6} textAnchor="end" fontSize={16} fontWeight={700} fill="var(--delta-minus)">
            {'\u03b4\u2212'}
          </text>
        )}

        {/* Metal filled d orbital (4-lobed cloverleaf at 45 deg) */}
        <g transform={`translate(${MX}, ${MY})`}>
          {[-45, 45, -135, 135].map((deg) => (
            <path
              key={deg}
              d={dLobe}
              transform={`rotate(${deg})`}
              fill={PI_TONE}
              fillOpacity={deg === -45 || deg === 45 ? 0.28 + 0.08 * pulse : 0.16}
              stroke={PI_TONE}
              strokeWidth={2}
            />
          ))}
          {/* Single electron pair in one lobe of the filled d orbital (matching NCERT Fig. 5.14) */}
          <ElectronPair x={46} y={46} angleDeg={45} color={PI_TONE} />

          {/* Metal vacant sigma-acceptor orbital pointing right toward C */}
          <path
            d={vacantMLobe}
            fill={SIGMA_TONE}
            fillOpacity={0.28 * tweened.vacantFill}
            stroke={state.vacantMetalFilled ? SIGMA_TONE : 'var(--fg-muted)'}
            strokeWidth={2.2}
            strokeDasharray={state.vacantMetalFilled ? undefined : '5 4'}
          />
        </g>

        {/* Carbon antibonding pi* lobes on C and O */}
        <g transform={`translate(${CX}, ${CY})`}>
          {[-122, 122].map((deg) => (
            <path
              key={deg}
              d={piStarC}
              transform={`rotate(${deg})`}
              fill={PI_TONE}
              fillOpacity={0.3 * tweened.piFill}
              stroke={state.piStarFilled ? PI_TONE : 'var(--fg-muted)'}
              strokeWidth={2.2}
              strokeDasharray={state.piStarFilled ? undefined : '5 4'}
            />
          ))}
          {/* Carbon lone pair lobe pointing left toward M */}
          <path
            d={lonePairLobe}
            transform="rotate(180)"
            fill={SIGMA_TONE}
            fillOpacity={0.32}
            stroke={SIGMA_TONE}
            strokeWidth={2}
          />
          <ElectronPair x={-46} y={0} angleDeg={180} color={SIGMA_TONE} />
        </g>

        {/* Smaller outer pi* lobes on O */}
        <g transform={`translate(${curOX.toFixed(1)}, ${OY})`}>
          {[-55, 55].map((deg) => (
            <path
              key={deg}
              d={piStarO}
              transform={`rotate(${deg})`}
              fill={PI_TONE}
              fillOpacity={0.16 * tweened.piFill}
              stroke={state.piStarFilled ? PI_TONE : 'var(--fg-muted)'}
              strokeWidth={1.6}
              strokeDasharray={state.piStarFilled ? undefined : '4 4'}
            />
          ))}
        </g>

        {/* M-C bond line: none in step 1, normal in steps 2-3, heavier in step 4 (synergy) */}
        {tweened.mcWidth > 0.2 && (
          <g>
            {state.mcBondStrength === 'synergic' && (
              <line
                x1={MX + 24}
                y1={MY}
                x2={CX - 22}
                y2={CY}
                stroke={SIGMA_TONE}
                strokeOpacity={0.16 + 0.16 * pulse}
                strokeWidth={13 + 3 * pulse}
                strokeLinecap="round"
              />
            )}
            <line
              x1={MX + 24}
              y1={MY}
              x2={CX - 22}
              y2={CY}
              stroke="var(--fg)"
              strokeWidth={tweened.mcWidth}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* C≡O triple bond */}
        <g stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round">
          <line x1={CX + 22} y1={CY - 7} x2={curOX - 22} y2={OY - 7} />
          <line x1={CX + 22} y1={CY} x2={curOX - 22} y2={OY} />
          <line x1={CX + 22} y1={CY + 7} x2={curOX - 22} y2={OY + 7} />
        </g>

        {/* Sigma donation arrow (C -> M, ligand tone) + flowDash + quadPoint packets */}
        {state.showSigmaArrow && (
          <g opacity={sigmaReveal}>
            <path
              d={`M ${sigmaP0.x} ${sigmaP0.y} Q ${sigmaP1.x} ${sigmaP1.y} ${sigmaP2.x} ${sigmaP2.y}`}
              fill="none"
              stroke={SIGMA_TONE}
              strokeWidth={3.2}
              strokeLinecap="round"
              markerEnd="url(#syn-sigma)"
            />
            {!reducedMotion && (
              <path
                d={`M ${sigmaP0.x} ${sigmaP0.y} Q ${sigmaP1.x} ${sigmaP1.y} ${sigmaP2.x} ${sigmaP2.y}`}
                fill="none"
                stroke="var(--surface)"
                strokeWidth={1.6}
                strokeDasharray="6 8"
                className={motionStyles.flowDash}
                opacity={0.75}
              />
            )}
            {packetTs.map((t, idx) => {
              const pt = quadPoint(sigmaP0, sigmaP1, sigmaP2, t)
              return (
                <circle
                  key={`sig-pkt-${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={4.2}
                  fill={SIGMA_TONE}
                  stroke="var(--surface)"
                  strokeWidth={1.4}
                />
              )
            })}
            <text
              x={(MX + CX) / 2 + 10}
              y={CY - 34}
              textAnchor="middle"
              fontSize={15}
              fontWeight={700}
              fill={SIGMA_TONE}
              stroke="var(--surface)"
              strokeWidth={4}
              paintOrder="stroke"
            >
              sigma bond: C to M
            </text>
          </g>
        )}

        {/* Pi back-donation arrows (M -> C, metal tone) + flowDash + quadPoint packets */}
        {state.showPiArrows && (
          <g opacity={piReveal}>
            {/* Upper arc */}
            <path
              d={`M ${piUpper0.x} ${piUpper0.y} Q ${piUpper1.x} ${piUpper1.y} ${piUpper2.x} ${piUpper2.y}`}
              fill="none"
              stroke={PI_TONE}
              strokeWidth={3.2}
              strokeLinecap="round"
              markerEnd="url(#syn-pi)"
            />
            {/* Lower arc */}
            <path
              d={`M ${piLower0.x} ${piLower0.y} Q ${piLower1.x} ${piLower1.y} ${piLower2.x} ${piLower2.y}`}
              fill="none"
              stroke={PI_TONE}
              strokeWidth={3.2}
              strokeLinecap="round"
              markerEnd="url(#syn-pi)"
            />
            {!reducedMotion && (
              <>
                <path
                  d={`M ${piUpper0.x} ${piUpper0.y} Q ${piUpper1.x} ${piUpper1.y} ${piUpper2.x} ${piUpper2.y}`}
                  fill="none"
                  stroke="var(--surface)"
                  strokeWidth={1.6}
                  strokeDasharray="6 8"
                  className={motionStyles.flowDash}
                  opacity={0.75}
                />
                <path
                  d={`M ${piLower0.x} ${piLower0.y} Q ${piLower1.x} ${piLower1.y} ${piLower2.x} ${piLower2.y}`}
                  fill="none"
                  stroke="var(--surface)"
                  strokeWidth={1.6}
                  strokeDasharray="6 8"
                  className={motionStyles.flowDash}
                  opacity={0.75}
                />
              </>
            )}
            {packetTs.map((t, idx) => {
              const pU = quadPoint(piUpper0, piUpper1, piUpper2, t)
              const pL = quadPoint(piLower0, piLower1, piLower2, t)
              return (
                <g key={`pi-pkt-${idx}`}>
                  <circle cx={pU.x} cy={pU.y} r={4.2} fill={PI_TONE} stroke="var(--surface)" strokeWidth={1.4} />
                  <circle cx={pL.x} cy={pL.y} r={4.2} fill={PI_TONE} stroke="var(--surface)" strokeWidth={1.4} />
                </g>
              )
            })}
            <text x={(MX + CX) / 2} y={MY - 104} textAnchor="middle" fontSize={15} fontWeight={700} fill={PI_TONE}>
              pi bond: M to C
            </text>
            <text x={(MX + CX) / 2} y={MY + 114} textAnchor="middle" fontSize={15} fontWeight={700} fill={PI_TONE}>
              pi back donation
            </text>
          </g>
        )}

        {/* Atom centres drawn last so symbols stay crisp on top */}
        <g>
          <circle cx={MX} cy={MY} r={22} fill="var(--surface)" />
          <circle cx={MX} cy={MY} r={22} fill={PI_TONE} fillOpacity={0.22} stroke={PI_TONE} strokeWidth={2.5} />
          <text x={MX} y={MY + 6} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--fg)">
            M
          </text>
        </g>
        <g>
          <circle cx={CX} cy={CY} r={20} fill="var(--surface)" />
          <circle cx={CX} cy={CY} r={20} fill="var(--el-C)" fillOpacity={0.16} stroke="var(--fg)" strokeWidth={2} />
          <text x={CX} y={CY + 6} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--fg)">
            C
          </text>
        </g>
        <g>
          <circle cx={curOX} cy={OY} r={20} fill="var(--surface)" />
          <circle cx={curOX} cy={OY} r={20} fill="var(--el-O)" fillOpacity={0.2} stroke="var(--el-O)" strokeWidth={2} />
          <text x={curOX} y={OY + 6} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--fg)">
            O
          </text>
        </g>

        {/* Orbital state labels in Step 0 (The parts) */}
        {state.kind === 'parts' && (
          <g fontSize={15}>
            <text x={112} y={118} textAnchor="middle" fontWeight={600} fill={PI_TONE}>
              filled d orbital
            </text>
            <text x={420} y={118} textAnchor="middle" fill="var(--fg-muted)">
              vacant {'\u03c0*'} orbital
            </text>

            {/* Leader lines to inner sigma lobes so labels never overlap lobes */}
            <line
              x1={MX + 58}
              y1={MY + 22}
              x2={216}
              y2={308}
              stroke="var(--fg-muted)"
              strokeWidth={1.3}
              strokeDasharray="3 3"
            />
            <text x={200} y={328} textAnchor="middle" fill="var(--fg-muted)">
              vacant M orbital
            </text>

            <line
              x1={CX - 54}
              y1={CY + 20}
              x2={336}
              y2={308}
              stroke={SIGMA_TONE}
              strokeWidth={1.3}
              strokeDasharray="3 3"
            />
            <text x={356} y={328} textAnchor="middle" fontWeight={600} fill={SIGMA_TONE}>
              filled lone pair
            </text>
          </g>
        )}

        {/* Subtle orbital tags in Steps 1-3 */}
        {state.kind !== 'parts' && (
          <g fontSize={15} fill="var(--fg-muted)">
            <text x={74} y={120} textAnchor="middle">
              filled d
            </text>
            <text x={428} y={120} textAnchor="middle">
              {state.piStarFilled ? '\u03c0* (populated)' : '\u03c0* (vacant)'}
            </text>
          </g>
        )}

        {/* Bottom caption */}
        {state.kind === 'parts' && (
          <>
            <text x={W / 2} y={376} textAnchor="middle" fontSize={15} fill="var(--fg)">
              Metal has a vacant orbital and a filled d orbital.
            </text>
            <text x={W / 2} y={400} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
              CO has a carbon lone pair and vacant antibonding {'\u03c0*'} orbitals.
            </text>
          </>
        )}
        {state.kind === 'sigma' && (
          <>
            <text x={W / 2} y={376} textAnchor="middle" fontSize={15} fill="var(--fg)">
              Carbon donates its lone pair into the vacant metal orbital.
            </text>
            <text x={W / 2} y={400} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
              The vacant lobe fills and M gains extra electron density ({'\u03b4\u2212'}).
            </text>
          </>
        )}
        {state.kind === 'pi' && (
          <>
            <text x={W / 2} y={376} textAnchor="middle" fontSize={15} fill="var(--fg)">
              Filled metal d lobes donate back into vacant {'\u03c0*'} lobes on CO.
            </text>
            <text x={W / 2} y={400} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
              Back donation relieves the negative buildup on the metal.
            </text>
          </>
        )}
        {state.kind === 'synergy' && (
          <>
            <text x={W / 2} y={376} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--fg)">
              Synergic effect: stronger M-CO bond
            </text>
            <text x={W / 2} y={402} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
              Each donation makes the other easier, reinforcing the bond.
            </text>
          </>
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {state.kind === 'parts' && 'Step 1: Frontier orbitals on metal M and carbon monoxide CO'}
          {state.kind === 'sigma' && 'Step 2: σ-donation from C lone pair into vacant metal orbital'}
          {state.kind === 'pi' && 'Step 3: π-backbonding from filled metal d orbital into CO π*'}
          {state.kind === 'synergy' && 'Step 4: Continuous two-way synergic reinforcement'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplay((prev) => ({ kind: state.kind, tick: prev.tick + 1 }))}
          >
            Replay
          </button>
        </div>
      </div>
    </div>
  )
}
