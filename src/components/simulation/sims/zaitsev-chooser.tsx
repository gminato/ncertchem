'use client'

import { useRef, useState } from 'react'
import { Button, Segmented, Toggle } from '@/components/controls'
import { CurvedArrow, SkeletalFormula, skeletalFrame, type Frame } from '@/components/organic'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  segmentProgress,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/motion'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import { formulaUnicode } from '@/lib/chem/haloalkanes'
import { iupacNameFromSmiles } from '@/lib/chem/iupac-organic'
import {
  CHOOSER_SUBSTRATES,
  chooserSummary,
  chooserView,
  type ChooserProduct,
  type ChooserSubstrate,
} from '@/lib/chem/zaitsev-chooser'
import styles from './zaitsev-chooser.module.css'
import { SMath } from '@/lib/stable-math'

const SUBSTRATE_OPTIONS = CHOOSER_SUBSTRATES.map((smiles) => ({
  value: smiles as ChooserSubstrate,
  label: iupacNameFromSmiles(smiles),
}))

const VB_W = 560
const VB_H = 580
const SUB_CX = 280
const SUB_CY = 130
/** Every substrate is scaled to fit this box, so all of them read at a similar size. */
const SUB_BOX_W = 300
const SUB_BOX_H = 142
const SUB_MAX_SCALE = 64
const CARD_Y = 296
const CARD_H = 270
const CARD_W = 250
const PRODUCT_SCALE = 44

interface Point {
  x: number
  y: number
}

/**
 * Label position just outside an atom, in the free direction: the bisector of the
 * largest angular gap between the atom's bonds, so no bond runs through the label.
 */
function freeSpot(frame: Frame, index: number, reach: number): Point {
  const p = frame.points[index]
  const angles = frame.adj[index]
    .map((j) => SMath.atan2(frame.points[j].y - p.y, frame.points[j].x - p.x))
    .sort((a, b) => a - b)
  if (angles.length === 0) return { x: p.x, y: p.y - reach }
  let best = -1
  let mid = 0
  angles.forEach((a, i) => {
    const next = i + 1 < angles.length ? angles[i + 1] : angles[0] + 2 * Math.PI
    if (next - a > best) {
      best = next - a
      mid = a + best / 2
    }
  })
  return { x: p.x + SMath.cos(mid) * reach, y: p.y + SMath.sin(mid) * reach + 5 }
}

function midPoint(a: Point, b: Point, t = 0.5): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

/** The largest scale at which a substrate still fits the shared box. */
function fitScale(graph: MolGraph): number {
  const unit = skeletalFrame(graph, 1).bounds
  return Math.min(SUB_MAX_SCALE, SUB_BOX_W / unit.width, SUB_BOX_H / unit.height)
}

function cardX(count: number, i: number): number {
  if (count === 1) return (VB_W - CARD_W) / 2
  return i === 0 ? 20 : VB_W - CARD_W - 20
}

function alkylWord(n: number): string {
  return `${n} alkyl group${n === 1 ? '' : 's'} on the C=C`
}

function ProductCard({
  product,
  x,
  flag,
  count,
  play,
  reducedMotion,
  spotlighted,
  onSelect,
}: {
  product: ChooserProduct
  x: number
  flag: boolean
  count: number
  play: number
  reducedMotion: boolean
  spotlighted: boolean
  onSelect: () => void
}) {
  const y = CARD_Y
  const isZaitsev = product.zaitsev
  const tag = count === 1 ? 'Only product' : isZaitsev ? 'Zaitsev product' : 'Less substituted'
  const showTag = count === 1 || flag
  const targetPct = product.percent !== null && (reducedMotion || play > 0.01) ? product.percent : 0
  const tweened = useTween({ pct: targetPct }, reducedMotion, 0.8)
  const cardClass =
    flag && isZaitsev ? styles.cardZaitsev : spotlighted ? styles.cardSpotlight : styles.card

  return (
    <g
      className={styles.clickable}
      role="button"
      tabIndex={0}
      aria-label={`Spotlight β-pathway giving ${product.name}`}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
    >
      <rect x={x} y={y} width={CARD_W} height={CARD_H} rx={14} className={cardClass} />
      {showTag ? (
        <text x={x + 16} y={y + 30} className={isZaitsev || count === 1 ? styles.tagAccent : styles.tag}>
          {tag}
        </text>
      ) : null}
      <SkeletalFormula graph={product.graph} scale={PRODUCT_SCALE} x={x + CARD_W / 2} y={y + 92} />
      <text x={x + CARD_W / 2} y={y + 160} textAnchor="middle" className={styles.productName}>
        {product.name}
      </text>
      <text x={x + CARD_W / 2} y={y + 184} textAnchor="middle" className={styles.productFormula}>
        {formulaUnicode(product.formula)}
      </text>
      <text x={x + CARD_W / 2} y={y + 204} textAnchor="middle" className={styles.productFormula}>
        {alkylWord(product.alkylGroups)}
      </text>
      {product.percent !== null ? (
        <g>
          <rect x={x + 20} y={y + 218} width={CARD_W - 40} height={12} rx={6} className={styles.barTrack} />
          <rect
            x={x + 20}
            y={y + 218}
            width={Math.max(0, ((CARD_W - 40) * tweened.pct) / 100)}
            height={12}
            rx={6}
            className={styles.barFill}
          />
          <text x={x + CARD_W / 2} y={y + 248} textAnchor="middle" className={styles.productFormula}>
            {`${product.percent} % of the mix (NCERT)`}
          </text>
        </g>
      ) : null}
    </g>
  )
}

export function ZaitsevChooser({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const active = useIsActive(rootRef)

  const [substrate, setSubstrate] = useState<ChooserSubstrate>(CHOOSER_SUBSTRATES[0])
  const [flag, setFlag] = useState(true)
  const [replayCount, setReplayCount] = useState(0)
  const [spotlightState, setSpotlightState] = useState<{ substrate: ChooserSubstrate; smiles: string } | null>(null)

  const view = chooserView(substrate)
  const scale = fitScale(view.graph)
  const frame = skeletalFrame(view.graph, scale)
  const count = view.products.length
  const betaSet = view.betaCarbons.map((beta) => beta.index)

  const defaultProduct = view.products.find((p) => p.zaitsev) ?? view.products[0]
  const activeProduct =
    (spotlightState?.substrate === substrate
      ? view.products.find((p) => p.smiles === spotlightState.smiles)
      : undefined) ?? defaultProduct

  const play = useProgressPlay(`${substrate}-${activeProduct?.smiles ?? 'none'}-${replayCount}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(active, reducedMotion, 2.8, 0.35)

  const activeBetaIndices = activeProduct?.betaCarbons ?? []
  const primaryBeta = activeBetaIndices[0]
  const alphaPt = { x: SUB_CX + frame.points[view.alphaIndex].x, y: SUB_CY + frame.points[view.alphaIndex].y }
  const halPt = { x: SUB_CX + frame.points[view.halogenIndex].x, y: SUB_CY + frame.points[view.halogenIndex].y }
  const primaryBetaPt =
    primaryBeta !== undefined
      ? { x: SUB_CX + frame.points[primaryBeta].x, y: SUB_CY + frame.points[primaryBeta].y }
      : null
  const primaryBetaOuter =
    primaryBeta !== undefined
      ? (() => {
          const spot = freeSpot(frame, primaryBeta, 18)
          return { x: SUB_CX + spot.x, y: SUB_CY + spot.y - 5 }
        })()
      : null

  const arrow1Prog = segmentProgress(play, 0.08, 0.62)
  const arrow2Prog = segmentProgress(play, 0.35, 0.85)
  const betaPulseR = reducedMotion ? 16 : 15 + 2.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <div ref={rootRef} className={styles.sim}>
      <div className={styles.controls}>
        <Segmented label="Haloalkane" options={SUBSTRATE_OPTIONS} value={substrate} onChange={setSubstrate} />
        <div className={styles.actionRow}>
          <Toggle label="Flag the Zaitsev product" checked={flag} onChange={setFlag} />
          <Button variant="secondary" onClick={() => setReplayCount((c) => c + 1)}>
            Replay elimination
          </Button>
        </div>
      </div>

      <div className={styles.stage}>
        <svg
          className={styles.scene}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          role="img"
          aria-label={`${view.name} with its β-carbons shaded, and the alkenes that elimination can give`}
        >
          <SkeletalFormula
            graph={view.graph}
            scale={scale}
            x={SUB_CX}
            y={SUB_CY}
            highlightAtoms={activeBetaIndices.length > 0 ? activeBetaIndices : betaSet}
          />
          {view.betaCarbons.map((beta) => {
            const p = freeSpot(frame, beta.index, 38)
            const c = { x: SUB_CX + frame.points[beta.index].x, y: SUB_CY + frame.points[beta.index].y }
            const isSpotlighted = activeBetaIndices.includes(beta.index)
            const linkedProduct = view.products.find((prod) => prod.betaCarbons.includes(beta.index))
            return (
              <g
                key={beta.index}
                className={styles.clickable}
                role="button"
                tabIndex={0}
                aria-label={`Spotlight β-carbon with ${beta.hydrogens} H`}
                onClick={() => {
                  if (linkedProduct) {
                    setSpotlightState({ substrate, smiles: linkedProduct.smiles })
                    setReplayCount((n) => n + 1)
                  }
                }}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && linkedProduct) {
                    e.preventDefault()
                    setSpotlightState({ substrate, smiles: linkedProduct.smiles })
                    setReplayCount((n) => n + 1)
                  }
                }}
              >
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isSpotlighted ? betaPulseR : 13}
                  fill="var(--success)"
                  fillOpacity={isSpotlighted ? 0.22 : 0.08}
                  stroke="var(--success)"
                  strokeWidth={isSpotlighted ? 2.4 : 1.2}
                  strokeDasharray={isSpotlighted ? undefined : '4 3'}
                />
                <text x={SUB_CX + p.x} y={SUB_CY + p.y} textAnchor="middle" className={styles.betaLabel}>
                  {`β · ${beta.hydrogens} H`}
                </text>
              </g>
            )
          })}
          {primaryBetaPt && primaryBetaOuter && (
            <CurvedArrow
              from={primaryBetaOuter}
              to={midPoint(primaryBetaPt, alphaPt)}
              bend={0.35}
              kind="pair"
              progress={arrow1Prog}
            />
          )}
          <CurvedArrow
            from={midPoint(alphaPt, halPt, 0.52)}
            to={halPt}
            bend={-0.35}
            kind="pair"
            progress={arrow2Prog}
          />
          <text
            x={SUB_CX + freeSpot(frame, view.alphaIndex, 26).x}
            y={SUB_CY + freeSpot(frame, view.alphaIndex, 26).y}
            textAnchor="middle"
            className={styles.alphaLabel}
          >
            α
          </text>
          <text x={SUB_CX} y={20} textAnchor="middle" className={styles.substrateName}>
            {`${view.name}, ${view.formula}`}
          </text>

          <line x1={200} y1={262} x2={346} y2={262} className={styles.arrow} />
          <polygon points="346,256 358,262 346,268" className={styles.arrowHead} />
          {!reducedMotion && active && (
            <circle cx={lerp(206, 342, cycle)} cy={262} r={4} fill="var(--accent)" opacity={0.85} />
          )}
          <text x={SUB_CX} y={246} textAnchor="middle" className={styles.reagent}>
            alcoholic KOH, Δ
          </text>
          <text x={SUB_CX} y={286} textAnchor="middle" className={styles.reagent}>
            {count === 0 ? '' : 'KBr + H₂O'}
          </text>

          {view.products.map((product, i) => (
            <ProductCard
              key={product.smiles}
              product={product}
              x={cardX(count, i)}
              flag={flag}
              count={count}
              play={play}
              reducedMotion={reducedMotion}
              spotlighted={activeProduct?.smiles === product.smiles}
              onSelect={() => {
                setSpotlightState({ substrate, smiles: product.smiles })
                setReplayCount((n) => n + 1)
              }}
            />
          ))}
        </svg>
      </div>

      <p className={styles.hint}>
        Click any β-carbon badge or product card to trace which β-H gives that alkene.
      </p>

      <p className={styles.srOnly} aria-live="polite">
        {chooserSummary(view, flag)}
      </p>
    </div>
  )
}
