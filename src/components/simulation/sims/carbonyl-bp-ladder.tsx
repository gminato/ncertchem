'use client'
import { useMemo, useRef, useState } from 'react'
import { Button, Slider, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import { SkeletalFormula, elementColour, skeletalFrame } from '@/components/organic'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { molecularFormula, parseSmiles } from '@/lib/chem/molecule-parse'
import { CARBONYL_BOILING_POINTS, unit8Name } from '@/lib/chem/ncert-c12-unit8-data'
import { SMath } from '@/lib/stable-math'
import {
  CHAIN_LADDER,
  SOLUBILITY_NOTES,
  WATER_CONTACT_NOTE,
  interactionsFor,
  polarSite,
} from '@/lib/chem/carbonyl-bp-model'
import styles from './carbonyl-bp-ladder.module.css'

const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' }
const subscript = (f: string) => f.replace(/[0-9]/g, (d) => SUB[d])

const BOX_SCALE = 52
const LEFT_X = 150
const RIGHT_X = 410
const BOX_Y = 124

const BP = CARBONYL_BOILING_POINTS.map((r) => r.bpK)
const DOMAIN_MIN = Math.min(...BP) - 10
const DOMAIN_MAX = Math.max(...BP) + 10
const BAR_X0 = 196
const BAR_W = 220
const LADDER_TOP = 324
const RUNG_GAP = 38
const LADDER_BASE = LADDER_TOP + (CARBONYL_BOILING_POINTS.length - 1) * RUNG_GAP
const THERM_X = 518
const THERM_TOP = 318
const THERM_BOTTOM = 492

const barEnd = (bpK: number) => BAR_X0 + ((bpK - DOMAIN_MIN) / (DOMAIN_MAX - DOMAIN_MIN)) * BAR_W
const thermY = (bpK: number) =>
  THERM_BOTTOM - ((bpK - DOMAIN_MIN) / (DOMAIN_MAX - DOMAIN_MIN)) * (THERM_BOTTOM - THERM_TOP)

/** Shorten a segment, so lines stop short of atom labels (d0 at the start, d1 at the end). */
function inset(p: [number, number], q: [number, number], d0: number, d1 = d0): [number, number, number, number] {
  const dx = q[0] - p[0]
  const dy = q[1] - p[1]
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  return [p[0] + ux * d0, p[1] + uy * d0, q[0] - ux * d1, q[1] - uy * d1]
}

export function CarbonylBpLadder({ reducedMotion = false }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [index, setIndex] = useState(3)
  const [dipoleOn, setDipoleOn] = useState(true)
  const [hBondOn, setHBondOn] = useState(true)
  const [chain, setChain] = useState(0)
  const [pulseTick, setPulseTick] = useState(0)

  const row = CARBONYL_BOILING_POINTS[index]
  const graph = useMemo(() => parseSmiles(row.smiles), [row.smiles])
  const frame = useMemo(() => skeletalFrame(graph, BOX_SCALE), [graph])
  const formula = molecularFormula(graph)
  const site = polarSite(graph)
  const attractions = interactionsFor(row.smiles)
  const hasDipole = attractions.includes('dipole–dipole')
  const hasHBond = attractions.includes('hydrogen bonding')
  // An O–H molecule is drawn from its O end on the right (the same molecule, written OCCC), so the two O atoms face each other.
  const rightSmiles = hasHBond ? 'OCCC' : row.smiles
  const rightGraph = useMemo(() => parseSmiles(rightSmiles), [rightSmiles])
  const rightFrame = useMemo(() => skeletalFrame(rightGraph, BOX_SCALE), [rightGraph])

  const tween = useTween({ bpK: row.bpK }, reducedMotion, 0.65, 'power2.out')
  const barReveal = useProgressPlay(`bp-${pulseTick}`, reducedMotion, 0.85)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.6, 0.35)
  const pulseWave = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  const pts = frame.points
  const rightPts = rightFrame.points
  const carbons = graph.atoms.flatMap((a, i) => (a.element === 'C' ? [i] : []))
  const rightCarbons = rightGraph.atoms.flatMap((a, i) => (a.element === 'C' ? [i] : []))
  const rightmostC = carbons.reduce((best, i) => (pts[i].x > pts[best].x ? i : best), carbons[0])
  const leftmostC = rightCarbons.reduce((best, i) => (rightPts[i].x < rightPts[best].x ? i : best), rightCarbons[0])
  const atLeft = (i: number): [number, number] => [LEFT_X + pts[i].x, BOX_Y + pts[i].y]
  const atRight = (i: number): [number, number] => [RIGHT_X + rightPts[i].x, BOX_Y + rightPts[i].y]

  // In an O–H molecule the van der Waals dots run under the hydrogen bond, between the lowest carbons facing each other, so the two never cross.
  const lowLeftC = carbons.reduce((best, i) => (pts[i].y > pts[best].y || (pts[i].y === pts[best].y && pts[i].x > pts[best].x) ? i : best), carbons[0])
  const lowRightC = rightCarbons.reduce((best, i) => (rightPts[i].y > rightPts[best].y || (rightPts[i].y === rightPts[best].y && rightPts[i].x < rightPts[best].x) ? i : best), rightCarbons[0])
  const shiftDown = (p: [number, number]): [number, number] => [p[0], p[1] + 22]
  const vdW = hasHBond
    ? inset(shiftDown(atLeft(lowLeftC)), shiftDown(atRight(lowRightC)), 12)
    : inset(atLeft(rightmostC), atRight(leftmostC), 12)
  const dipoleLine = site && hasDipole && dipoleOn ? inset(atLeft(site.oxygen), atRight(site.partner), 14) : null
  const leftOxygen = graph.atoms.findIndex((a) => a.element === 'O')
  const rightOxygen = rightGraph.atoms.findIndex((a) => a.element === 'O')
  const hBondSegment = hasHBond && hBondOn ? inset(atLeft(leftOxygen), atRight(rightOxygen), 26, 18) : null

  const notes: string[] = [
    'Van der Waals contacts (short dots): in every molecule.',
  ]
  if (dipoleOn) {
    notes.push(
      hasDipole
        ? 'Dipole–dipole (dashed): δ⁻ on O pulls on δ⁺ on C.'
        : 'Dipole–dipole: none, no C=O or C–O–C group.',
    )
  }
  if (hBondOn) {
    notes.push(
      hasHBond
        ? 'Hydrogen bond (dotted): O–H to the next O.'
        : 'Hydrogen bond: none, no O–H group.',
    )
  }

  const chainSmiles = CHAIN_LADDER[chain].smiles
  const chainName = unit8Name(chainSmiles)
  const solubility = SOLUBILITY_NOTES[chain]
  const summary = `${row.name} boils at ${row.bpK} K. Its strongest attraction is ${row.attraction}. Water: ${chainName}. ${solubility} ${WATER_CONTACT_NOTE}`

  // Water hydration mini-diagram geometry (420 x 118, scale = 39 so atom fontSize >= 14)
  const chainGraph = useMemo(() => parseSmiles(chainSmiles), [chainSmiles])
  const chainFrame = useMemo(() => skeletalFrame(chainGraph, 39), [chainGraph])
  const chainOIdx = chainGraph.atoms.findIndex((a) => a.element === 'O')
  const chainCenterX = 148
  const chainCenterY = 58
  const chainOx = chainCenterX + chainFrame.points[chainOIdx].x
  const chainOy = chainCenterY + chainFrame.points[chainOIdx].y
  const waterOsc = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2) * 2.2
  const waterOx = Math.min(372, chainOx + 86) - waterOsc
  const waterOy = chainOy
  const waterH1x = waterOx - 24
  const waterH1y = waterOy
  const waterH2x = waterOx + 7
  const waterH2y = waterOy - 23

  const mercuryTop = thermY(tween.bpK)

  return (
    <div ref={rootRef} className={styles.root} data-testid="carbonyl-bp-ladder">
      <div className={styles.layout}>
        <figure className={styles.stage}>
          <svg viewBox="0 0 560 540" role="img" aria-label={summary} className={styles.drawing} data-testid="carbonyl-drawing">
            <rect x={8} y={8} width={544} height={258} rx={12} fill="var(--surface)" stroke="var(--border)" />
            <text x={24} y={34} fontSize={17} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
              {`Two ${row.name.toLowerCase()} molecules`}
            </text>
            <SkeletalFormula graph={graph} scale={BOX_SCALE} x={LEFT_X} y={BOX_Y} highlightAtoms={site ? [site.oxygen] : []} />
            <SkeletalFormula graph={rightGraph} scale={BOX_SCALE} x={RIGHT_X} y={BOX_Y} highlightAtoms={site ? [site.oxygen] : []} />

            {/* Van der Waals contacts */}
            <line
              x1={vdW[0]}
              y1={vdW[1]}
              x2={vdW[2]}
              y2={vdW[3]}
              stroke="var(--fg-muted)"
              strokeWidth={2}
              strokeDasharray="2 5"
              strokeLinecap="round"
              opacity={reducedMotion ? 1 : 0.55 + 0.45 * pulseWave}
            />

            {/* Dipole–dipole attraction shimmer */}
            {dipoleLine && site && (
              <g>
                {!reducedMotion && (
                  <>
                    <circle cx={atLeft(site.oxygen)[0]} cy={atLeft(site.oxygen)[1]} r={15 + 4 * pulseWave} fill="var(--delta-minus)" fillOpacity={0.18 * pulseWave} />
                    <circle cx={atRight(site.partner)[0]} cy={atRight(site.partner)[1]} r={15 + 4 * pulseWave} fill="var(--delta-plus)" fillOpacity={0.18 * pulseWave} />
                  </>
                )}
                <line
                  x1={dipoleLine[0]}
                  y1={dipoleLine[1]}
                  x2={dipoleLine[2]}
                  y2={dipoleLine[3]}
                  stroke="var(--dipole)"
                  strokeWidth={2.5}
                  strokeDasharray="8 5"
                  strokeDashoffset={reducedMotion ? undefined : -cycle * 26}
                  opacity={reducedMotion ? 1 : 0.65 + 0.35 * pulseWave}
                />
                {!reducedMotion && (
                  <circle
                    cx={lerp(dipoleLine[0], dipoleLine[2], cycle)}
                    cy={lerp(dipoleLine[1], dipoleLine[3], cycle)}
                    r={3.5}
                    fill="var(--dipole)"
                    opacity={0.85 * SMath.sin(cycle * Math.PI)}
                  />
                )}
                <text x={atLeft(site.oxygen)[0] - 26} y={atLeft(site.oxygen)[1] - 22} fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--delta-minus)">δ⁻</text>
                <text x={atRight(site.partner)[0] + 12} y={atRight(site.partner)[1] + 36} fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--delta-plus)">δ⁺</text>
              </g>
            )}

            {/* O–H···O Hydrogen bond shimmer */}
            {hBondSegment && (
              <g>
                {!reducedMotion && (
                  <>
                    <circle cx={atLeft(leftOxygen)[0]} cy={atLeft(leftOxygen)[1]} r={16 + 4 * pulseWave} fill="var(--accent)" fillOpacity={0.2 * pulseWave} />
                    <circle cx={atRight(rightOxygen)[0]} cy={atRight(rightOxygen)[1]} r={16 + 4 * pulseWave} fill="var(--accent)" fillOpacity={0.2 * pulseWave} />
                  </>
                )}
                <line
                  x1={hBondSegment[0]}
                  y1={hBondSegment[1]}
                  x2={hBondSegment[2]}
                  y2={hBondSegment[3]}
                  stroke="var(--accent)"
                  strokeWidth={3.5}
                  strokeDasharray="0 6"
                  strokeLinecap="round"
                  opacity={reducedMotion ? 1 : 0.65 + 0.35 * pulseWave}
                />
                {!reducedMotion && (
                  <circle
                    cx={lerp(hBondSegment[0], hBondSegment[2], cycle)}
                    cy={lerp(hBondSegment[1], hBondSegment[3], cycle)}
                    r={3.6}
                    fill="var(--accent)"
                    opacity={0.85 * SMath.sin(cycle * Math.PI)}
                  />
                )}
              </g>
            )}

            {notes.map((note, i) => (
              <text key={note} x={24} y={210 + i * 22} fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
                {note}
              </text>
            ))}

            <text x={24} y={LADDER_TOP - 24} fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
              Boiling points
            </text>
            <line x1={BAR_X0} y1={LADDER_BASE + 20} x2={BAR_X0 + BAR_W} y2={LADDER_BASE + 20} stroke="var(--border)" strokeWidth={1.5} />
            <text x={BAR_X0 + BAR_W} y={LADDER_BASE + 42} textAnchor="end" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
              b.p. / K
            </text>

            {/* Vertical thermometer ladder column (GSAP tweened to selected bpK) */}
            <rect
              x={THERM_X - 5}
              y={THERM_TOP}
              width={10}
              height={THERM_BOTTOM - THERM_TOP}
              rx={5}
              fill="var(--surface)"
              stroke="var(--border-strong)"
              strokeWidth={1.4}
            />
            <rect
              x={THERM_X - 3.5}
              y={mercuryTop}
              width={7}
              height={Math.max(4, THERM_BOTTOM - mercuryTop)}
              rx={3.5}
              fill="var(--accent)"
            />
            <circle cx={THERM_X} cy={THERM_BOTTOM + 8} r={9} fill="var(--accent)" />

            {CARBONYL_BOILING_POINTS.map((r, i) => {
              const y = LADDER_BASE - i * RUNG_GAP
              const selected = i === index
              const end = barEnd(r.bpK)
              const barP = reducedMotion ? 1 : smooth01(segmentProgress(barReveal, i * 0.08, 0.55 + i * 0.08))
              const curEnd = lerp(BAR_X0 + 8, end, barP)
              return (
                <g
                  key={r.name}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${r.name}, ${r.bpK} K`}
                  className={motionStyles.clickable}
                  onClick={() => setIndex(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setIndex(i)
                    }
                  }}
                >
                  <text x={24} y={y + 5} fontSize={15} fontWeight={selected ? 700 : 400} fontFamily="var(--font-sans)" fill={selected ? 'var(--accent)' : 'var(--fg)'}>
                    {r.name}
                  </text>
                  <rect
                    x={BAR_X0}
                    y={y - 8}
                    width={Math.max(8, curEnd - BAR_X0)}
                    height={16}
                    rx={3}
                    fill={selected ? 'var(--accent)' : 'var(--fg-muted)'}
                    opacity={selected ? 0.92 : 0.35}
                  />
                  <text x={curEnd + 8} y={y + 5} fontSize={15} fontWeight={selected ? 700 : 400} fontFamily="var(--font-sans)" fill="var(--fg)">
                    {`${r.bpK} K`}
                  </text>
                </g>
              )
            })}
          </svg>
          <figcaption className={styles.caption}>
            {row.name}, {subscript(formula)}.
          </figcaption>
        </figure>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <p className={styles.heading}>Water solubility</p>
            <Button variant="secondary" onClick={() => setPulseTick((t) => t + 1)} className={styles.pulseButton}>
              Pulse attractions
            </Button>
          </div>
          <p className={styles.summary}>{chainName}: {solubility}</p>
          <p className={styles.condition}>{WATER_CONTACT_NOTE}</p>
          <svg
            viewBox="0 0 420 112"
            role="img"
            aria-label={`Water hydrogen bonding with ${chainName}`}
            className={styles.hydrationSvg}
          >
            <rect x={2} y={2} width={416} height={108} rx={10} fill="var(--surface)" stroke="var(--border)" />
            {!reducedMotion && (
              <circle
                cx={chainOx}
                cy={chainOy}
                r={12 + (10 - chain * 1.5) * cycle}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={1.6}
                opacity={(0.6 - chain * 0.08) * (1 - cycle)}
              />
            )}
            <SkeletalFormula graph={chainGraph} scale={39} x={chainCenterX} y={chainCenterY} showLonePairs />
            <line
              x1={chainOx + 18}
              y1={chainOy}
              x2={waterH1x - 10}
              y2={waterH1y}
              stroke="var(--accent)"
              strokeWidth={3}
              strokeDasharray="1 6"
              strokeLinecap="round"
              opacity={reducedMotion ? 1 : 0.65 + 0.35 * pulseWave}
            />
            <line x1={waterOx} y1={waterOy} x2={waterH1x} y2={waterH1y} stroke="var(--fg)" strokeWidth={2} />
            <line x1={waterOx} y1={waterOy} x2={waterH2x} y2={waterH2y} stroke="var(--fg)" strokeWidth={2} />
            <circle cx={waterOx} cy={waterOy} r={10} fill="var(--surface)" />
            <text x={waterOx} y={waterOy + 5} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill={elementColour('O')}>
              O
            </text>
            <circle cx={waterH1x} cy={waterH1y} r={8} fill="var(--surface)" />
            <text x={waterH1x} y={waterH1y + 5} textAnchor="middle" fontSize={14} fontFamily="var(--font-sans)" fill="var(--fg)">
              H
            </text>
            <circle cx={waterH2x} cy={waterH2y} r={8} fill="var(--surface)" />
            <text x={waterH2x} y={waterH2y + 5} textAnchor="middle" fontSize={14} fontFamily="var(--font-sans)" fill="var(--fg)">
              H
            </text>
          </svg>
          <p className={styles.srOnly} aria-live="polite" data-testid="carbonyl-live">
            {summary}
          </p>
        </div>
      </div>

      <SimulationControls>
        <div className={styles.controls}>
          <div className={styles.group} role="group" aria-label="Compound">
            {CARBONYL_BOILING_POINTS.map((r, i) => (
              <Button
                key={r.name}
                variant="secondary"
                aria-pressed={i === index}
                className={i === index ? styles.pressed : undefined}
                onClick={() => setIndex(i)}
              >
                {r.name}
              </Button>
            ))}
          </div>
          <div className={styles.group} role="group" aria-label="Attractions">
            <Toggle label="Dipole–dipole" checked={dipoleOn} onChange={setDipoleOn} />
            <Toggle label="Hydrogen bonds" checked={hBondOn} onChange={setHBondOn} />
          </div>
          <Slider
            label="Chain length"
            value={chain}
            min={0}
            max={CHAIN_LADDER.length - 1}
            step={1}
            format={(v) => unit8Name(CHAIN_LADDER[v].smiles)}
            onChange={setChain}
          />
        </div>
      </SimulationControls>
    </div>
  )
}
