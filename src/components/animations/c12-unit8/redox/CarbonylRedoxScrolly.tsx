'use client'

import { useRef, useState, type ReactNode } from 'react'
import { type Frame, SkeletalFormula, skeletalFrame } from '@/components/organic'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import { SMath } from '@/lib/stable-math'
import {
  CUT_BOND,
  HALOFORM_METHYL,
  REACTING_ATOM,
  REDOX_BEATS,
  REDOX_FORMULA,
  REDOX_NAME,
  REDOX_SMILES,
  type RedoxBeat,
  type RedoxSmilesKey,
  redoxGraph,
} from './redox-steps'

export interface CarbonylRedoxScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

/** One viewBox for every Step, so the panel keeps its size as the reader scrolls. */
const W = 580
const H = 560
const SCALE = 40
const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const SHADE = 'var(--highlight)'
const SILVER = 'var(--fg-muted)'
const BLUE_LIQUID = 'color-mix(in srgb, var(--accent) 28%, transparent)'
const CLEAR_LIQUID = 'color-mix(in srgb, var(--fg-muted) 8%, transparent)'
const BRICK = 'color-mix(in srgb, var(--delta-plus) 70%, var(--ox))'

const STEP_HINTS: Record<RedoxBeat, string> = {
  'reduction-strip': 'Hydride reduces C=O to alcohol; Clemmensen / Wolff–Kishner (−N₂ ↑) gives alkane',
  'aldehyde-or-ketone': 'Aldehydic C–H allows easy oxidation; ketones resist mild oxidants',
  tollens: "Tollens' test: Ag⁺ is reduced to a metallic silver mirror (Ag ↓) on the glass",
  fehling: "Fehling's test: Cu²⁺ (blue) is reduced on heating to brick-red Cu₂O ↓",
  'ketone-cleavage': 'Vigorous oxidation cleaves C–C adjacent to C=O into two carboxylic acids',
  haloform: 'Methyl ketones (CH₃CO–) react with NaOI to precipitate yellow CHI₃ ↓',
}

const GRAPH = {} as Record<RedoxSmilesKey, MolGraph>
const FRAME = {} as Record<RedoxSmilesKey, Frame>
for (const key of Object.keys(REDOX_SMILES) as RedoxSmilesKey[]) {
  GRAPH[key] = redoxGraph(key)
  FRAME[key] = skeletalFrame(GRAPH[key], SCALE)
}

interface Pt {
  x: number
  y: number
}

function at(key: RedoxSmilesKey, x: number, y: number, i: number): Pt {
  const p = FRAME[key].points[i]
  return { x: x + p.x, y: y + p.y }
}

function bondIndex(key: RedoxSmilesKey, a: number, b: number): number {
  return GRAPH[key].bonds.findIndex((bd) => (bd.a === a && bd.b === b) || (bd.a === b && bd.b === a))
}

function sub(formula: string): string {
  return formula.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)])
}

function Mol({
  k,
  x,
  y,
  shade,
  bonds = [],
  dim = false,
}: {
  k: RedoxSmilesKey
  x: number
  y: number
  shade?: number[]
  bonds?: number[]
  dim?: boolean
}) {
  const atom = REACTING_ATOM[k]
  const hl = shade ?? (atom === undefined ? [] : [atom])
  return (
    <g opacity={dim ? 0.45 : 1}>
      <SkeletalFormula graph={GRAPH[k]} scale={SCALE} x={x} y={y} highlightAtoms={hl} highlightBonds={bonds} />
    </g>
  )
}

function CarbonylH({
  k,
  x,
  y,
  c,
  n1,
  n2,
  pulse = 0,
}: {
  k: RedoxSmilesKey
  x: number
  y: number
  c: number
  n1: number
  n2: number
  pulse?: number
}) {
  const p = at(k, x, y, c)
  const a = at(k, x, y, n1)
  const b = at(k, x, y, n2)
  const ox = p.x - (a.x + b.x) / 2
  const oy = p.y - (a.y + b.y) / 2
  const len = Math.hypot(ox, oy) || 1
  const hx = p.x + (ox / len) * 24
  const hy = p.y + (oy / len) * 24
  return (
    <g>
      <circle cx={hx} cy={hy} r={11 + 3 * pulse} fill="var(--accent)" fillOpacity={0.14} />
      <text x={hx} y={hy + 5} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill={INK}>
        H
      </text>
    </g>
  )
}

function CutMark({
  k,
  x,
  y,
  a,
  b,
  progress = 1,
}: {
  k: RedoxSmilesKey
  x: number
  y: number
  a: number
  b: number
  progress?: number
}) {
  const p = at(k, x, y, a)
  const q = at(k, x, y, b)
  const mx = (p.x + q.x) / 2
  const my = (p.y + q.y) / 2
  const len = Math.hypot(q.x - p.x, q.y - p.y) || 1
  const ux = (q.x - p.x) / len
  const uy = (q.y - p.y) / len
  const h = 10 * Math.min(1, Math.max(0.2, progress))
  return (
    <line
      x1={mx + uy * h}
      y1={my - ux * h}
      x2={mx - uy * h}
      y2={my + ux * h}
      stroke="var(--delta-plus)"
      strokeWidth={3}
      strokeLinecap="round"
    />
  )
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  label,
  lx,
  ly,
  progress = 1,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  label?: string
  lx: number
  ly: number
  progress?: number
}) {
  const p = Math.min(1, Math.max(0, progress))
  const cx2 = lerp(x1, x2, p)
  const cy2 = lerp(y1, y2, p)
  return (
    <g opacity={p > 0.05 ? 1 : 0}>
      <line x1={x1} y1={y1} x2={cx2} y2={cy2} stroke={MUTED} strokeWidth={2.2} markerEnd={p > 0.7 ? 'url(#redox-head)' : undefined} />
      {label ? (
        <text x={lx} y={ly} fontSize={15} fontFamily="var(--font-sans)" fill={INK}>
          {label}
        </text>
      ) : null}
    </g>
  )
}

function Name({
  x,
  y,
  k,
  anchor = 'middle',
  fill = INK,
}: {
  x: number
  y: number
  k: RedoxSmilesKey
  anchor?: 'start' | 'middle'
  fill?: string
}) {
  const name = REDOX_NAME[k]
  const formula = k === 'propanoate' ? 'C₃H₅NaO₂' : sub(REDOX_FORMULA[k])
  return (
    <g>
      <text x={x} y={y} textAnchor={anchor} fontSize={16} fontFamily="var(--font-sans)" fill={fill}>
        {name ?? 'sodium propanoate'}
      </text>
      <text x={x} y={y + 20} textAnchor={anchor} fontSize={15} fontFamily="var(--font-sans)" fill={MUTED}>
        {formula}
      </text>
    </g>
  )
}

function Caption({ x, y, children, anchor = 'middle' }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={15} fontFamily="var(--font-sans)" fill={MUTED}>
      {children}
    </text>
  )
}

function ShadeKey({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <g>
      <rect x={x} y={y - 11} width={14} height={14} rx={3} fill={SHADE} stroke={MUTED} strokeWidth={0.6} />
      <text x={x + 22} y={y} fontSize={15} fontFamily="var(--font-sans)" fill={MUTED}>
        {text}
      </text>
    </g>
  )
}

/** A test tube: glass outline, liquid, and optional animated silver mirror or settling precipitate. */
function Tube({
  x,
  top,
  bottom,
  liquid,
  mirror = false,
  precipitate,
  mirrorProgress = 1,
  settleProgress = 1,
  cycle = 0.35,
  reducedMotion = false,
}: {
  x: number
  top: number
  bottom: number
  liquid: string
  mirror?: boolean
  precipitate?: string
  mirrorProgress?: number
  settleProgress?: number
  cycle?: number
  reducedMotion?: boolean
}) {
  const r = 15
  const liqTop = top + 36
  const glass = `M${x - r} ${top} V${bottom - r} A${r} ${r} 0 0 0 ${x + r} ${bottom - r} V${top}`
  const fill = `M${x - r} ${liqTop} V${bottom - r} A${r} ${r} 0 0 0 ${x + r} ${bottom - r} V${liqTop} Z`
  const glintY = lerp(bottom - 76, bottom - 22, (cycle * 1.2) % 1)

  return (
    <g>
      <path d={fill} fill={liquid} />
      {mirror ? (
        <g>
          <path
            d={`M${x - 12} ${bottom - 80} Q${x - 13} ${bottom - 24} ${x} ${bottom - 14} Q${x + 13} ${bottom - 24} ${x + 12} ${bottom - 80}`}
            fill="none"
            stroke={SILVER}
            strokeWidth={6}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - mirrorProgress}
          />
          {!reducedMotion && mirrorProgress > 0.75 && (
            <line
              x1={x - 9}
              y1={glintY}
              x2={x - 5}
              y2={glintY - 10}
              stroke="var(--surface)"
              strokeWidth={2.5}
              strokeLinecap="round"
              opacity={0.85}
            />
          )}
        </g>
      ) : null}
      {precipitate ? (
        <g>
          {!reducedMotion && settleProgress < 0.98 && (
            <g>
              {[
                { dx: -7, y0: liqTop + 14, y1: bottom - 22 },
                { dx: 3, y0: liqTop + 26, y1: bottom - 20 },
                { dx: 8, y0: liqTop + 10, y1: bottom - 24 },
                { dx: -2, y0: liqTop + 34, y1: bottom - 18 },
              ].map((p, i) => (
                <circle
                  key={i}
                  cx={x + p.dx}
                  cy={lerp(p.y0, p.y1, smooth01(settleProgress))}
                  r={2.5}
                  fill={precipitate}
                />
              ))}
            </g>
          )}
          <ellipse
            cx={x}
            cy={bottom - 17}
            rx={14 * smooth01(settleProgress)}
            ry={7 * smooth01(settleProgress)}
            fill={precipitate}
          />
        </g>
      ) : null}
      <path d={glass} fill="none" stroke={MUTED} strokeWidth={2} />
    </g>
  )
}

function ReductionStrip({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const pLeft = segmentProgress(play, 0.05, 0.55)
  const pLeftMol = smooth01(segmentProgress(play, 0.4, 0.9))
  const pRight = segmentProgress(play, 0.15, 0.65)
  const pRightMol = smooth01(segmentProgress(play, 0.5, 1))

  return (
    <g>
      <Mol k="butanal" x={290} y={115} />
      <Name x={400} y={115} k="butanal" anchor="start" />
      <Arrow x1={250} y1={175} x2={175} y2={235} lx={0} ly={0} progress={pLeft} />
      <text x={12} y={190} fontSize={15} fontFamily="var(--font-sans)" fill={INK}>
        NaBH₄ or LiAlH₄,
      </text>
      <text x={12} y={208} fontSize={15} fontFamily="var(--font-sans)" fill={INK}>
        or H₂ with a catalyst
      </text>

      <Arrow x1={330} y1={175} x2={405} y2={235} lx={0} ly={0} progress={pRight} />
      <text x={420} y={190} fontSize={15} fontFamily="var(--font-sans)" fill={INK}>
        Clemmensen or
      </text>
      <text x={420} y={208} fontSize={15} fontFamily="var(--font-sans)" fill={INK}>
        Wolff–Kishner
      </text>

      {/* Wolff-Kishner N₂ ↑ gas bubbles */}
      {!reducedMotion &&
        [0, 1, 2].map((i) => {
          const t = (cycle + i * 0.33) % 1
          const op = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1
          return (
            <circle
              key={i}
              cx={446 + i * 11 + SMath.sin(t * Math.PI * 2) * 2}
              cy={255 - t * 28}
              r={3}
              fill="var(--accent)"
              fillOpacity={0.28 * op}
              stroke="var(--accent)"
              strokeWidth={1.1}
              strokeOpacity={0.8 * op}
            />
          )
        })}
      <text x={486} y={248} fontSize={15} fontFamily="var(--font-sans)" fill={MUTED}>
        N₂ ↑
      </text>

      <g opacity={pLeftMol}>
        <Mol k="butanol" x={150} y={300} />
        <Name x={150} y={375} k="butanol" />
      </g>
      <g opacity={pRightMol}>
        <Mol k="butane" x={430} y={300} />
        <Name x={430} y={375} k="butane" />
        <Caption x={430} y={425}>
          the C=O carbon is now CH₂
        </Caption>
      </g>
      <ShadeKey x={150} y={553} text="shaded: the carbon of the C=O group" />
    </g>
  )
}

function AldehydeOrKetone({ play, cycle }: { play: number; cycle: number }) {
  const pulse = 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const pArrow = segmentProgress(play, 0.1, 0.6)
  const pAcid = smooth01(segmentProgress(play, 0.45, 0.95))
  return (
    <g>
      <Mol k="butanal" x={150} y={120} />
      <CarbonylH k="butanal" x={150} y={120} c={3} n1={2} n2={4} pulse={pulse} />
      <Name x={150} y={200} k="butanal" />
      <Arrow x1={150} y1={240} x2={150} y2={325} lx={165} ly={287} label="[O], oxidation" progress={pArrow} />
      <g opacity={pAcid}>
        <Mol k="butanoicAcid" x={150} y={380} />
        <Name x={150} y={450} k="butanoicAcid" />
      </g>
      <Mol k="pentanone" x={430} y={120} dim />
      <Name x={430} y={200} k="pentanone" fill={MUTED} />
      <Caption x={430} y={250}>no H on the C=O carbon</Caption>
      <ShadeKey x={150} y={545} text="shaded: the carbonyl carbon" />
    </g>
  )
}

function TollensTest({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const mirrorP = smooth01(segmentProgress(play, 0.15, 0.9))
  return (
    <g>
      <text x={290} y={36} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill={INK}>
        Tollens&apos; reagent: silver ions in ammonia, alkaline
      </text>
      <Mol k="butanal" x={150} y={120} />
      <Name x={150} y={200} k="butanal" />
      <Tube
        x={150}
        top={250}
        bottom={470}
        liquid={CLEAR_LIQUID}
        mirror
        mirrorProgress={mirrorP}
        cycle={cycle}
        reducedMotion={reducedMotion}
      />
      <text x={182} y={376} fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill={INK} opacity={mirrorP}>
        Ag ↓
      </text>
      <Mol k="pentanone" x={430} y={120} />
      <Name x={430} y={200} k="pentanone" />
      <Tube x={430} top={250} bottom={470} liquid={CLEAR_LIQUID} />
      <Caption x={150} y={498}>silver mirror on the glass</Caption>
      <Caption x={150} y={520}>butanal → butanoate ion</Caption>
      <Caption x={430} y={498}>no change, stays clear</Caption>
    </g>
  )
}

function FehlingTest({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const settleP = smooth01(segmentProgress(play, 0.15, 0.9))
  const pulse = 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  return (
    <g>
      <text x={290} y={30} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill={INK}>
        Fehling&apos;s A: aqueous CuSO₄
      </text>
      <text x={290} y={50} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill={INK}>
        Fehling&apos;s B: alkaline sodium potassium tartrate (Rochelle salt)
      </text>
      <text x={290} y={70} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill={INK}>
        mixed in equal amounts: blue
      </text>
      <Mol k="butanal" x={150} y={140} />
      <Name x={150} y={215} k="butanal" />
      <Tube
        x={150}
        top={255}
        bottom={470}
        liquid={BLUE_LIQUID}
        precipitate={BRICK}
        settleProgress={settleP}
        cycle={cycle}
        reducedMotion={reducedMotion}
      />
      <text x={182} y={448} fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill={INK} opacity={settleP}>
        Cu₂O ↓
      </text>
      {!reducedMotion && (
        <path
          d={`M136 ${477} Q143 ${474 - 2 * pulse} 150 ${477} T164 ${477}`}
          fill="none"
          stroke="var(--delta-plus)"
          strokeWidth={1.6}
          opacity={0.7}
        />
      )}
      <Mol k="pentanone" x={430} y={140} />
      <Name x={430} y={215} k="pentanone" />
      <Tube x={430} top={255} bottom={470} liquid={BLUE_LIQUID} />
      <Caption x={150} y={500}>heat: reddish-brown precipitate</Caption>
      <Caption x={430} y={500}>stays blue</Caption>
    </g>
  )
}

function KetoneCleavage({ play }: { play: number }) {
  const pCut = segmentProgress(play, 0.05, 0.45)
  const pArrow = segmentProgress(play, 0.25, 0.65)
  const pSplit = smooth01(segmentProgress(play, 0.48, 0.96))
  const leftX = lerp(240, 150, pSplit)
  const rightX = lerp(340, 430, pSplit)
  return (
    <g>
      <Mol k="pentanone" x={290} y={120} shade={[REACTING_ATOM.pentanone ?? 2]} />
      <CutMark k="pentanone" x={290} y={120} a={CUT_BOND[0]} b={CUT_BOND[1]} progress={pCut} />
      <Name x={290} y={185} k="pentanone" />
      <Arrow x1={290} y1={225} x2={290} y2={300} lx={300} ly={265} label="strong oxidant, heat" progress={pArrow} />
      <g opacity={pSplit}>
        <Mol k="propanoicAcid" x={leftX} y={370} shade={[2]} />
        <Name x={leftX} y={440} k="propanoicAcid" />
        <Caption x={leftX} y={482}>carbonyl C and one ethyl</Caption>
        <Mol k="ethanoicAcid" x={rightX} y={370} shade={[1]} />
        <Name x={rightX} y={440} k="ethanoicAcid" />
        <Caption x={rightX} y={482}>from the cut-off ethyl</Caption>
      </g>
      <ShadeKey x={150} y={530} text="shaded: the carbon that changes" />
    </g>
  )
}

function HaloformTest({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const bond = bondIndex('butanone', HALOFORM_METHYL[0], HALOFORM_METHYL[1])
  const pArrow = segmentProgress(play, 0.08, 0.5)
  const pSettle = smooth01(segmentProgress(play, 0.35, 0.92))
  const pulse = 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  return (
    <g>
      <Mol k="butanone" x={150} y={120} shade={[HALOFORM_METHYL[1]]} bonds={[bond]} />
      <Name x={150} y={195} k="butanone" />
      <Arrow x1={200} y1={232} x2={290} y2={318} lx={262} ly={262} label="NaOI (sodium hypoiodite)" progress={pArrow} />
      <g opacity={pSettle}>
        <Mol k="triiodomethane" x={150} y={390} />
        <Name x={150} y={470} k="triiodomethane" />
        <ellipse
          cx={240}
          cy={lerp(362, 392, pSettle)}
          rx={16 * pSettle}
          ry={10 * pSettle}
          fill="#f2c200"
          stroke="var(--fg)"
          strokeWidth={0.8}
        />
        {!reducedMotion && pSettle > 0.7 && (
          <polygon
            points={`240,${380 - 2 * pulse} 244,386 240,${392 + 2 * pulse} 236,386`}
            fill="#fff3a8"
            opacity={0.7 + 0.3 * pulse}
          />
        )}
        <Caption x={150} y={510}>yellow solid</Caption>
        <text x={300} y={398} textAnchor="middle" fontSize={24} fontFamily="var(--font-sans)" fill={INK}>
          +
        </text>
        <Mol k="propanoate" x={430} y={390} shade={[]} />
        <Name x={430} y={470} k="propanoate" />
        <Caption x={430} y={510}>with Na⁺</Caption>
      </g>
      <text x={290} y={542} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill={INK}>
        CH₃COCH₂CH₃ + 3NaOI → CH₃CH₂COONa + CHI₃ (s) + 2NaOH
      </text>
    </g>
  )
}

export function CarbonylRedoxScrolly({ step, reducedMotion }: CarbonylRedoxScrollyProps) {
  const index = Math.min(REDOX_BEATS.length - 1, Math.max(0, Math.round(step)))
  const beat = REDOX_BEATS[index]
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)

  const play = useProgressPlay(`${index}-${replayTick}`, reducedMotion, 1.25)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 3.0, 0.35)

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Reduction and oxidation of aldehydes and ketones, Step ${index + 1} of ${REDOX_BEATS.length}`}
        data-step={index}
        className={motionStyles.scrollySvg}
      >
        <defs>
          <marker id="redox-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={MUTED} />
          </marker>
        </defs>
        {beat === 'reduction-strip' && <ReductionStrip play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {beat === 'aldehyde-or-ketone' && <AldehydeOrKetone play={play} cycle={cycle} />}
        {beat === 'tollens' && <TollensTest play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {beat === 'fehling' && <FehlingTest play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {beat === 'ketone-cleavage' && <KetoneCleavage play={play} />}
        {beat === 'haloform' && <HaloformTest play={play} cycle={cycle} reducedMotion={reducedMotion} />}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{STEP_HINTS[beat]}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button type="button" className={motionStyles.scrollyBtn} onClick={() => setReplayTick((t) => t + 1)}>
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
