'use client'

import { useRef, useState } from 'react'
import { Button, Segmented } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import { SkeletalFormula, drawingFrame } from '@/components/organic'
import { ROLE_TONE } from '@/components/vocab/organic6/tones'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { molecularFormula, neighbours, parseSmiles } from '@/lib/chem/molecule-parse'
import { unit8Name } from '@/lib/chem/ncert-c12-unit8-data'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import { SMath } from '@/lib/stable-math'
import {
  CHAIN_LENGTHS,
  RING_OPTIONS,
  SUBSTITUENTS,
  buildChain,
  carbonylPositions,
  locantPosition,
  substituentPositions,
  type ChainLength,
  type SubstituentKind,
} from '@/lib/chem/carbonyl-namer'
import styles from './carbonyl-namer.module.css'

type Mode = 'chain' | (typeof RING_OPTIONS)[number]['id']
type FeatureFocus = 'all' | 'chain' | 'carbonyl' | 'substituent'

const MODES: readonly { value: Mode; label: string }[] = [
  { value: 'chain', label: 'Open chain' },
  ...RING_OPTIONS.map((r) => ({ value: r.id as Mode, label: r.label })),
]

const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' }
const subscript = (f: string) => f.replace(/[0-9]/g, (d) => SUB[d])

/** One drawing scale for the whole view: the chain fits 470 units wide, and labels stay large. */
const MAX_SCALE = 70
const FIT_WIDTH = 470

/** Each atom's bonded neighbours, by index. */
function adjacency(g: MolGraph): number[][] {
  const adj: number[][] = g.atoms.map(() => [])
  for (const b of g.bonds) {
    adj[b.a].push(b.b)
    adj[b.b].push(b.a)
  }
  return adj
}

/** Ring/chain numbering for the three cyclic/aryl options, ordered for sequential reveal. */
function ringLocants(g: MolGraph, carbonylAtom: number, mode: Mode): { atom: number; label: string }[] {
  if (mode === 'methylcyclohexane' && carbonylAtom >= 0) {
    const ringC1 = neighbours(g, carbonylAtom).find((nb) => g.atoms[nb.atom].element === 'C')?.atom
    const methyl = g.atoms.findIndex(
      (a, i) => a.element === 'C' && neighbours(g, i).length === 1 && neighbours(g, i)[0].atom !== carbonylAtom,
    )
    const ringC3 = methyl >= 0 ? neighbours(g, methyl)[0]?.atom : undefined
    if (ringC1 !== undefined && ringC3 !== undefined) {
      const c1Nbrs = neighbours(g, ringC1).map((n) => n.atom)
      const c3Nbrs = neighbours(g, ringC3).map((n) => n.atom)
      const ringC2 = c1Nbrs.find((n) => c3Nbrs.includes(n))
      const out = [{ atom: ringC1, label: '1' }]
      if (ringC2 !== undefined) out.push({ atom: ringC2, label: '2' })
      out.push({ atom: ringC3, label: '3' })
      return out
    }
  }
  if (mode === 'acetophenone' && carbonylAtom >= 0) {
    const methylC = neighbours(g, carbonylAtom).find(
      (nb) => g.atoms[nb.atom].element === 'C' && neighbours(g, nb.atom).length === 1,
    )?.atom
    return methylC !== undefined
      ? [
          { atom: carbonylAtom, label: '1' },
          { atom: methylC, label: '2' },
        ]
      : [{ atom: carbonylAtom, label: '1' }]
  }
  if (mode === 'benzaldehyde' && carbonylAtom >= 0) {
    return [{ atom: carbonylAtom, label: '1' }]
  }
  return []
}

/** The carbonyl carbon and oxygen atoms: the C=O double bond. */
function carbonylBondAtoms(g: MolGraph): { c: number; o: number; bondIdx: number } {
  const bondIdx = g.bonds.findIndex((b) => b.order === 2 && (g.atoms[b.a].element === 'O' || g.atoms[b.b].element === 'O'))
  if (bondIdx < 0) return { c: -1, o: -1, bondIdx: -1 }
  const bond = g.bonds[bondIdx]
  return g.atoms[bond.a].element === 'C'
    ? { c: bond.a, o: bond.b, bondIdx }
    : { c: bond.b, o: bond.a, bondIdx }
}

/** Bond indices connecting sequential atoms along `atoms`. */
function sequentialBondIndices(g: MolGraph, atoms: readonly number[]): number[] {
  const out: number[] = []
  for (let i = 0; i < atoms.length - 1; i++) {
    const a = atoms[i]
    const b = atoms[i + 1]
    const bi = g.bonds.findIndex((bond) => (bond.a === a && bond.b === b) || (bond.a === b && bond.b === a))
    if (bi >= 0) out.push(bi)
  }
  return out
}

function sentenceFor(mode: Mode, verdict: 'aldehyde' | 'ketone', carbonyl: number, n: number): string {
  if (mode !== 'chain') {
    if (mode === 'benzaldehyde') return 'The CHO group hangs off the benzene ring. The name keeps the common name benzaldehyde.'
    if (mode === 'methylcyclohexane') return 'The CHO group sits on a ring carbon, so the ring takes the -carbaldehyde ending. That carbon is C1, and the methyl sits on C3.'
    return 'A ketone that joins a benzene ring to a methyl group takes the -phenone ending. NCERT calls it acetophenone.'
  }
  if (verdict === 'aldehyde') return `The carbonyl carbon is C1 and carries one H, so the name ends in -al. The chain of ${n} carbons is numbered from the CHO end.`
  return `The carbonyl carbon is C${carbonyl} and joins two carbon groups, so the name ends in -one. The chain is numbered so that the C=O gets the lowest number.`
}

export function CarbonylNamer({ reducedMotion = false }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [mode, setMode] = useState<Mode>('chain')
  const [n, setN] = useState<ChainLength>(4)
  const [carbonylPick, setCarbonylPick] = useState(1)
  const [subPick, setSubPick] = useState<SubstituentKind>('none')
  const [atPick, setAtPick] = useState(2)
  const [replayTick, setReplayTick] = useState(0)
  const [focus, setFocus] = useState<FeatureFocus>('all')
  const [pickedLocant, setPickedLocant] = useState<number | null>(null)

  const carbonylOptions = carbonylPositions(n)
  const carbonyl = carbonylOptions.includes(carbonylPick) ? carbonylPick : 1
  const subOptions = substituentPositions(n, carbonyl)
  const substituent: SubstituentKind = subPick !== 'none' && subOptions.length > 0 ? subPick : 'none'
  const at = substituent !== 'none' ? (subOptions.includes(atPick) ? atPick : subOptions[0]) : null

  const chain = buildChain({ n, carbonyl, substituent, at })
  const ring = RING_OPTIONS.find((r) => r.id === mode)
  const smiles = ring ? ring.smiles : chain.smiles
  const graph = parseSmiles(smiles)
  const name = ring ? unit8Name(ring.smiles) : chain.name
  const common = ring ? ring.common : chain.common
  const verdict = ring ? ring.verdict : chain.verdict
  const formula = molecularFormula(graph)
  const coPair = carbonylBondAtoms(graph)
  const carbonylAtom = ring ? coPair.c : chain.carbonylCarbon
  const carbonylOxygen = ring ? coPair.o : chain.carbonylOxygen
  const subAtom = ring ? null : chain.substituentAtom
  const sentence = sentenceFor(mode, verdict, carbonyl, n)
  const scale = Math.min(MAX_SCALE, FIT_WIDTH / drawingFrame(graph, 1).bounds.width)
  const frame = drawingFrame(graph, scale)
  const adj = adjacency(graph)
  const locants = ring ? ringLocants(graph, carbonylAtom, mode) : chain.carbons.map((atom, k) => ({ atom, label: String(k + 1) }))
  const verdictLabel = verdict === 'aldehyde' ? 'Aldehyde' : 'Ketone'
  const commonText = common ?? 'NCERT gives no common name for this one'
  const summary = `${name}. ${verdictLabel}. ${commonText}. ${sentence}`

  const playKey = `${mode}-${n}-${carbonyl}-${substituent}-${at ?? 'x'}-${replayTick}`
  const numberingProgress = useProgressPlay(playKey, reducedMotion, 1.0)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)
  const pulseWave = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  const parentAtoms = locants.map((l) => l.atom)
  const parentBonds = sequentialBondIndices(graph, parentAtoms)
  const revealedCount = reducedMotion
    ? locants.length
    : Math.max(1, Math.min(locants.length, Math.floor(segmentProgress(numberingProgress, 0.04, 0.8) * locants.length + 0.999)))

  const activeChainAtoms =
    focus === 'substituent' && subAtom !== null
      ? [subAtom]
      : focus === 'carbonyl' && carbonylAtom >= 0
        ? [carbonylAtom]
        : parentAtoms.slice(0, revealedCount)

  const activeChainBonds =
    focus === 'carbonyl' && coPair.bondIdx >= 0
      ? [coPair.bondIdx]
      : focus === 'substituent'
        ? []
        : parentBonds.slice(0, Math.max(0, revealedCount - 1))

  const cPt = carbonylAtom >= 0 ? frame.points[carbonylAtom] : null
  const oPt = carbonylOxygen >= 0 ? frame.points[carbonylOxygen] : null
  const dipoleTracer =
    cPt && oPt
      ? {
          x: lerp(cPt.x, oPt.x, 0.15 + 0.7 * cycle),
          y: lerp(cPt.y, oPt.y, 0.15 + 0.7 * cycle),
        }
      : null

  const triggerTrace = () => {
    setPickedLocant(null)
    setFocus('chain')
    setReplayTick((t) => t + 1)
  }

  return (
    <div ref={rootRef} className={styles.root} data-testid="carbonyl-namer">
      <div className={styles.layout}>
        <figure className={styles.stage}>
          <svg viewBox="0 0 560 470" role="img" aria-label={summary} className={styles.drawing} data-testid="namer-drawing">
            <text x={280} y={38} textAnchor="middle" fontSize={24} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
              {name}
            </text>
            <text x={280} y={66} textAnchor="middle" fontSize={17} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
              {common ? `Common name: ${common}` : 'No common name in NCERT for this one'}
            </text>
            <SkeletalFormula
              graph={graph}
              scale={scale}
              x={280}
              y={240}
              showLonePairs
              highlightAtoms={activeChainAtoms}
              highlightBonds={activeChainBonds}
              overlay={
                <g>
                  {cPt ? (
                    <circle
                      cx={cPt.x}
                      cy={cPt.y}
                      r={(focus === 'carbonyl' ? 0.27 : 0.2) * scale + (reducedMotion ? 0 : 2.5 * pulseWave)}
                      fill={ROLE_TONE.electrophilicCarbon}
                      fillOpacity={focus === 'carbonyl' ? 0.65 : 0.42 - (reducedMotion ? 0 : 0.1 * pulseWave)}
                    />
                  ) : null}
                  {oPt ? (
                    <circle
                      cx={oPt.x}
                      cy={oPt.y}
                      r={0.18 * scale + (reducedMotion ? 0 : 2 * pulseWave)}
                      fill="var(--delta-minus)"
                      fillOpacity={focus === 'carbonyl' ? 0.35 : 0.16 + (reducedMotion ? 0 : 0.08 * pulseWave)}
                    />
                  ) : null}
                  {!reducedMotion && dipoleTracer ? (
                    <circle cx={dipoleTracer.x} cy={dipoleTracer.y} r={3.6} fill="var(--accent)" opacity={0.85} />
                  ) : null}
                  {locants.map((l, idx) => {
                    const count = Math.max(1, locants.length)
                    const start = (idx / count) * 0.72
                    const end = Math.min(1, start + 0.28)
                    const p = reducedMotion ? 1 : smooth01(segmentProgress(numberingProgress, start, end))
                    if (p <= 0.02) return null

                    const raw = locantPosition(l.atom, frame.points, adj[l.atom])
                    // Clamp strictly inside [26, 534] x [94, 376] around (280, 240).
                    const lx = Math.max(-254, Math.min(254, raw.x))
                    const ly = Math.max(-146, Math.min(136, raw.y))
                    const isSpotlight =
                      pickedLocant === l.atom ||
                      (focus === 'carbonyl' && l.atom === carbonylAtom) ||
                      (focus === 'chain' && idx === 0)
                    const pop = reducedMotion ? 1 : lerp(0.65, 1, p)
                    const activePulse = isSpotlight && !reducedMotion ? 1 + 0.08 * pulseWave : 1

                    return (
                      <g
                        key={l.atom}
                        role="button"
                        tabIndex={0}
                        aria-label={`Highlight carbon ${l.label}`}
                        className={motionStyles.clickable}
                        opacity={p * (pickedLocant !== null && pickedLocant !== l.atom ? 0.38 : 1)}
                        transform={`translate(${lx}, ${ly}) scale(${pop * activePulse})`}
                        onClick={() => setPickedLocant((prev) => (prev === l.atom ? null : l.atom))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setPickedLocant((prev) => (prev === l.atom ? null : l.atom))
                          }
                        }}
                      >
                        {isSpotlight && (
                          <circle
                            cx={0}
                            cy={0}
                            r={12}
                            fill="var(--accent-soft)"
                            stroke="var(--accent)"
                            strokeWidth={1.5}
                          />
                        )}
                        <text
                          x={0}
                          y={0}
                          fontSize={15}
                          fontWeight={isSpotlight ? 700 : 600}
                          fontFamily="var(--font-sans)"
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={isSpotlight ? 'var(--accent)' : 'var(--fg)'}
                        >
                          {l.label}
                        </text>
                      </g>
                    )
                  })}
                </g>
              }
            />
            <text x={280} y={412} textAnchor="middle" fontSize={22} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
              {verdictLabel}
            </text>
            <text x={280} y={440} textAnchor="middle" fontSize={17} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
              {subscript(formula)}
            </text>
          </svg>
          <figcaption className={styles.caption}>
            Click any carbon number to spotlight it, or press Trace numbering to watch 1…N build.
          </figcaption>
        </figure>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <p className={styles.heading}>{name}</p>
            <Button variant="secondary" onClick={triggerTrace} className={styles.traceButton}>
              Trace numbering
            </Button>
          </div>
          <p className={styles.verdict} data-testid="namer-verdict">{verdictLabel}</p>
          <p className={styles.summary}>{sentence}</p>
          <div className={styles.focusRow} role="group" aria-label="Feature focus">
            <button
              type="button"
              className={styles.focusPill}
              aria-pressed={focus === 'all'}
              onClick={() => {
                setPickedLocant(null)
                setFocus('all')
              }}
            >
              All features
            </button>
            <button
              type="button"
              className={styles.focusPill}
              aria-pressed={focus === 'carbonyl'}
              onClick={() => {
                setPickedLocant(null)
                setFocus((f) => (f === 'carbonyl' ? 'all' : 'carbonyl'))
              }}
            >
              C=O dipole (δ⁺/δ⁻)
            </button>
            <button
              type="button"
              className={styles.focusPill}
              aria-pressed={focus === 'chain'}
              onClick={() => {
                setPickedLocant(null)
                setFocus((f) => (f === 'chain' ? 'all' : 'chain'))
              }}
            >
              Parent numbering
            </button>
            {subAtom !== null && (
              <button
                type="button"
                className={styles.focusPill}
                aria-pressed={focus === 'substituent'}
                onClick={() => {
                  setPickedLocant(null)
                  setFocus((f) => (f === 'substituent' ? 'all' : 'substituent'))
                }}
              >
                Substituent ({SUBSTITUENTS.find((s) => s.id === substituent)?.label})
              </button>
            )}
          </div>
          <p className={styles.srOnly} aria-live="polite" data-testid="namer-live">
            {summary}
          </p>
        </div>
      </div>

      <SimulationControls>
        <div className={styles.controls}>
          <Segmented
            label="Molecule"
            options={MODES}
            value={mode}
            onChange={(next) => {
              setPickedLocant(null)
              setFocus('all')
              setMode(next)
            }}
          />
          {mode === 'chain' && (
            <>
              <Segmented
                label="Chain length"
                options={CHAIN_LENGTHS.map((c) => ({ value: String(c), label: `${c} carbons` }))}
                value={String(n)}
                onChange={(v) => {
                  setPickedLocant(null)
                  setN(Number(v) as ChainLength)
                }}
              />
              <Segmented
                label="C=O position"
                options={carbonylOptions.map((p) => ({ value: String(p), label: p === 1 ? 'C1 (CHO)' : `C${p} (ketone)` }))}
                value={String(carbonyl)}
                onChange={(v) => {
                  setPickedLocant(null)
                  setCarbonylPick(Number(v))
                }}
              />
              <Segmented
                label="Substituent"
                options={SUBSTITUENTS.map((s) => ({ value: s.id, label: s.label }))}
                value={substituent}
                onChange={(v) => {
                  setPickedLocant(null)
                  setSubPick(v as SubstituentKind)
                }}
              />
              {substituent !== 'none' && (
                <Segmented
                  label="Substituent on"
                  options={subOptions.map((p) => ({ value: String(p), label: `C${p}` }))}
                  value={String(at)}
                  onChange={(v) => {
                    setPickedLocant(null)
                    setAtPick(Number(v))
                  }}
                />
              )}
            </>
          )}
        </div>
      </SimulationControls>
    </div>
  )
}
