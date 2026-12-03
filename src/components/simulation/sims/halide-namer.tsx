'use client'

import { useRef, useState } from 'react'
import { Button, Segmented, Slider, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import { SkeletalFormula, drawingFrame, freeAngle, lonePairPoint } from '@/components/organic'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import { neighbours, parseSmiles } from '@/lib/chem/molecule-parse'
import { SMath } from '@/lib/stable-math'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import { formulaUnicode, type HalogenElement } from '@/lib/chem/haloalkanes'
import type { NameStep } from '@/lib/chem/iupac-organic'
import {
  DEFAULT_HALIDE_DESIGN,
  commonName,
  designFormula,
  designName,
  designNameSteps,
  designSmiles,
  type HalideDesign,
  type HalideShape,
  type RingPattern,
} from '@/lib/chem/halide-design'
import styles from './halide-namer.module.css'

const SHAPE_OPTIONS: { value: HalideShape; label: string }[] = [
  { value: 'chain', label: 'Chain' },
  { value: 'ring', label: 'Benzene ring' },
]

const HALOGEN_OPTIONS: { value: HalogenElement; label: string }[] = [
  { value: 'F', label: 'F' },
  { value: 'Cl', label: 'Cl' },
  { value: 'Br', label: 'Br' },
  { value: 'I', label: 'I' },
]

const RING_OPTIONS: { value: RingPattern; label: string }[] = [
  { value: 'mono', label: 'None' },
  { value: 'ortho', label: 'Ortho' },
  { value: 'meta', label: 'Meta' },
  { value: 'para', label: 'Para' },
]

const STEP_LABEL: Record<NameStep['kind'], string> = {
  parent: 'Parent',
  numbering: 'Chain',
  substituent: 'Substituent',
  name: 'Name',
}

/** Largest bond length in units, so a short molecule still fills the stage. */
const MAX_FIT_SCALE = 110

/** Scale that fits the drawing in the stage: about 70 % of the width at most, and the molecule within the frame. */
function fitScale(graph: MolGraph): number {
  const f = drawingFrame(graph, 1)
  return Math.min(MAX_FIT_SCALE, (0.7 * 560) / f.bounds.width, 290 / f.bounds.height)
}

/** Indices of all halogen atoms in the parsed graph, to wash behind them. */
function halogenAtoms(graph: MolGraph, halogen: HalogenElement): number[] {
  return graph.atoms.flatMap((a, i) => (a.element === halogen ? [i] : []))
}

/** Words for the summary and the steps: "at position 2" for a locant, nothing for a parent or name step. */
function stepText(s: NameStep): string {
  return s.locant === undefined ? s.text : `${s.text} at position ${s.locant}`
}

/**
 * Reconstructs the exact IUPAC-numbered parent carbon order (1..N) from the graph and the namer's steps.
 * Uses the `numbering starts at atom K` step plus substituent locants to orient chains and rings uniquely.
 */
function orderedParentAtoms(graph: MolGraph, steps: readonly NameStep[], design: HalideDesign): number[] {
  const numStep = steps.find((s) => s.kind === 'numbering')
  const match = numStep?.text.match(/atom (\d+)/)
  const startAtom = match ? Number(match[1]) - 1 : 0
  if (startAtom < 0 || startAtom >= graph.atoms.length) return []

  const expectedLocants = steps
    .filter((s) => s.kind === 'substituent' && s.locant !== undefined)
    .map((s) => s.locant as number)
    .sort((a, b) => a - b)

  const carbonNeighbors = (idx: number) =>
    neighbours(graph, idx)
      .filter((nb) => graph.atoms[nb.atom].element === 'C')
      .map((nb) => nb.atom)

  const pathLocants = (path: readonly number[]): number[] => {
    const onPath = new Set(path)
    const locs: number[] = []
    path.forEach((cIdx, pos) => {
      for (const nb of neighbours(graph, cIdx)) {
        if (!onPath.has(nb.atom)) locs.push(pos + 1)
      }
    })
    return locs.sort((a, b) => a - b)
  }

  const sameList = (a: readonly number[], b: readonly number[]) =>
    a.length === b.length && a.every((v, i) => v === b[i])

  if (design.shape === 'ring') {
    const candidates: number[][] = []
    for (const firstStep of carbonNeighbors(startAtom)) {
      const path = [startAtom, firstStep]
      while (path.length < 6) {
        const cur = path[path.length - 1]
        const prev = path[path.length - 2]
        const next = carbonNeighbors(cur).find((n) => n !== prev)
        if (next === undefined) break
        path.push(next)
      }
      if (path.length === 6) candidates.push(path)
    }
    return candidates.find((p) => sameList(pathLocants(p), expectedLocants)) ?? candidates[0] ?? []
  }

  const targetLen = design.chain
  const candidates: number[][] = []
  const dfs = (path: number[]) => {
    if (path.length === targetLen) {
      candidates.push([...path])
      return
    }
    const cur = path[path.length - 1]
    for (const next of carbonNeighbors(cur)) {
      if (!path.includes(next)) {
        path.push(next)
        dfs(path)
        path.pop()
      }
    }
  }
  dfs([startAtom])
  return candidates.find((p) => sameList(pathLocants(p), expectedLocants)) ?? candidates[0] ?? []
}

/** Bond indices in `graph` connecting consecutive atoms of `parentAtoms` (plus ring closure if cyclic). */
function parentBondIndices(graph: MolGraph, parentAtoms: readonly number[], cyclic: boolean): number[] {
  const out: number[] = []
  for (let i = 0; i < parentAtoms.length - 1; i++) {
    const a = parentAtoms[i]
    const b = parentAtoms[i + 1]
    const bi = graph.bonds.findIndex((bond) => (bond.a === a && bond.b === b) || (bond.a === b && bond.b === a))
    if (bi >= 0) out.push(bi)
  }
  if (cyclic && parentAtoms.length >= 3) {
    const a = parentAtoms[parentAtoms.length - 1]
    const b = parentAtoms[0]
    const bi = graph.bonds.findIndex((bond) => (bond.a === a && bond.b === b) || (bond.a === b && bond.b === a))
    if (bi >= 0) out.push(bi)
  }
  return out
}

/**
 * The Halide Namer. Build a chain of 1 to 6 carbons, or a benzene ring, with one halogen (or two on
 * the ring) and an optional methyl branch. The drawing, the IUPAC name and its steps come from the
 * namer; the common name comes from the alkyl-group convention; the formula from the parsed SMILES.
 */
export function HalideNamer({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [design, setDesign] = useState<HalideDesign>(DEFAULT_HALIDE_DESIGN)
  const [replayTick, setReplayTick] = useState(0)
  const isChain = design.shape === 'chain'

  const smiles = designSmiles(design)
  const [stepSelection, setStepSelection] = useState<{ smiles: string; idx: number | null }>({
    smiles,
    idx: null,
  })
  const activeStepIdx = stepSelection.smiles === smiles ? stepSelection.idx : null

  const numberingProgress = useProgressPlay(`${smiles}-${replayTick}`, reducedMotion, 1.2)
  const pulsePhase = useAmbientCycle(isActive, reducedMotion, 2.5, 0.25)
  const pulseWave = reducedMotion ? 0 : SMath.sin(pulsePhase * Math.PI * 2)

  const graph = parseSmiles(smiles)
  const name = designName(design)
  const common = commonName(design)
  const steps = designNameSteps(design)
  const formula = designFormula(design)
  const scale = fitScale(graph)
  const frame = drawingFrame(graph, scale)

  const parentAtoms = orderedParentAtoms(graph, steps, design)
  const parentSet = new Set(parentAtoms)
  const halogens = halogenAtoms(graph, design.halogen)
  const activeStep = activeStepIdx !== null ? steps[activeStepIdx] ?? null : null

  let hlAtoms: number[] = halogens
  let hlBonds: number[] = []
  let spotlightLocants: number[] | null = null

  if (activeStep?.kind === 'parent') {
    hlAtoms = parentAtoms
    hlBonds = parentBondIndices(graph, parentAtoms, design.shape === 'ring')
  } else if (activeStep?.kind === 'numbering') {
    hlAtoms = parentAtoms.length > 0 ? [parentAtoms[0]] : halogens
  } else if (activeStep?.kind === 'substituent' && activeStep.locant !== undefined) {
    const cIdx = parentAtoms[activeStep.locant - 1]
    if (cIdx !== undefined) {
      const isMethyl = activeStep.text.includes('methyl')
      const attached = neighbours(graph, cIdx)
        .filter((nb) => !parentSet.has(nb.atom))
        .filter((nb) => (isMethyl ? graph.atoms[nb.atom].element === 'C' : graph.atoms[nb.atom].element === design.halogen))
        .map((nb) => nb.atom)
      hlAtoms = [cIdx, ...attached]
      spotlightLocants = [activeStep.locant]
    }
  } else if (activeStep?.kind === 'name') {
    const subLocs = steps
      .filter((s) => s.kind === 'substituent' && s.locant !== undefined)
      .map((s) => s.locant as number)
    const subCarbons = subLocs.map((l) => parentAtoms[l - 1]).filter((a): a is number => a !== undefined)
    hlAtoms = [...new Set([...halogens, ...subCarbons])]
    spotlightLocants = subLocs
  }

  const setShape = (shape: HalideShape) => setDesign((d) => ({ ...d, shape }))
  const setHalogen = (halogen: HalogenElement) => setDesign((d) => ({ ...d, halogen }))
  const setRing = (ringPattern: RingPattern) => setDesign((d) => ({ ...d, ringPattern }))

  /** Changing the chain keeps the halogen and the methyl on carbons that still exist. */
  const setChain = (chain: number) =>
    setDesign((d) => ({
      ...d,
      chain,
      halogenCarbon: Math.min(d.halogenCarbon, chain),
      methylCarbon: d.methylCarbon !== null && d.methylCarbon <= chain - 1 && chain >= 3 ? d.methylCarbon : null,
    }))
  const setHalogenCarbon = (halogenCarbon: number) => setDesign((d) => ({ ...d, halogenCarbon }))
  const setMethyl = (on: boolean) =>
    setDesign((d) => ({ ...d, methylCarbon: on ? d.chain - 1 : null }))
  const setMethylCarbon = (methylCarbon: number) => setDesign((d) => ({ ...d, methylCarbon }))

  const selectStepPill = (idx: number) => {
    const nextIdx = activeStepIdx === idx ? null : idx
    setStepSelection({ smiles, idx: nextIdx })
    if (nextIdx !== null && steps[nextIdx]?.kind === 'numbering') {
      setReplayTick((t) => t + 1)
    }
  }

  const traceNumbering = () => {
    setStepSelection({ smiles, idx: null })
    setReplayTick((t) => t + 1)
  }

  const summary = [
    name ? `Name: ${name}.` : 'Not named.',
    `Formula ${formula}.`,
    common ? `Common name: ${common}.` : 'No common name.',
  ].join(' ')

  return (
    <div ref={rootRef} className={styles.namer}>
      <SimulationControls>
        <div className={styles.controls}>
          <Segmented label="Shape" options={SHAPE_OPTIONS} value={design.shape} onChange={setShape} />
          <Segmented label="Halogen" options={HALOGEN_OPTIONS} value={design.halogen} onChange={setHalogen} />
          {isChain ? (
            <>
              <Slider label="Carbons in the chain" value={design.chain} min={1} max={6} step={1} onChange={setChain} />
              <Slider
                label="Halogen on carbon"
                value={design.halogenCarbon}
                min={1}
                max={design.chain}
                step={1}
                disabled={design.chain === 1}
                onChange={setHalogenCarbon}
              />
              <Toggle
                label="Methyl branch"
                checked={design.methylCarbon !== null}
                disabled={design.chain < 3}
                onChange={setMethyl}
              />
              {design.methylCarbon !== null && (
                <Slider
                  label="Methyl on carbon"
                  value={design.methylCarbon}
                  min={2}
                  max={design.chain - 1}
                  step={1}
                  onChange={setMethylCarbon}
                />
              )}
            </>
          ) : (
            <Segmented label="Second halogen" options={RING_OPTIONS} value={design.ringPattern} onChange={setRing} />
          )}
        </div>
      </SimulationControls>

      <div className={styles.layout}>
        <figure className={styles.stage}>
          <svg
            viewBox="0 0 560 340"
            role="img"
            aria-label={`Structure: ${name ?? 'not named'}`}
            className={styles.drawing}
            data-testid="halide-drawing"
          >
            <SkeletalFormula
              graph={graph}
              scale={scale}
              x={280}
              y={170}
              highlightAtoms={hlAtoms}
              highlightBonds={hlBonds}
              overlay={
                <g>
                  {parentAtoms.map((atom, i) => {
                    const locNum = i + 1
                    const n = Math.max(1, parentAtoms.length)
                    const start = (i / n) * 0.72
                    const end = Math.min(1, start + 0.28)
                    const p = reducedMotion ? 1 : smooth01(segmentProgress(numberingProgress, start, end))
                    if (p <= 0.02) return null

                    const pt = frame.points[atom]
                    const th = freeAngle(frame.points, frame.adj, atom, [])
                    const raw = lonePairPoint(pt, th, 0.56 * scale)
                    // Clamp inside [20, 540] x [20, 320] in the 560x340 viewBox (centered at 280,170).
                    const lx = Math.max(-258, Math.min(258, raw.x))
                    const ly = Math.max(-148, Math.min(148, raw.y))
                    const isSpotlight = spotlightLocants !== null && spotlightLocants.includes(locNum)
                    const isC1 = activeStep?.kind === 'numbering' && i === 0
                    const dimLocant = spotlightLocants !== null && !isSpotlight
                    const pop = reducedMotion ? 1 : lerp(0.65, 1, p)
                    const activePulse = isSpotlight || isC1 ? 1 + (reducedMotion ? 0 : 0.08 * pulseWave) : 1

                    return (
                      <g
                        key={`loc-${atom}`}
                        opacity={p * (dimLocant ? 0.32 : 1)}
                        transform={`translate(${lx}, ${ly}) scale(${pop * activePulse})`}
                      >
                        {(isSpotlight || isC1) && (
                          <circle
                            cx={0}
                            cy={0}
                            r={12}
                            fill="var(--accent-soft)"
                            stroke="var(--accent)"
                            strokeWidth={1.6}
                          />
                        )}
                        <text
                          x={0}
                          y={0}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={16}
                          fontWeight={isSpotlight || isC1 ? 700 : 600}
                          fontFamily="var(--font-sans)"
                          fill={isSpotlight || isC1 ? 'var(--accent)' : 'var(--locant)'}
                          style={{ userSelect: 'none' }}
                        >
                          {locNum}
                        </text>
                      </g>
                    )
                  })}
                </g>
              }
            />
          </svg>
          <figcaption className={styles.caption}>
            Carbons are numbered 1 to {parentAtoms.length || design.chain}. Click any naming step to spotlight it.
          </figcaption>
        </figure>

        <section className={styles.panel} aria-label="The name">
          <div className={styles.panelHeader}>
            <p className={styles.label}>IUPAC name</p>
            <Button variant="secondary" onClick={traceNumbering} className={styles.traceButton}>
              Trace numbering
            </Button>
          </div>
          <p className={styles.name} data-testid="halide-name">{name ?? 'not named by the namer'}</p>
          <p className={styles.formula}>
            Formula <span className={styles.mono}>{formulaUnicode(formula)}</span>
          </p>
          <p className={styles.common}>
            {common ? (
              <>
                Common name: <span className={styles.name2}>{common}</span>
              </>
            ) : (
              'No common name: the molecule has a branch or a shape NCERT’s alkyl-group rule does not name.'
            )}
          </p>
          <p className={styles.label}>How the namer builds it</p>
          <ol className={styles.steps} data-testid="halide-steps">
            {steps.map((s, i) => (
              <li key={`${s.kind}-${i}`}>
                <button
                  type="button"
                  className={styles.stepButton}
                  aria-pressed={activeStepIdx === i}
                  onClick={() => selectStepPill(i)}
                >
                  <span className={styles.stepKind}>{STEP_LABEL[s.kind]}</span> {stepText(s)}
                </button>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <p className={styles.srOnly} aria-live="polite" data-testid="halide-live">{summary}</p>
    </div>
  )
}
