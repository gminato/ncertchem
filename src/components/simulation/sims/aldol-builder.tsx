'use client'

import { useMemo, useRef, useState } from 'react'
import { Button, Segmented } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import { CurvedArrow, SkeletalFormula } from '@/components/organic'
import { ROLE_TONE } from '@/components/vocab/organic6'
import { molecularFormula, parseSmiles } from '@/lib/chem/molecule-parse'
import { unit8Name } from '@/lib/chem/ncert-c12-unit8-data'
import {
  FIRST_PARTNERS,
  SECOND_PARTNERS,
  aldolGrid,
  canAldol,
  gridCells,
  partner,
  type PartnerId,
} from '@/lib/chem/aldol-model'
import { SMath } from '@/lib/stable-math'
import styles from './aldol-builder.module.css'

const LABEL: Readonly<Record<PartnerId, string>> = {
  ethanal: 'Ethanal',
  propanal: 'Propanal',
  methylpropanal: '2-Methylpropanal',
  acetone: 'Acetone',
  benzaldehyde: 'Benzaldehyde',
}

const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' }
const subscript = (f: string) => f.replace(/[0-9]/g, (d) => SUB[d])

/** One drawing scale and one card size for every molecule, so labels stay at 14 px or more. */
const SCALE = 44
const CARD_W = 300
const CARD_H = 240

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many)
const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

function Molecule({
  smiles,
  alphaAtoms,
  caption,
  name,
  badge,
  highlightCross = false,
  selected = false,
  onSelect,
}: {
  smiles: string
  alphaAtoms?: readonly number[]
  caption: string
  name: string
  badge?: string
  highlightCross?: boolean
  selected?: boolean
  onSelect?: () => void
}) {
  const graph = useMemo(() => parseSmiles(smiles), [smiles])
  const formula = molecularFormula(graph)
  return (
    <figure
      className={`${styles.card} ${highlightCross ? styles.cardCross : ''} ${selected ? styles.cardSelected : ''} ${onSelect ? styles.cardClickable : ''}`}
      onClick={onSelect}
    >
      <svg viewBox={`0 0 ${CARD_W} ${CARD_H}`} role="img" aria-label={`${name}, ${formula}. ${caption}`} className={styles.drawing}>
        <SkeletalFormula graph={graph} scale={SCALE} x={CARD_W / 2} y={CARD_H / 2} highlightAtoms={alphaAtoms ?? []} />
      </svg>
      <figcaption className={styles.caption}>
        <div className={styles.nameRow}>
          <span className={styles.name}>{name}</span>
          {badge ? (
            <span className={`${styles.badge} ${highlightCross ? styles.badgeCross : ''}`}>{badge}</span>
          ) : null}
        </div>
        <span className={styles.formula}>{subscript(formula)}</span>
        <span className={styles.note}>{caption}</span>
      </figcaption>
    </figure>
  )
}

export function AldolBuilder({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [first, setFirst] = useState<PartnerId>('propanal')
  const [second, setSecond] = useState<PartnerId | null>(null)
  const [pickedKey, setPickedKey] = useState<string | null>(null)
  const [replayTick, setReplayTick] = useState(0)

  const validSecond = SECOND_PARTNERS[first] ?? []
  const activeSecond = second && validSecond.includes(second) ? second : null
  const grid = useMemo(() => aldolGrid(first, activeSecond), [first, activeSecond])
  const cells = useMemo(() => gridCells(grid), [grid])
  const condensing = cells.filter((c) => c.cell.condensed)

  const activeCell =
    cells.find((c) => `${c.donor}>${c.acceptor}` === pickedKey) ?? cells[0]
  const activeKey = activeCell ? `${activeCell.donor}>${activeCell.acceptor}` : ''

  const play = useProgressPlay(`${first}-${activeSecond ?? 'none'}-${activeKey}-${replayTick}`, reducedMotion, 1.35)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)
  const pulse = 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  const firstName = unit8Name(partner(first).smiles)
  const secondName = activeSecond ? unit8Name(partner(activeSecond).smiles) : ''
  const firstH = partner(first).alphaHydrogens
  const aldolWord = plural(cells.length, 'product forms', 'products form')
  const summary = activeSecond
    ? grid.inert.length
      ? `${cap(secondName)} has no α-hydrogen, so it cannot form a carbanion. ${cells.length} aldol ${aldolWord}, and ${condensing.length} ${plural(condensing.length, 'loses', 'lose')} water on heating.`
      : `${cells.length} aldol products form, and ${condensing.length} ${plural(condensing.length, 'loses', 'lose')} water on heating.`
    : condensing.length
      ? `${cap(firstName)} has ${firstH} ${plural(firstH, 'α-hydrogen', 'α-hydrogens')} and forms an aldol. On heating it loses water.`
      : `${cap(firstName)} has ${firstH} ${plural(firstH, 'α-hydrogen', 'α-hydrogens')} and forms an aldol, which cannot lose water on heating.`

  // Mechanism pipeline animation timings
  const p1 = smooth01(segmentProgress(play, 0, 0.32))
  const p2 = smooth01(segmentProgress(play, 0.22, 0.55))
  const p3 = smooth01(segmentProgress(play, 0.45, 0.78))
  const p4 = smooth01(segmentProgress(play, 0.68, 1))

  const donorLabel = activeCell ? unit8Name(partner(activeCell.donor).smiles) : firstName
  const acceptorLabel = activeCell ? unit8Name(partner(activeCell.acceptor).smiles) : firstName
  const isCrossActive = activeCell ? activeCell.donor !== activeCell.acceptor : false
  const canDehydrate = Boolean(activeCell?.cell.condensed)

  const ccStart = { x: 334, y: 128 }
  const ccEnd = { x: 410, y: 102 }
  const ccCtrl = { x: 368, y: 80 }
  const ccBead = quadPoint(ccStart, ccCtrl, ccEnd, p3)

  return (
    <div ref={rootRef} className={styles.root} data-testid="aldol-builder">
      <SimulationControls>
        <Segmented
          label="First carbonyl compound"
          value={first}
          onChange={(v) => {
            setFirst(v)
            setSecond(null)
            setPickedKey(null)
          }}
          options={FIRST_PARTNERS.map((id) => ({ value: id, label: LABEL[id] }))}
        />
        <Segmented
          label="Second carbonyl compound"
          value={activeSecond ?? 'none'}
          onChange={(v) => {
            setSecond(v === 'none' ? null : (v as PartnerId))
            setPickedKey(null)
          }}
          options={[{ value: 'none', label: 'None' }, ...validSecond.map((id) => ({ value: id, label: LABEL[id] }))]}
        />
      </SimulationControls>

      <p className={styles.summary} aria-live="polite">
        {summary}
      </p>

      {/* Animated 4-step aldol mechanism pipeline */}
      <div className={styles.mechPanel}>
        <div className={styles.mechHeader}>
          <span className={styles.mechTitle}>
            {`Mechanism: ${donorLabel} (enolate) → ${acceptorLabel} (C=O)`}
          </span>
          <Button variant="secondary" onClick={() => setReplayTick((t) => t + 1)}>
            Replay aldol
          </Button>
        </div>

        <svg
          viewBox="0 0 600 176"
          role="img"
          aria-label={`Aldol mechanism for ${donorLabel} adding to ${acceptorLabel}`}
          className={styles.mechSvg}
        >
          {/* Box 1: OH- abstracts alpha-H */}
          <g opacity={lerp(0.35, 1, p1)}>
            <rect x={10} y={24} width={130} height={118} rx={10} fill="var(--surface)" stroke={p1 > 0.1 ? 'var(--accent)' : 'var(--border)'} strokeWidth={1.3} />
            <text x={75} y={48} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
              1. α-H loss
            </text>
            <text x={36} y={90} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill={ROLE_TONE.base}>
              OH⁻
            </text>
            <text x={112} y={90} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill={ROLE_TONE.betaHydrogen}>
              α-H
            </text>
            <CurvedArrow from={{ x: 46, y: 102 }} to={{ x: 102, y: 102 }} bend={-0.45} gap={4} progress={p1} />
            <text x={75} y={128} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
              −H₂O
            </text>
          </g>

          <line x1={142} y1={82} x2={156} y2={82} stroke="var(--fg-muted)" strokeWidth={2} />

          {/* Box 2: Enolate resonance */}
          <g opacity={lerp(0.35, 1, p2)}>
            <rect x={158} y={24} width={130} height={118} rx={10} fill="var(--surface)" stroke={p2 > 0.1 ? 'var(--accent)' : 'var(--border)'} strokeWidth={1.3} />
            <text x={223} y={48} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
              2. Enolate
            </text>
            <text
              x={223}
              y={84}
              textAnchor="middle"
              fontSize={15}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
              opacity={reducedMotion ? 1 : 0.7 + 0.3 * pulse}
            >
              C⁻–C=O ↔
            </text>
            <text
              x={223}
              y={114}
              textAnchor="middle"
              fontSize={15}
              fontFamily="var(--font-sans)"
              fill="var(--accent-ink)"
              opacity={reducedMotion ? 1 : 1 - 0.3 * pulse}
            >
              C=C–O⁻
            </text>
          </g>

          <line x1={290} y1={82} x2={304} y2={82} stroke="var(--fg-muted)" strokeWidth={2} />

          {/* Box 3: C-C coupling (quadPoint) */}
          <g opacity={lerp(0.35, 1, p3)}>
            <rect
              x={306}
              y={24}
              width={130}
              height={118}
              rx={10}
              fill="var(--surface)"
              stroke={isCrossActive ? 'var(--accent)' : p3 > 0.1 ? 'var(--fg-muted)' : 'var(--border)'}
              strokeWidth={isCrossActive ? 1.8 : 1.3}
            />
            <text x={371} y={48} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
              3. C–C bond
            </text>
            <text x={328} y={130} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill={ROLE_TONE.nucleophile}>
              C⁻
            </text>
            <text x={414} y={102} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill={ROLE_TONE.electrophilicCarbon}>
              C=O
            </text>
            <CurvedArrow from={ccStart} to={ccEnd} bend={-0.38} gap={8} progress={p3} />
            {!reducedMotion && p3 > 0.05 && p3 < 0.95 && <circle cx={ccBead.x} cy={ccBead.y} r={4} fill="var(--e-arrow)" />}
          </g>

          <line x1={438} y1={82} x2={452} y2={82} stroke="var(--fg-muted)" strokeWidth={2} />

          {/* Box 4: Dehydration to enal / stops at aldol */}
          <g opacity={lerp(0.35, 1, p4)}>
            <rect x={454} y={24} width={134} height={118} rx={10} fill="var(--surface)" stroke={p4 > 0.1 ? 'var(--accent)' : 'var(--border)'} strokeWidth={1.3} />
            <text x={521} y={48} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
              {canDehydrate ? '4. −H₂O ↑' : '4. Stops'}
            </text>
            <text x={521} y={88} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
              {canDehydrate ? 'C=C–C=O' : 'no α-H left'}
            </text>
            <text x={521} y={118} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
              {canDehydrate ? 'enal / enone' : 'stays aldol'}
            </text>
            {canDehydrate && !reducedMotion && p4 > 0.5 &&
              [0, 1, 2].map((i) => {
                const t = (cycle + i * 0.33) % 1
                const op = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1
                return (
                  <circle
                    key={i}
                    cx={554 + i * 9}
                    cy={64 - t * 24}
                    r={2.8}
                    fill="var(--accent)"
                    fillOpacity={0.3 * op}
                    stroke="var(--accent)"
                    strokeWidth={1}
                    strokeOpacity={0.8 * op}
                  />
                )
              })}
          </g>

          {/* Master timeline bar */}
          <rect x={10} y={156} width={578} height={8} rx={4} fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
          <rect x={10} y={156} width={578 * smooth01(play)} height={8} rx={4} fill="var(--accent)" />
        </svg>
      </div>

      <h3 className={styles.heading}>Carbonyl compounds on the bench</h3>
      <div className={styles.grid}>
        <Molecule
          smiles={partner(first).smiles}
          alphaAtoms={partner(first).alphaAtoms}
          name={firstName}
          caption={`α-hydrogens: ${partner(first).alphaHydrogens}`}
        />
        {activeSecond ? (
          <Molecule
            smiles={partner(activeSecond).smiles}
            alphaAtoms={partner(activeSecond).alphaAtoms}
            name={secondName}
            caption={canAldol(activeSecond) ? `α-hydrogens: ${partner(activeSecond).alphaHydrogens}` : 'no α-hydrogen'}
          />
        ) : null}
      </div>

      <h3 className={styles.heading}>Aldol products</h3>
      <div className={styles.grid}>
        {cells.map(({ donor, acceptor, cell }) => {
          const key = `${donor}>${acceptor}`
          const isCross = donor !== acceptor
          return (
            <Molecule
              key={key}
              smiles={cell.aldol}
              name={unit8Name(cell.aldol)}
              badge={isCross ? 'Cross-aldol' : 'Self-aldol'}
              highlightCross={isCross}
              selected={key === activeKey}
              onSelect={() => {
                setPickedKey(key)
                setReplayTick((t) => t + 1)
              }}
              caption={donor === acceptor ? 'Self-aldol' : `${unit8Name(partner(donor).smiles)} adds to ${unit8Name(partner(acceptor).smiles)}`}
            />
          )
        })}
      </div>
      {grid.inert.length ? (
        <p className={styles.note}>
          {secondName} has no α-hydrogen, so it never gives a carbanion. It only takes part as the compound that is attacked.
        </p>
      ) : null}

      <h3 className={styles.heading}>After heating: loss of water</h3>
      {condensing.length ? (
        <div className={styles.grid}>
          {condensing.map(({ donor, acceptor, cell }) => {
            const isCross = donor !== acceptor
            return (
              <Molecule
                key={`c-${donor}>${acceptor}`}
                smiles={cell.condensed as string}
                name={unit8Name(cell.condensed as string)}
                badge={isCross ? 'Cross-aldol' : 'Self-aldol'}
                highlightCross={isCross}
                caption="α,β-unsaturated carbonyl"
              />
            )
          })}
        </div>
      ) : (
        <p className={styles.note}>No aldol here has a hydrogen left on its new α-carbon, so heating gives no unsaturated product.</p>
      )}
    </div>
  )
}
