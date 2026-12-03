'use client'

import { useRef, useState } from 'react'
import { Button, Segmented, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import { MoleculeDiagram } from '@/components/animations/c12-unit7/nomenclature/MoleculeDiagram'
import {
  ALCOHOL_PRESETS,
  getAlcoholNomenclature,
  getEtherPairNomenclature,
  getPhenolNomenclature,
  getSpecialEtherNomenclature,
  type AlcoholPresetId,
  type EtherLeftGroup,
  type EtherRightGroup,
  type EtherSpecialPreset,
  type IupacToken,
  type NomenclatureEntry,
  type PhenolSubstituent,
  type RingPosition,
  type StructureSpec,
} from '@/lib/chem/c12-u7-s2-nomenclature'
import { SMath } from '@/lib/stable-math'
import styles from './oxygen-group-namer.module.css'

type Family = 'alcohols' | 'phenols' | 'ethers'

const FAMILY_OPTIONS: { value: Family; label: string }[] = [
  { value: 'alcohols', label: 'Alcohols' },
  { value: 'phenols', label: 'Phenols' },
  { value: 'ethers', label: 'Ethers' },
]

const PHENOL_SUB_OPTIONS: { value: PhenolSubstituent; label: string }[] = [
  { value: 'none', label: 'None (Phenol)' },
  { value: 'methyl', label: 'Methyl (Cresol)' },
  { value: 'hydroxyl', label: 'Hydroxyl (Benzenediol)' },
]

const RING_POS_OPTIONS: { value: RingPosition; label: string }[] = [
  { value: 'ortho', label: '1,2 (ortho)' },
  { value: 'meta', label: '1,3 (meta)' },
  { value: 'para', label: '1,4 (para)' },
]

const ETHER_LEFT_OPTIONS: { value: EtherLeftGroup; label: string }[] = [
  { value: 'methyl', label: 'Methyl' },
  { value: 'ethyl', label: 'Ethyl' },
  { value: 'isopropyl', label: 'Isopropyl' },
  { value: 'phenyl', label: 'Phenyl' },
]

const ETHER_RIGHT_OPTIONS: { value: EtherRightGroup; label: string }[] = [
  { value: 'methyl', label: 'Methyl' },
  { value: 'ethyl', label: 'Ethyl' },
  { value: 'propyl', label: 'n-Propyl' },
  { value: 'isopentyl', label: 'Isopentyl' },
  { value: 'heptyl', label: 'Heptyl' },
  { value: 'phenyl', label: 'Phenyl' },
]

const ETHER_SPECIAL_PRESETS: { id: EtherSpecialPreset; label: string }[] = [
  { id: '1,2-dimethoxyethane', label: '1,2-Dimethoxyethane' },
  { id: '2-ethoxy-1,1-dimethylcyclohexane', label: '2-Ethoxy-1,1-dimethylcyclohexane' },
]

interface DiagramLayout {
  points: Map<string, { x: number; y: number }>
  locants: { id: string; locant: number; bx: number; by: number }[]
}

function computeDiagramLayout(
  structure: StructureSpec,
  cx: number,
  cy: number,
  maxWidth: number,
  maxHeight: number,
  maxScale: number,
  showNumbering: boolean
): DiagramLayout {
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity

  for (const a of structure.atoms) {
    const padX = a.label ? 0.82 : showNumbering && a.locant !== undefined ? 0.78 : 0.35
    const padY = a.label ? 0.68 : showNumbering && a.locant !== undefined ? 0.78 : 0.35
    minX = Math.min(minX, a.x - padX)
    maxX = Math.max(maxX, a.x + padX)
    minY = Math.min(minY, a.y - padY)
    maxY = Math.max(maxY, a.y + padY)
  }

  const spanX = Math.max(1.4, maxX - minX)
  const spanY = Math.max(1.1, maxY - minY)
  const scale = Math.max(16, Math.min(maxScale, maxWidth / spanX, maxHeight / spanY))
  const midX = (minX + maxX) / 2
  const midY = (minY + maxY) / 2

  const points = new Map<string, { x: number; y: number }>()
  const locants: DiagramLayout['locants'] = []

  for (const a of structure.atoms) {
    const px = cx + (a.x - midX) * scale
    const py = cy + (a.y - midY) * scale
    points.set(a.id, { x: px, y: py })
    if (showNumbering && a.locant !== undefined) {
      const angleRad = ((a.locantAngle ?? -90) * Math.PI) / 180
      const offset = a.label ? Math.max(24, scale * 0.52) : Math.max(20, scale * 0.42)
      locants.push({
        id: a.id,
        locant: a.locant,
        bx: px + offset * SMath.cos(angleRad),
        by: py + offset * SMath.sin(angleRad),
      })
    }
  }

  locants.sort((a, b) => a.locant - b.locant)
  return { points, locants }
}

function tokenClass(kind: IupacToken['kind']): string {
  switch (kind) {
    case 'locant':
      return styles.tokLocant
    case 'substituent':
      return styles.tokSubstituent
    case 'parent':
      return styles.tokParent
    case 'suffix':
      return styles.tokSuffix
    case 'punctuation':
      return styles.tokPunctuation
  }
}

export function OxygenGroupNamer({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [family, setFamily] = useState<Family>('alcohols')
  const [showNumbering, setShowNumbering] = useState(true)
  const [traceTick, setTraceTick] = useState(0)

  // Alcohols state
  const [alcoholId, setAlcoholId] = useState<AlcoholPresetId>('2-methylpropan-1-ol')

  // Phenols state
  const [phenolSub, setPhenolSub] = useState<PhenolSubstituent>('methyl')
  const [ringPos, setRingPos] = useState<RingPosition>('ortho')

  // Ethers state
  const [etherLeft, setEtherLeft] = useState<EtherLeftGroup>('phenyl')
  const [etherRight, setEtherRight] = useState<EtherRightGroup>('heptyl')
  const [etherSpecial, setEtherSpecial] = useState<EtherSpecialPreset | null>(null)

  const entry: NomenclatureEntry =
    family === 'alcohols'
      ? getAlcoholNomenclature(alcoholId)
      : family === 'phenols'
        ? getPhenolNomenclature(phenolSub, ringPos)
        : etherSpecial
          ? getSpecialEtherNomenclature(etherSpecial)
          : getEtherPairNomenclature(etherLeft, etherRight)

  const [stepFocus, setStepFocus] = useState<{ entryId: string; idx: number | null }>({
    entryId: entry.id,
    idx: null,
  })
  const activeStepIdx = stepFocus.entryId === entry.id ? stepFocus.idx : null

  const play = useProgressPlay(`${entry.id}-${showNumbering}-${traceTick}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)
  const pulseWave = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2)

  const layout = computeDiagramLayout(entry.structure, 260, 170, 456, 276, 62, showNumbering)
  const locantCount = layout.locants.length
  const locantStagger = locantCount > 1 ? 0.42 / (locantCount - 1) : 0
  const tokenCount = entry.iupacTokens.length
  const tokenStagger = tokenCount > 1 ? 0.35 / (tokenCount - 1) : 0

  const commonText = entry.commonName
    ? entry.commonAlt
      ? `${entry.commonName} (${entry.commonAlt})`
      : entry.commonName
    : 'None listed'

  const iupacText = entry.iupacAlt ? `${entry.iupacName} (${entry.iupacAlt})` : entry.iupacName

  const summary = [
    `IUPAC name: ${iupacText}.`,
    `Common name: ${commonText}.`,
    `Formula: ${entry.condensedFormula} (${entry.molecularFormula}).`,
    `Rule: ${entry.parentRuleBadge}.`,
  ].join(' ')

  const selectLeftEther = (val: EtherLeftGroup) => {
    setEtherSpecial(null)
    if (val === 'phenyl' && etherRight === 'phenyl') {
      setEtherRight('methyl')
    }
    setEtherLeft(val)
  }

  const selectRightEther = (val: EtherRightGroup) => {
    setEtherSpecial(null)
    if (val === 'phenyl' && etherLeft === 'phenyl') {
      setEtherLeft('methyl')
    }
    setEtherRight(val)
  }

  const handleTraceNumbering = () => {
    setShowNumbering(true)
    setTraceTick((t) => t + 1)
    setStepFocus({ entryId: entry.id, idx: 1 })
  }

  const toggleStep = (idx: number) => {
    const next = activeStepIdx === idx ? null : idx
    setStepFocus({ entryId: entry.id, idx: next })
    if (next === 1) {
      setShowNumbering(true)
      setTraceTick((t) => t + 1)
    }
  }

  return (
    <div ref={rootRef} className={styles.namer} data-testid="oxygen-group-namer">
      <SimulationControls>
        <div className={styles.controls}>
          <div className={styles.topBar}>
            <Segmented
              label="Compound family"
              options={FAMILY_OPTIONS}
              value={family}
              onChange={setFamily}
            />
            <div className={styles.topActions}>
              <Toggle
                label="Show carbon numbering"
                checked={showNumbering}
                onChange={setShowNumbering}
              />
              <Button variant="secondary" className={styles.traceBtn} onClick={handleTraceNumbering}>
                Trace numbering
              </Button>
            </div>
          </div>

          {family === 'alcohols' && (
            <div className={styles.groupField}>
              <span className={styles.groupLabel}>Carbon skeleton preset</span>
              <div role="group" aria-label="Carbon skeleton" className={styles.buttonRow}>
                {ALCOHOL_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={alcoholId === preset.id}
                    className={styles.presetBtn}
                    onClick={() => setAlcoholId(preset.id)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {family === 'phenols' && (
            <div className={styles.etherSelectors}>
              <div className={styles.groupField}>
                <span className={styles.groupLabel}>Second substituent</span>
                <div role="radiogroup" aria-label="Second substituent" className={styles.radioStrip}>
                  {PHENOL_SUB_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={phenolSub === opt.value}
                      className={styles.radioStripBtn}
                      onClick={() => setPhenolSub(opt.value)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.groupField}>
                <span className={styles.groupLabel}>Ring position</span>
                <div role="radiogroup" aria-label="Ring position" className={styles.radioStrip}>
                  {RING_POS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={ringPos === opt.value}
                      disabled={phenolSub === 'none'}
                      className={styles.radioStripBtn}
                      onClick={() => setRingPos(opt.value)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {family === 'ethers' && (
            <>
              <div className={styles.etherSelectors}>
                <div className={styles.groupField}>
                  <span className={styles.groupLabel}>Left group R1</span>
                  <div role="radiogroup" aria-label="Left group R1" className={styles.radioStrip}>
                    {ETHER_LEFT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={etherSpecial === null && etherLeft === opt.value}
                        disabled={opt.value === 'phenyl' && etherRight === 'phenyl' && etherSpecial === null}
                        className={styles.radioStripBtn}
                        onClick={() => selectLeftEther(opt.value)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.groupField}>
                  <span className={styles.groupLabel}>Right group R2</span>
                  <div role="radiogroup" aria-label="Right group R2" className={styles.radioStrip}>
                    {ETHER_RIGHT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={etherSpecial === null && etherRight === opt.value}
                        disabled={opt.value === 'phenyl' && etherLeft === 'phenyl' && etherSpecial === null}
                        className={styles.radioStripBtn}
                        onClick={() => selectRightEther(opt.value)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.groupField}>
                <span className={styles.groupLabel}>Special Table 7.2 presets</span>
                <div role="group" aria-label="Special ether presets" className={styles.buttonRow}>
                  {ETHER_SPECIAL_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={etherSpecial === preset.id}
                      className={styles.presetBtn}
                      onClick={() => setEtherSpecial(preset.id)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </SimulationControls>

      <div className={styles.layout}>
        <figure className={styles.stage}>
          <svg
            viewBox="0 0 520 340"
            role="img"
            aria-label={`Structure of ${entry.iupacName}`}
            className={styles.drawing}
            data-testid="oxygen-drawing"
          >
            {/* Interactive step-pill feature spotlights & ambient oxygen pulse */}
            {entry.structure.atoms.map((a) => {
              const pt = layout.points.get(a.id)
              if (!pt) return null

              if (activeStepIdx === 0 && a.role === 'parent') {
                return (
                  <circle
                    key={`spot-par-${a.id}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={14 + (reducedMotion ? 0 : 2 * pulseWave)}
                    fill="var(--accent)"
                    fillOpacity={0.14}
                    stroke="var(--accent)"
                    strokeWidth={2}
                  />
                )
              }

              if (activeStepIdx === 1 && a.locant !== undefined) {
                return (
                  <circle
                    key={`spot-num-${a.id}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={a.locant === 1 ? 15 + (reducedMotion ? 0 : 2.2 * pulseWave) : 12}
                    fill="var(--accent)"
                    fillOpacity={a.locant === 1 ? 0.16 : 0.08}
                    stroke="var(--accent)"
                    strokeWidth={a.locant === 1 ? 2.2 : 1.5}
                  />
                )
              }

              if (activeStepIdx === 2 && (a.role === 'functional' || a.role === 'branch')) {
                const tone = a.role === 'functional' ? 'var(--atom-o)' : 'var(--fwd)'
                return (
                  <circle
                    key={`spot-asm-${a.id}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={15 + (reducedMotion ? 0 : 2.2 * pulseWave)}
                    fill={tone}
                    fillOpacity={0.15}
                    stroke={tone}
                    strokeWidth={2}
                  />
                )
              }

              if (activeStepIdx === null && !reducedMotion && a.role === 'functional') {
                return (
                  <circle
                    key={`amb-o-${a.id}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={15 + 2.4 * pulseWave}
                    fill="var(--atom-o)"
                    fillOpacity={0.11}
                    stroke="var(--atom-o)"
                    strokeWidth={1.6}
                    strokeOpacity={0.55 - 0.18 * pulseWave}
                  />
                )
              }

              return null
            })}

            <MoleculeDiagram
              structure={entry.structure}
              cx={260}
              cy={170}
              maxWidth={456}
              maxHeight={276}
              maxScale={62}
              showNumbering={showNumbering}
            />

            {/* Sequential locant numbering reveal (1..N) */}
            {showNumbering &&
              !reducedMotion &&
              layout.locants.map((loc, i) => {
                const revealP = smooth01(segmentProgress(play, 0.1 + i * locantStagger, 0.34 + i * locantStagger))
                return (
                  <g key={`seq-loc-${loc.id}`}>
                    {revealP < 0.999 && (
                      <circle
                        cx={loc.bx}
                        cy={loc.by}
                        r={13.5}
                        fill="var(--surface)"
                        opacity={1 - revealP}
                      />
                    )}
                    {revealP > 0.02 && revealP < 0.98 && (
                      <circle
                        cx={loc.bx}
                        cy={loc.by}
                        r={lerp(19, 11.5, revealP)}
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth={2.2}
                        opacity={SMath.sin(revealP * Math.PI)}
                      />
                    )}
                  </g>
                )
              })}
          </svg>
          <figcaption className={styles.caption}>
            <span className={styles.legendItem}>
              <span className={styles.swatchParent} aria-hidden="true" />
              Parent skeleton
            </span>
            <span className={styles.legendItem}>
              <span className={styles.swatchFunctional} aria-hidden="true" />
              Functional oxygen (-OH / -O-)
            </span>
            <span className={styles.legendItem}>
              <span className={styles.swatchBranch} aria-hidden="true" />
              Substituent / alkyl branch
            </span>
          </figcaption>
        </figure>

        <section className={styles.panel} aria-label="Nomenclature derivation">
          <div className={styles.ruleBadge} data-testid="parent-rule-badge">
            {entry.parentRuleBadge}
          </div>

          <div>
            <p className={styles.sectionLabel}>IUPAC name</p>
            <p className={styles.iupacName} data-testid="iupac-name">
              {entry.iupacTokens.map((tok, i) => {
                const tokP = reducedMotion
                  ? 1
                  : smooth01(segmentProgress(play, 0.18 + i * tokenStagger, 0.52 + i * tokenStagger))
                return (
                  <span
                    key={`${tok.kind}-${i}`}
                    className={tokenClass(tok.kind)}
                    style={reducedMotion ? undefined : { opacity: 0.25 + 0.75 * tokP }}
                  >
                    {tok.text}
                  </span>
                )
              })}
              {entry.iupacAlt ? <span className={styles.iupacAlt}> ({entry.iupacAlt})</span> : null}
            </p>
            <div className={styles.tokenKey} aria-hidden="true">
              <span className={styles.tokLocant}>Locant</span>
              <span className={styles.tokSubstituent}>Substituent</span>
              <span className={styles.tokParent}>Parent</span>
              <span className={styles.tokSuffix}>Suffix</span>
            </div>
          </div>

          <div className={styles.metaGrid}>
            <p className={styles.metaRow}>
              <span className={styles.metaKey}>Formula: </span>
              <span className={styles.mono} data-testid="condensed-formula">
                {entry.condensedFormula}
              </span>{' '}
              ({entry.molecularFormula})
            </p>
            <p className={styles.metaRow} data-testid="common-name">
              <span className={styles.metaKey}>Common name: </span>
              {commonText}
            </p>
          </div>

          <div>
            <p className={styles.sectionLabel}>Step-by-step rule derivation (click to spotlight)</p>
            <ol className={styles.steps} data-testid="derivation-steps">
              {entry.steps.map((stepText, idx) => {
                const stepP = reducedMotion
                  ? 1
                  : smooth01(segmentProgress(play, 0.14 + idx * 0.18, 0.48 + idx * 0.18))
                return (
                  <li key={idx} style={reducedMotion ? undefined : { opacity: 0.3 + 0.7 * stepP }}>
                    <button
                      type="button"
                      className={styles.stepPill}
                      aria-pressed={activeStepIdx === idx}
                      onClick={() => toggleStep(idx)}
                    >
                      {stepText}
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        </section>
      </div>

      <p className={styles.srOnly} aria-live="polite" data-testid="namer-live">
        {summary}
      </p>
    </div>
  )
}
