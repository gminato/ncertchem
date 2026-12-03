'use client'

import { useMemo, useRef, useState } from 'react'
import { Button, Segmented } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import { SkeletalFormula, skeletalBounds } from '@/components/organic'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import {
  REAGENTS,
  TARGETS,
  attempt,
  carbonCheck,
  nameOf,
  reagentLabel,
  routesFor,
  sameMolecule,
  startSmilesOf,
  STARTS,
  type ReagentId,
  type Rule,
} from '@/lib/chem/acid-synthesis-planner'
import { SMath } from '@/lib/stable-math'
import styles from './acid-synthesis-planner.module.css'

type Mode = 'find' | 'try'

const SCALE = 44
const SUB: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
}
const sub = (n: number) => String(n).replace(/[0-9]/g, (d) => SUB[d])

const MODES = [
  { value: 'find', label: 'Find routes to a target' },
  { value: 'try', label: 'Try a starting material' },
] as const satisfies readonly { value: Mode; label: string }[]

/** Dynamically finds carboxyl carbon + attached oxygen indices for highlighting formed -COOH. */
function carboxylAtomIndices(g: MolGraph): number[] {
  const out = new Set<number>()
  for (let i = 0; i < g.atoms.length; i++) {
    if (g.atoms[i].element !== 'C') continue
    let hasDoubleO = false
    let hasSingleO = false
    const oxygens: number[] = []
    for (const b of g.bonds) {
      const other = b.a === i ? b.b : b.b === i ? b.a : -1
      if (other < 0 || g.atoms[other].element !== 'O') continue
      if (b.order === 2) hasDoubleO = true
      if (b.order === 1) hasSingleO = true
      oxygens.push(other)
    }
    if (hasDoubleO && hasSingleO) {
      out.add(i)
      for (const o of oxygens) out.add(o)
    }
  }
  return [...out]
}

/** A drawn start (top), an arrow with its reagent, and an outcome (bottom). */
interface Outcome {
  topSmiles: string
  topName: string
  reagent: ReagentId
  bottomSmiles: string | null
  bottomName: string
  reason: string
  carbon: string
  note: string
}

export function AcidSynthesisPlanner({ reducedMotion = false }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [mode, setMode] = useState<Mode>('find')
  const [targetId, setTargetId] = useState<string>(TARGETS[0].id)
  const [routeStart, setRouteStart] = useState<string | null>(null)
  const [tryStart, setTryStart] = useState<string>(STARTS[0].id)
  const [tryReagent, setTryReagent] = useState<ReagentId>(REAGENTS[0].id)
  const [runTick, setRunTick] = useState(0)

  const target = TARGETS.find((t) => t.id === targetId) ?? TARGETS[0]
  const targetName = nameOf(target.smiles)
  const routes = useMemo(() => routesFor(target.smiles), [target.smiles])
  const route: Rule | undefined = routes.find((r) => r.start === routeStart) ?? routes[0]

  let outcome: Outcome | null = null
  let formsTarget = false
  if (mode === 'find' && route && route.product) {
    const cc = carbonCheck(startSmilesOf(route.start), route.product)
    outcome = {
      topSmiles: startSmilesOf(route.start),
      topName: nameOf(startSmilesOf(route.start)),
      reagent: route.reagent,
      bottomSmiles: route.product,
      bottomName: nameOf(route.product),
      reason: '',
      carbon: `C${sub(cc.start)} → C${sub(cc.product)}`,
      note: route.carbonNote,
    }
    formsTarget = true
  } else if (mode === 'try') {
    const start = STARTS.find((s) => s.id === tryStart) ?? STARTS[0]
    const a = attempt(start.id, tryReagent)
    const cc = a.product ? carbonCheck(start.smiles, a.product) : null
    outcome = {
      topSmiles: start.smiles,
      topName: nameOf(start.smiles),
      reagent: tryReagent,
      bottomSmiles: a.product,
      bottomName: a.product ? nameOf(a.product) : '',
      reason: a.reason,
      carbon: cc ? `C${sub(cc.start)} → C${sub(cc.product)}` : '',
      note: a.rule?.carbonNote ?? '',
    }
    formsTarget = a.product !== null && sameMolecule(a.product, target.smiles)
  }

  const playKey = `${mode}-${outcome?.topSmiles ?? 'none'}-${outcome?.reagent ?? 'none'}-${outcome?.bottomSmiles ?? 'null'}-${runTick}`
  const progress = useProgressPlay(playKey, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)
  const pulse = reducedMotion ? 0 : (SMath.sin(cycle * Math.PI * 2) + 1) / 2

  const summary = !outcome
    ? `${targetName}: no route in this Section.`
    : mode === 'find'
      ? `${targetName}: ${routes.length} route${routes.length === 1 ? '' : 's'}. Shown: ${outcome.topName} with ${reagentLabel(outcome.reagent)}. Carbon count ${outcome.carbon}.`
      : outcome.bottomSmiles
        ? `${outcome.topName} with ${reagentLabel(outcome.reagent)} gives ${outcome.bottomName}. Target ${targetName} ${formsTarget ? 'forms' : 'does not form'}.`
        : `${outcome.topName} with ${reagentLabel(outcome.reagent)}: no acid. ${outcome.reason} Target ${targetName} does not form.`

  const arrowP = smooth01(segmentProgress(progress, 0.06, 0.55))
  const prodP = smooth01(segmentProgress(progress, 0.44, 0.94))
  const mechT = reducedMotion ? 0.68 : smooth01(segmentProgress(progress, 0.14, 0.78))
  const nh3Phase = reducedMotion ? 0.55 : (cycle + 0.2) % 1

  return (
    <div ref={rootRef} className={styles.root} data-testid="acid-synthesis-planner">
      <div className={styles.layout}>
        <figure className={styles.stage}>
          {outcome &&
            (() => {
              const top = parseSmiles(outcome.topSmiles)
              const hTop = skeletalBounds(top, SCALE).height
              const yTop = 14 + hTop / 2
              const nameTop = yTop + hTop / 2 + 20
              const arrowTop = nameTop + 14
              const arrowBottom = arrowTop + 60
              const arrowMidY = (arrowTop + arrowBottom) / 2
              const curArrowEnd = lerp(arrowTop, arrowBottom, arrowP)
              const headOp = segmentProgress(arrowP, 0.7, 1)

              const bottom = outcome.bottomSmiles ? parseSmiles(outcome.bottomSmiles) : null
              const hBottom = bottom ? skeletalBounds(bottom, SCALE).height : 0
              const yBottom = arrowBottom + 18 + hBottom / 2
              const nameBottom = yBottom + hBottom / 2 + 20
              const carbonY = nameBottom + 26
              const noteY = carbonY + 22
              const height = bottom ? noteY + 18 : arrowBottom + 94

              const isOxidation = outcome.reagent === 'kmno4' || outcome.reagent === 'jones'
              const isGrignard = outcome.reagent === 'grignard'
              const isNitrile = outcome.reagent === 'acid-heat'
              const coohHighlight = bottom && progress > 0.45 ? carboxylAtomIndices(bottom) : undefined

              // Mechanism pill trajectories kept strictly on the left side (x: 40..252)
              const oxPt = quadPoint(
                { x: 184, y: arrowTop + 16 },
                { x: 216, y: arrowTop + 4 },
                { x: 248, y: arrowTop + 20 },
                mechT,
              )
              const co2Pt = quadPoint(
                { x: 184, y: arrowTop + 16 },
                { x: 218, y: arrowTop + 6 },
                { x: 248, y: arrowTop + 22 },
                mechT,
              )
              const nh3Pt = quadPoint(
                { x: 232, y: arrowBottom - 8 },
                { x: 244, y: arrowMidY },
                { x: 234, y: arrowTop + 10 },
                nh3Phase,
              )

              return (
                <svg
                  viewBox={`0 0 560 ${Math.ceil(height)}`}
                  role="img"
                  aria-label={summary}
                  className={styles.drawing}
                  data-testid="planner-drawing"
                >
                  <SkeletalFormula graph={top} scale={SCALE} x={280} y={yTop} />
                  <text
                    x={280}
                    y={nameTop}
                    textAnchor="middle"
                    fontSize={16}
                    fontWeight={600}
                    fontFamily="var(--font-sans)"
                    fill="var(--fg)"
                  >
                    {outcome.topName}
                  </text>

                  {/* Animated vertical reaction arrow */}
                  <line
                    x1={280}
                    y1={arrowTop}
                    x2={280}
                    y2={curArrowEnd}
                    stroke={bottom ? 'var(--fg-muted)' : 'var(--caution)'}
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                  {bottom && headOp > 0.05 && (
                    <path
                      d={`M 272 ${curArrowEnd - 10} L 280 ${curArrowEnd} L 288 ${curArrowEnd - 10}`}
                      fill="none"
                      stroke="var(--fg-muted)"
                      strokeWidth={2}
                      strokeLinejoin="round"
                      opacity={headOp}
                    />
                  )}
                  {!bottom && arrowP > 0.6 && (
                    <g stroke="var(--caution)" strokeWidth={2.5} strokeLinecap="round" opacity={arrowP}>
                      <line x1={272} y1={arrowMidY - 8} x2={288} y2={arrowMidY + 8} />
                      <line x1={288} y1={arrowMidY - 8} x2={272} y2={arrowMidY + 8} />
                    </g>
                  )}

                  {/* Reagent label on right */}
                  <text
                    x={294}
                    y={arrowMidY + 4}
                    fontSize={15}
                    fontFamily="var(--font-sans)"
                    fill="var(--fg)"
                  >
                    {reagentLabel(outcome.reagent)}
                  </text>

                  {/* Route-specific mechanism animation on left */}
                  {bottom ? (
                    <g>
                      {isOxidation && (
                        <>
                          <text
                            x={108}
                            y={arrowMidY + 12}
                            textAnchor="middle"
                            fontSize={14}
                            fontWeight={500}
                            fontFamily="var(--font-sans)"
                            fill="var(--ox)"
                          >
                            Oxidation → –COOH
                          </text>
                          <path
                            d={`M 184 ${arrowTop + 16} Q 216 ${arrowTop + 4} 248 ${arrowTop + 20}`}
                            fill="none"
                            stroke="var(--ox)"
                            strokeWidth={1.8}
                            strokeDasharray="4 4"
                            className={reducedMotion ? undefined : motionStyles.flowDash}
                          />
                          <circle
                            cx={oxPt.x}
                            cy={oxPt.y}
                            r={14 + pulse * 1.2}
                            fill="var(--surface)"
                            stroke="var(--ox)"
                            strokeWidth={1.8}
                          />
                          <text
                            x={oxPt.x}
                            y={oxPt.y + 1}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={14}
                            fontWeight={700}
                            fontFamily="var(--font-sans)"
                            fill="var(--ox)"
                          >
                            [O]
                          </text>
                        </>
                      )}
                      {isGrignard && (
                        <>
                          <text
                            x={104}
                            y={arrowMidY + 12}
                            textAnchor="middle"
                            fontSize={14}
                            fontWeight={500}
                            fontFamily="var(--font-sans)"
                            fill="var(--accent)"
                          >
                            Dry-ice CO₂ (+1 C)
                          </text>
                          <path
                            d={`M 184 ${arrowTop + 16} Q 218 ${arrowTop + 6} 248 ${arrowTop + 22}`}
                            fill="none"
                            stroke="var(--accent)"
                            strokeWidth={1.8}
                            strokeDasharray="4 4"
                            className={reducedMotion ? undefined : motionStyles.flowDash}
                          />
                          <rect
                            x={co2Pt.x - 20}
                            y={co2Pt.y - 12}
                            width={40}
                            height={24}
                            rx={12}
                            fill="var(--surface)"
                            stroke="var(--accent)"
                            strokeWidth={1.6}
                          />
                          <text
                            x={co2Pt.x}
                            y={co2Pt.y + 1}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={14}
                            fontWeight={700}
                            fontFamily="var(--font-sans)"
                            fill="var(--accent)"
                          >
                            CO₂
                          </text>
                        </>
                      )}
                      {isNitrile && (
                        <>
                          <text
                            x={108}
                            y={arrowMidY + 4}
                            textAnchor="middle"
                            fontSize={14}
                            fontWeight={500}
                            fontFamily="var(--font-sans)"
                            fill="var(--accent)"
                          >
                            via amide (− NH₃ ↑)
                          </text>
                          <g opacity={reducedMotion ? 0.9 : SMath.sin(nh3Phase * Math.PI) * 0.95}>
                            <rect
                              x={nh3Pt.x - 30}
                              y={nh3Pt.y - 12}
                              width={60}
                              height={24}
                              rx={12}
                              fill="var(--surface)"
                              stroke="var(--accent)"
                              strokeWidth={1.6}
                            />
                            <text
                              x={nh3Pt.x}
                              y={nh3Pt.y + 1}
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize={14}
                              fontWeight={700}
                              fontFamily="var(--font-sans)"
                              fill="var(--accent)"
                            >
                              NH₃ ↑
                            </text>
                          </g>
                        </>
                      )}
                      {!isOxidation && !isGrignard && !isNitrile && (
                        <text
                          x={132}
                          y={arrowMidY + 4}
                          textAnchor="middle"
                          fontSize={14}
                          fontWeight={500}
                          fontFamily="var(--font-sans)"
                          fill="var(--fg-muted)"
                        >
                          Acyl hydrolysis
                        </text>
                      )}
                    </g>
                  ) : (
                    <text
                      x={136}
                      y={arrowMidY + 4}
                      textAnchor="middle"
                      fontSize={14}
                      fontWeight={600}
                      fontFamily="var(--font-sans)"
                      fill="var(--caution)"
                    >
                      Blocked pathway
                    </text>
                  )}

                  {bottom ? (
                    <g opacity={lerp(0.15, 1, prodP)} transform={`translate(0, ${lerp(-8, 0, prodP)})`}>
                      <SkeletalFormula
                        graph={bottom}
                        scale={SCALE}
                        x={280}
                        y={yBottom}
                        highlightAtoms={coohHighlight}
                      />
                      <text
                        x={280}
                        y={nameBottom}
                        textAnchor="middle"
                        fontSize={16}
                        fontWeight={600}
                        fontFamily="var(--font-sans)"
                        fill="var(--fg)"
                      >
                        {outcome.bottomName}
                      </text>
                      <text
                        x={280}
                        y={carbonY}
                        textAnchor="middle"
                        fontSize={16}
                        fontFamily="var(--font-sans)"
                        fill="var(--fg)"
                      >
                        {`Carbon count ${outcome.carbon}`}
                      </text>
                      <text
                        x={280}
                        y={noteY}
                        textAnchor="middle"
                        fontSize={16}
                        fontFamily="var(--font-sans)"
                        fill="var(--fg-muted)"
                      >
                        {outcome.note}
                      </text>
                    </g>
                  ) : (
                    <g opacity={lerp(0.25, 1, prodP)}>
                      <text
                        x={280}
                        y={arrowBottom + 44}
                        textAnchor="middle"
                        fontSize={19}
                        fontWeight={600}
                        fontFamily="var(--font-sans)"
                        fill="var(--fg)"
                      >
                        No acid forms
                      </text>
                      <text
                        x={280}
                        y={arrowBottom + 70}
                        textAnchor="middle"
                        fontSize={16}
                        fontFamily="var(--font-sans)"
                        fill="var(--fg-muted)"
                      >
                        {outcome.reason}
                      </text>
                    </g>
                  )}
                </svg>
              )
            })()}
        </figure>

        <p className={styles.summary} aria-live="polite">
          {summary}
        </p>
      </div>

      <SimulationControls>
        <div className={styles.controls}>
          <div className={styles.topControls}>
            <Segmented<Mode> label="Planner mode" options={MODES} value={mode} onChange={setMode} />
            <Button variant="secondary" onClick={() => setRunTick((t) => t + 1)}>
              Run synthesis
            </Button>
          </div>
          <div className={styles.row} role="group" aria-label="Target acid">
            {TARGETS.map((t) => (
              <Button
                key={t.id}
                variant={t.id === target.id ? 'primary' : 'secondary'}
                aria-pressed={t.id === target.id}
                onClick={() => {
                  setTargetId(t.id)
                  setRouteStart(null)
                }}
              >
                {nameOf(t.smiles)}
              </Button>
            ))}
          </div>
          {mode === 'find' && routes.length > 1 && (
            <div className={styles.row} role="group" aria-label="Route">
              {routes.map((r) => (
                <Button
                  key={r.start}
                  variant={r.start === route?.start ? 'primary' : 'secondary'}
                  aria-pressed={r.start === route?.start}
                  onClick={() => setRouteStart(r.start)}
                >
                  {nameOf(startSmilesOf(r.start))}
                </Button>
              ))}
            </div>
          )}
          {mode === 'try' && (
            <div className={styles.pickers}>
              <label className={styles.field}>
                <span>Starting material</span>
                <select value={tryStart} onChange={(e) => setTryStart(e.target.value)}>
                  {STARTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {nameOf(s.smiles)}
                    </option>
                  ))}
                </select>
              </label>
              <label className={styles.field}>
                <span>Reagent</span>
                <select value={tryReagent} onChange={(e) => setTryReagent(e.target.value as ReagentId)}>
                  {REAGENTS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>
      </SimulationControls>
    </div>
  )
}
