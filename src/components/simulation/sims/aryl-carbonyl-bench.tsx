'use client'

import { useMemo, useRef, useState } from 'react'
import { Button } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  ReactionScheme,
  layoutReactionScheme,
  reactionSchemeSize,
  type SchemeArrow,
  type SchemePath,
  type SchemeSpecies,
} from '@/components/organic'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { SMath } from '@/lib/stable-math'
import {
  STARTS,
  displayName,
  outcomeLine,
  routeFor,
  routesFrom,
  type ReagentId,
  type Route,
  type StartId,
} from '@/lib/chem/aryl-carbonyl-bench'
import styles from './aryl-carbonyl-bench.module.css'

const SCHEME_WIDTH = 520
const OFFSET_X = 20
const OFFSET_Y = 28

/** The drawn route: start, arrow, intermediate (when NCERT names one), arrow, product. */
function sequenceFor(route: Route): SchemePath {
  const start = STARTS.find((s) => s.id === route.start)
  if (!start) throw new Error(`Unknown starting material: ${route.start}`)
  const startSpecies: SchemeSpecies = { formula: parseSmiles(start.smiles) }
  const productSpecies: SchemeSpecies = { formula: parseSmiles(route.product), tag: route.outcome === 'acid' ? 'acid' : route.outcome }
  const path: (readonly SchemeSpecies[] | SchemeArrow)[] = [[startSpecies], route.arrows[0]]
  if (route.intermediate) {
    const mid = route.intermediate
    const midSpecies: SchemeSpecies =
      mid.kind === 'molecule' ? { formula: parseSmiles(mid.smiles), tag: 'intermediate' } : { formula: mid.label, tag: 'intermediate' }
    path.push([midSpecies], route.arrows[1])
  }
  path.push([productSpecies])
  return path
}

function intermediateLine(route: Route): string | null {
  const mid = route.intermediate
  if (!mid) return null
  if (mid.kind === 'molecule') return `Intermediate: ${mid.name}.`
  return `Intermediate: ${mid.label}. NCERT gives it no formula.`
}

export function ArylCarbonylBench({ reducedMotion = false }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [start, setStart] = useState<StartId>('toluene')
  const [reagent, setReagent] = useState<ReagentId>('etard')
  const [replayTick, setReplayTick] = useState(0)

  const route = routeFor(start, reagent)
  const sequence = useMemo(() => sequenceFor(route), [route])
  const size = reactionSchemeSize(sequence, SCHEME_WIDTH)
  const layout = useMemo(() => layoutReactionScheme(sequence, SCHEME_WIDTH), [sequence])
  const vbH = Math.max(176, size.height + OFFSET_Y + 34)

  const progress = useProgressPlay(`${start}-${route.reagent}-${replayTick}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)
  const pulseWave = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  const arrowItems = layout.items.filter((it) => it.kind === 'arrow')
  const speciesItems = layout.items.filter((it) => it.kind === 'species')
  const startItem = speciesItems[0]
  const midItem = route.intermediate ? speciesItems[1] : undefined
  const productItem = speciesItems[speciesItems.length - 1]

  const startName = displayName(STARTS.find((s) => s.id === route.start)?.smiles ?? '')
  const answer = outcomeLine(route)
  const mid = intermediateLine(route)
  const summary = `${startName}, ${route.label}. ${answer}`

  function chooseStart(next: StartId) {
    setStart(next)
    setReagent(routesFrom(next)[0].reagent)
  }

  const precipP = smooth01(segmentProgress(progress, 0.32, 0.72))

  return (
    <div ref={rootRef} className={styles.root} data-testid="aryl-carbonyl-bench">
      <figure className={styles.stage}>
        <svg viewBox={`0 0 560 ${vbH}`} role="img" aria-label={summary} className={styles.drawing}>
          {/* Catalyst / reagent shimmer halos behind arrows */}
          {!reducedMotion &&
            arrowItems.map((arr, ai) => {
              const acx = OFFSET_X + arr.x + arr.width / 2
              const acy = OFFSET_Y + arr.y
              return (
                <ellipse
                  key={`cat-${ai}`}
                  cx={acx}
                  cy={Math.max(18, acy - 20)}
                  rx={Math.max(38, arr.width * 0.44)}
                  ry={14}
                  fill="var(--accent)"
                  fillOpacity={0.14 * pulseWave * progress}
                />
              )
            })}

          {/* Étard chromium complex precipitation & settling granules */}
          {route.reagent === 'etard' && midItem && precipP > 0.05 && (
            <g opacity={precipP}>
              <ellipse
                cx={OFFSET_X + midItem.x + midItem.width / 2}
                cy={Math.min(vbH - 16, OFFSET_Y + midItem.y + 28)}
                rx={Math.min(72, midItem.width * 0.46)}
                ry={9}
                fill="var(--ox, #b45309)"
                fillOpacity={0.22 + (reducedMotion ? 0 : 0.1 * pulseWave)}
              />
              {[-24, -8, 8, 24].map((dx, gi) => {
                const fall = reducedMotion ? 1 : (cycle + gi * 0.25) % 1
                const gy = OFFSET_Y + midItem.y + 14 + lerp(0, 14, fall)
                return (
                  <circle
                    key={`cr-${gi}`}
                    cx={OFFSET_X + midItem.x + midItem.width / 2 + dx}
                    cy={Math.min(vbH - 12, gy)}
                    r={2.8}
                    fill="var(--ox, #b45309)"
                    opacity={reducedMotion ? 0.65 : 0.8 * SMath.sin(fall * Math.PI)}
                  />
                )
              })}
            </g>
          )}

          {/* Friedel–Crafts benzene π-ring activation aura */}
          {route.reagent === 'friedelCrafts' && startItem && (
            <circle
              cx={OFFSET_X + startItem.x + startItem.width / 2}
              cy={OFFSET_Y + startItem.y}
              r={24 + (reducedMotion ? 0 : 4 * pulseWave)}
              fill="var(--accent)"
              fillOpacity={0.14 + (reducedMotion ? 0 : 0.1 * pulseWave)}
            />
          )}

          <ReactionScheme sequence={sequence} maxWidth={SCHEME_WIDTH} x={OFFSET_X} y={OFFSET_Y} progress={progress} />

          {/* Staggered quadPoint tracers across arrows */}
          {!reducedMotion &&
            arrowItems.map((arr, ai) => {
              const threshold = 0.28 + ai * 0.34
              if (progress < threshold) return null
              const ax0 = OFFSET_X + arr.x + 6
              const ax1 = OFFSET_X + arr.x + arr.width - 8
              const ay = OFFSET_Y + arr.y
              const acx = (ax0 + ax1) / 2
              return [0, 0.34, 0.68].map((off, ti) => {
                const t = (cycle + off) % 1
                const pt = quadPoint(
                  { x: ax0, y: ay },
                  { x: acx, y: Math.max(10, ay - 26) },
                  { x: ax1, y: ay },
                  t,
                )
                return (
                  <circle
                    key={`tr-${ai}-${ti}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={ti === 0 ? 4 : 3.2}
                    fill="var(--accent)"
                    opacity={0.85 * SMath.sin(t * Math.PI)}
                  />
                )
              })
            })}

          {/* Friedel–Crafts ring-attack arc / Gattermann–Koch CO/HCl insertion arc */}
          {!reducedMotion &&
            (route.reagent === 'friedelCrafts' || route.reagent === 'gattermanKoch') &&
            startItem &&
            arrowItems[0] &&
            productItem &&
            progress > 0.4 &&
            [0, 0.48].map((off, fi) => {
              const t = (cycle + off) % 1
              const p0 = {
                x: OFFSET_X + startItem.x + startItem.width * 0.72,
                y: OFFSET_Y + startItem.y - 8,
              }
              const p1 = {
                x: OFFSET_X + arrowItems[0].x + arrowItems[0].width * 0.5,
                y: Math.max(10, OFFSET_Y + arrowItems[0].y - 46),
              }
              const p2 = {
                x: OFFSET_X + productItem.x + productItem.width * 0.45,
                y: OFFSET_Y + productItem.y - 12,
              }
              const pt = quadPoint(p0, p1, p2, t)
              return (
                <circle
                  key={`ring-${fi}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={4}
                  fill="var(--accent)"
                  opacity={0.9 * SMath.sin(t * Math.PI)}
                />
              )
            })}
        </svg>
      </figure>

      <div className={styles.output}>
        <div className={styles.outputHeader}>
          <p className={styles.summary} aria-live="polite">
            {answer}
          </p>
          <Button variant="secondary" onClick={() => setReplayTick((t) => t + 1)} className={styles.runButton}>
            Run synthesis
          </Button>
        </div>
        <p className={styles.note}>{route.note}</p>
        {mid ? <p className={styles.note}>{mid}</p> : null}
      </div>

      <SimulationControls>
        <div className={styles.controls}>
          <div role="group" aria-label="Starting material" className={styles.group}>
            {STARTS.map((s) => (
              <Button
                key={s.id}
                variant={s.id === start ? 'primary' : 'secondary'}
                aria-pressed={s.id === start}
                onClick={() => chooseStart(s.id)}
              >
                {s.label}
              </Button>
            ))}
          </div>
          <div role="group" aria-label="Reagent set" className={styles.group}>
            {routesFrom(start).map((r) => (
              <Button
                key={r.reagent}
                variant={r.reagent === route.reagent ? 'primary' : 'secondary'}
                aria-pressed={r.reagent === route.reagent}
                onClick={() => setReagent(r.reagent)}
              >
                {r.label}
              </Button>
            ))}
          </div>
        </div>
      </SimulationControls>
    </div>
  )
}
