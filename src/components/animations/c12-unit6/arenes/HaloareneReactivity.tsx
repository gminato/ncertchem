'use client'

import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { CurvedArrow, SkeletalFormula, drawingFrame, along, type Point, type SkeletalMark } from '@/components/organic'
import { ROLE_TONE } from '@/components/vocab/organic6'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { SMath } from '@/lib/stable-math'
import {
  lerp,
  segmentProgress,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  ARENE_NAMES,
  ARENE_SMILES,
  ARENE_STEP_COUNT,
  carbanionSites,
  chlorineBondComparison,
  formulaOf,
  ladderCards,
  nitroVerdict,
  PARA_CARBANION_CONTRIBUTORS,
} from './haloarene-steps'

export interface HaloareneReactivityProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 580
const H = 480
const TEXT: CSSProperties = { fill: 'var(--fg)', fontFamily: 'var(--font-sans)' }
const MUTED: CSSProperties = { fill: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }
const MINUS = '−'

interface MolProps {
  smiles: string
  x: number
  y: number
  scale: number
  showLonePairs?: boolean
  highlightAtoms?: number[]
  highlightBonds?: number[]
  partialBonds?: number[]
  partialCharges?: SkeletalMark[]
  overlay?: ReactNode
}

/** A structure drawn by the shared organic component, centred on (x, y). */
function Mol({ smiles, x, y, scale, ...rest }: MolProps) {
  return <SkeletalFormula graph={parseSmiles(smiles)} scale={scale} x={x} y={y} {...rest} />
}

/** Position of atom i of a drawn molecule, in the parent's coordinates. */
function atomAt(smiles: string, scale: number, x: number, y: number, i: number): Point {
  const frame = drawingFrame(parseSmiles(smiles), scale)
  return { x: x + frame.points[i].x, y: y + frame.points[i].y }
}

function ringCentreAt(smiles: string, scale: number, x: number, y: number): Point {
  const frame = drawingFrame(parseSmiles(smiles), scale)
  return { x: x + frame.ringCentres[0].x, y: y + frame.ringCentres[0].y }
}

/**
 * Charge marks just outside each listed ring atom, pushed straight out from the ring centre so they
 * sit beside their carbon and clear of its bonds. Drawn in the structure's own frame (use as overlay).
 */
function outwardCharges(smiles: string, scale: number, atoms: number[], label: string): ReactNode {
  const frame = drawingFrame(parseSmiles(smiles), scale)
  const c = frame.ringCentres[0]
  return atoms.map((a) => {
    const p = frame.points[a]
    const dx = p.x - c.x
    const dy = p.y - c.y
    const len = Math.hypot(dx, dy) || 1
    const q = { x: p.x + (dx / len) * 0.32 * scale, y: p.y + (dy / len) * 0.32 * scale }
    return (
      <text
        key={a}
        x={q.x}
        y={q.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        style={{ fill: 'var(--delta-minus)' }}
      >
        {label}
      </text>
    )
  })
}

/** Text label at the 14-unit minimum (rendered size ≥ 13 px at the 570 px panel). */
function Label({
  x,
  y,
  children,
  muted = false,
  anchor = 'middle',
  opacity = 1,
  weight = 400,
}: {
  x: number
  y: number
  children: ReactNode
  muted?: boolean
  anchor?: 'start' | 'middle' | 'end'
  opacity?: number
  weight?: number
}) {
  return (
    <text x={x} y={y} fontSize={14} fontWeight={weight} textAnchor={anchor} opacity={opacity} style={muted ? MUTED : TEXT}>
      {children}
    </text>
  )
}

/** Dimension card around one ladder or product drawing. */
function Card({
  x,
  y,
  w,
  h,
  active = false,
  opacity = 1,
}: {
  x: number
  y: number
  w: number
  h: number
  active?: boolean
  opacity?: number
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={12}
      fill={active ? 'var(--accent-soft)' : 'none'}
      fillOpacity={active ? 0.22 : 0}
      stroke={active ? 'var(--accent)' : 'var(--border)'}
      strokeWidth={active ? 2.2 : 1.4}
      opacity={opacity}
    />
  )
}

const RESONANCE_SITES = [
  { atom: 2, tag: 'ortho (C2)' },
  { atom: 4, tag: 'para (C4)' },
  { atom: 6, tag: 'ortho (C6)' },
] as const

function Step0({
  play,
  cycle,
  reducedMotion,
  pinnedSite,
  onSelectSite,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  pinnedSite: number | null
  onSelectSite: (idx: number) => void
}) {
  const scale = 100
  const cx = 290
  const cy = 240
  const cl = atomAt(ARENE_SMILES.chlorobenzene, scale, cx, cy, 0)
  const c1 = atomAt(ARENE_SMILES.chlorobenzene, scale, cx, cy, 1)
  const c2 = atomAt(ARENE_SMILES.chlorobenzene, scale, cx, cy, 2)
  const centre = ringCentreAt(ARENE_SMILES.chlorobenzene, scale, cx, cy)
  const outX = cl.x - centre.x
  const outY = cl.y - centre.y
  const outLen = Math.hypot(outX, outY) || 1
  const from = { x: cl.x + (outX / outLen) * 16, y: cl.y + (outY / outLen) * 16 }
  const to = along(along(c1, c2, 0.5), centre, 0.22)

  const autoSite = Math.floor(cycle * RESONANCE_SITES.length) % RESONANCE_SITES.length
  const activeIdx = pinnedSite ?? (reducedMotion ? 1 : autoSite)
  const activeSite = RESONANCE_SITES[activeIdx]
  const activePt = atomAt(ARENE_SMILES.chlorobenzene, scale, cx, cy, activeSite.atom)
  const dx = activePt.x - centre.x
  const dy = activePt.y - centre.y
  const len = Math.hypot(dx, dy) || 1
  const badgePt = { x: activePt.x + (dx / len) * 28, y: activePt.y + (dy / len) * 28 }
  const ringPulse = reducedMotion ? 22 : 20 + 4 * SMath.sin(cycle * Math.PI * 2)

  return (
    <>
      <Label x={W / 2} y={34} weight={600}>
        Cl lone pair overlaps the ring π system
      </Label>
      <circle
        cx={centre.x}
        cy={centre.y}
        r={54}
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2.2}
        strokeDasharray="8 6"
        opacity={0.5}
        className={reducedMotion ? undefined : motionStyles.flowDash}
      />
      <Mol
        smiles={ARENE_SMILES.chlorobenzene}
        x={cx}
        y={cy}
        scale={scale}
        showLonePairs
        partialBonds={[0]}
        highlightAtoms={[0, activeSite.atom]}
      />
      <CurvedArrow from={from} to={to} kind="pair" bend={0.35} progress={segmentProgress(play, 0.05, 0.65)} />
      {RESONANCE_SITES.map((s, idx) => {
        const pt = atomAt(ARENE_SMILES.chlorobenzene, scale, cx, cy, s.atom)
        const isCurrent = idx === activeIdx
        return (
          <g
            key={s.atom}
            className={motionStyles.clickable}
            role="button"
            tabIndex={0}
            aria-label={`Highlight ${s.tag} resonance site`}
            onClick={() => onSelectSite(idx)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectSite(idx)
              }
            }}
          >
            <circle
              cx={pt.x}
              cy={pt.y}
              r={isCurrent ? ringPulse : 14}
              fill="var(--delta-minus)"
              fillOpacity={isCurrent ? 0.18 : 0.04}
              stroke="var(--delta-minus)"
              strokeWidth={isCurrent ? 2.2 : 1}
              strokeDasharray={isCurrent ? undefined : '4 4'}
            />
          </g>
        )
      })}
      <text
        x={badgePt.x}
        y={badgePt.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--delta-minus)"
      >
        δ⁻
      </text>
      <Label x={W / 2} y={396} weight={500}>
        {`Lone-pair density delocalises to ${activeSite.tag}`}
      </Label>
      <Label x={W / 2} y={424}>The C–Cl bond gets partial double-bond character (dashed line).</Label>
      <Label x={W / 2} y={450} muted>A bond with that character is harder to break.</Label>
    </>
  )
}

function Step1({ play, reducedMotion }: { play: number; reducedMotion: boolean }) {
  const { sp3Pm, sp2Pm, differencePm } = chlorineBondComparison()
  const k = 2.4
  const x0 = 100
  const started = reducedMotion || play > 0.01
  const bars = useTween(
    {
      sp3: started ? sp3Pm : 0,
      sp2: started ? sp2Pm : 0,
    },
    reducedMotion,
    0.85,
  )
  return (
    <>
      <Label x={W / 2} y={34} weight={600}>C–Cl bond length, drawn to one scale</Label>
      <Mol smiles={ARENE_SMILES.chloroethane} x={150} y={108} scale={46} showLonePairs />
      <Mol smiles={ARENE_SMILES.chlorobenzene} x={430} y={108} scale={46} showLonePairs />
      <Label x={150} y={186} muted>sp³ carbon</Label>
      <Label x={430} y={186} muted>sp² ring carbon</Label>
      <line x1={x0} y1={296} x2={x0 + bars.sp3 * k} y2={296} stroke={ROLE_TONE.sp3} strokeWidth={12} strokeLinecap="round" />
      <line x1={x0} y1={346} x2={x0 + bars.sp2 * k} y2={346} stroke={ROLE_TONE.sp2} strokeWidth={12} strokeLinecap="round" />
      <line
        x1={x0 + sp2Pm * k}
        y1={286}
        x2={x0 + sp2Pm * k}
        y2={356}
        stroke="var(--border-strong)"
        strokeWidth={1.5}
        strokeDasharray="4 4"
        opacity={segmentProgress(play, 0.45, 0.9)}
      />
      <Label x={x0} y={270} anchor="start">{`sp³ C–Cl: ${sp3Pm} pm`}</Label>
      <Label x={x0} y={320} anchor="start">{`sp² C–Cl (ring): ${sp2Pm} pm`}</Label>
      <Label x={W / 2} y={398} weight={600}>{`The ring bond is ${differencePm} pm shorter.`}</Label>
      <Label x={W / 2} y={428}>A phenyl cation has no resonance to spread its +,</Label>
      <Label x={W / 2} y={452}>so SN1 is ruled out.</Label>
    </>
  )
}

function nitroText(n: number): string {
  if (n === 0) return 'no nitro group'
  return `${n} nitro ${n === 1 ? 'group' : 'groups'}`
}

function Step2({
  play,
  cycle,
  reducedMotion,
  pinnedCard,
  onSelectCard,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  pinnedCard: number | null
  onSelectCard: (idx: number) => void
}) {
  const cards = ladderCards()
  const pos = [
    { x: 10, y: 34, h: 168 },
    { x: 300, y: 34, h: 168 },
    { x: 10, y: 212, h: 256 },
    { x: 300, y: 212, h: 256 },
  ]
  const autoIdx = Math.floor(cycle * cards.length) % cards.length
  const activeIdx = pinnedCard ?? (reducedMotion ? 3 : autoIdx)

  return (
    <>
      <Label x={W / 2} y={24} weight={600}>Nitro groups ortho or para to Cl lower the temperature</Label>
      {cards.map((c, i) => {
        const p = pos[i]
        const cy = p.y + (p.h === 168 ? 74 : i === 2 ? 130 : 112)
        const base = p.y + p.h
        const reveal = segmentProgress(play, i * 0.14, i * 0.14 + 0.45)
        const isCurrent = i === activeIdx
        return (
          <g
            key={c.smiles}
            opacity={lerp(0.35, 1, reveal)}
            className={motionStyles.clickable}
            role="button"
            tabIndex={0}
            aria-label={`Spotlight ${nitroText(c.nitroGroups)}: ${c.conditions}`}
            onClick={() => onSelectCard(i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectCard(i)
              }
            }}
          >
            <Card x={p.x} y={p.y} w={270} h={p.h} active={isCurrent} />
            <Mol smiles={c.smiles} x={p.x + 135} y={cy} scale={38} showLonePairs />
            {p.h === 168 ? (
              <>
                <Label x={p.x + 135} y={base - 26}>{nitroText(c.nitroGroups)}</Label>
                <Label x={p.x + 135} y={base - 6} weight={isCurrent ? 700 : 400}>{c.conditions}</Label>
              </>
            ) : (
              <>
                <Label x={p.x + 14} y={base - 34} anchor="start">{nitroText(c.nitroGroups)}</Label>
                <Label x={p.x + 14} y={base - 12} anchor="start" weight={isCurrent ? 700 : 400}>{c.conditions}</Label>
              </>
            )}
          </g>
        )
      })}
    </>
  )
}

/** Caption lines under a card: the charge either reaches the NO₂ carbon or never does. */
function verdictLines(v: { chargeReachesNitroCarbon: boolean }): string[] {
  return v.chargeReachesNitroCarbon ? [`${MINUS} reaches this carbon`] : ['The charge never reaches', 'the NO₂ carbon']
}

function Step3({
  play,
  cycle,
  reducedMotion,
  focusCard,
  onSelectCard,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  focusCard: 'para' | 'meta'
  onSelectCard: (which: 'para' | 'meta') => void
}) {
  const sites = carbanionSites()
  const scale = 38
  const paraCells = [
    { smiles: PARA_CARBANION_CONTRIBUTORS.c2, caption: `${MINUS} on C2`, y: 118 },
    { smiles: PARA_CARBANION_CONTRIBUTORS.nitroO, caption: `${MINUS} on a nitro O, via C4`, y: 268 },
  ]
  const para = verdictLines(nitroVerdict(4))
  const meta = verdictLines(nitroVerdict(3))
  const spillProgress = segmentProgress(play, 0.25, 0.85)
  const spillY = lerp(176, 206, spillProgress)
  const pulse = reducedMotion ? 0.8 : 0.55 + 0.35 * SMath.sin(cycle * Math.PI * 2)

  return (
    <>
      <Label x={W / 2} y={28} weight={600}>{`OH⁻ attacks C1. The ring then carries ${MINUS} on C${sites.join(', C')}.`}</Label>
      <g
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Spotlight para-nitro activation card"
        onClick={() => onSelectCard('para')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectCard('para')
          }
        }}
      >
        <Card x={10} y={50} w={270} h={390} active={focusCard === 'para'} />
        {paraCells.map((c) => (
          <g key={c.caption}>
            <Mol smiles={c.smiles} x={145} y={c.y} scale={scale} showLonePairs />
            <Label x={145} y={c.y + 76}>{c.caption}</Label>
          </g>
        ))}
        <line
          x1={145}
          y1={176}
          x2={145}
          y2={spillY}
          stroke="var(--e-arrow)"
          strokeWidth={2.4}
          strokeDasharray="5 4"
          opacity={pulse}
          className={reducedMotion ? undefined : motionStyles.flowDash}
        />
        <polygon points={`139,${spillY - 2} 151,${spillY - 2} 145,${spillY + 8}`} fill="var(--e-arrow)" opacity={spillProgress} />
        <Label x={145} y={374}>NO₂ at C4, para to Cl</Label>
        {para.map((t, i) => (
          <Label key={`p${i}`} x={145} y={398 + i * 18}>{t}</Label>
        ))}
        <Label x={145} y={436} weight={700}>{nitroVerdict(4).activated ? 'activated' : 'not activated'}</Label>
      </g>

      <g
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Spotlight meta-nitro non-activated card"
        onClick={() => onSelectCard('meta')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectCard('meta')
          }
        }}
      >
        <Card x={340} y={50} w={230} h={390} active={focusCard === 'meta'} />
        <Mol
          smiles={ARENE_SMILES.meta3Nitro}
          x={455}
          y={190}
          scale={40}
          showLonePairs
          overlay={outwardCharges(ARENE_SMILES.meta3Nitro, 40, sites, MINUS)}
        />
        <Label x={455} y={374}>NO₂ at C3, meta to Cl</Label>
        {meta.map((t, i) => (
          <Label key={`m${i}`} x={455} y={398 + i * 18}>{t}</Label>
        ))}
        <Label x={455} y={436} weight={700}>{nitroVerdict(3).activated ? 'activated' : 'not activated'}</Label>
      </g>
      <Label x={W / 2} y={462}>Charge on the nitro carbon is stabilised; a meta nitro never gets it.</Label>
    </>
  )
}

function Step4({
  play,
  cycle,
  reducedMotion,
  branch,
  onSelectBranch,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  branch: 'both' | 'para' | 'ortho'
  onSelectBranch: (b: 'para' | 'ortho') => void
}) {
  const ortho = [2, 6]
  const para = [4]
  const pBranch = segmentProgress(play, 0.15, 0.78)
  const pProd = segmentProgress(play, 0.5, 0.96)
  const pulse = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2) * 0.25
  const paraShown = branch === 'both' || branch === 'para'
  const orthoShown = branch === 'both' || branch === 'ortho'

  return (
    <>
      <Label x={W / 2} y={28} weight={600}>Bromobenzene: an electrophile enters o and p</Label>
      <Mol
        smiles={ARENE_SMILES.bromobenzene}
        x={290}
        y={128}
        scale={56}
        showLonePairs
        highlightAtoms={branch === 'para' ? para : branch === 'ortho' ? ortho : [...ortho, ...para]}
        partialCharges={[
          ...ortho.map((a) => ({ atom: a, label: 'o' })),
          ...para.map((a) => ({ atom: a, label: 'p' })),
        ]}
      />
      <Label x={W / 2} y={236} muted>−I effect: the halogen pulls electrons out (slower)</Label>
      <Label x={W / 2} y={260} muted>+R effect: lone pairs push electrons to o and p</Label>
      <Label x={W / 2} y={296} weight={600}>conc. HNO₃ / conc. H₂SO₄</Label>

      {/* Animated branching arrows to para (major) and ortho (minor) */}
      <line
        x1={238}
        y1={284}
        x2={lerp(238, 178, pBranch)}
        y2={lerp(284, 316, pBranch)}
        stroke="var(--accent)"
        strokeWidth={paraShown ? 2.4 : 1.5}
        opacity={(paraShown ? 0.85 : 0.35) + (paraShown ? pulse * 0.2 : 0)}
      />
      <line
        x1={342}
        y1={284}
        x2={lerp(342, 402, pBranch)}
        y2={lerp(284, 316, pBranch)}
        stroke="var(--fg-muted)"
        strokeWidth={orthoShown ? 2.2 : 1.5}
        opacity={orthoShown ? 0.85 : 0.35}
      />

      <g
        opacity={pProd * (paraShown ? 1 : 0.45)}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label={`Spotlight major product ${ARENE_NAMES.bromo4Nitro}`}
        onClick={() => onSelectBranch('para')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectBranch('para')
          }
        }}
      >
        <Mol smiles={ARENE_SMILES.bromo4Nitro} x={150} y={356} scale={38} showLonePairs />
        <Label x={150} y={440} weight={600}>major</Label>
        <Label x={150} y={466}>{ARENE_NAMES.bromo4Nitro}</Label>
      </g>

      <g
        opacity={pProd * (orthoShown ? 1 : 0.45)}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label={`Spotlight minor product ${ARENE_NAMES.bromo2Nitro}`}
        onClick={() => onSelectBranch('ortho')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectBranch('ortho')
          }
        }}
      >
        <Mol smiles={ARENE_SMILES.bromo2Nitro} x={430} y={356} scale={38} showLonePairs />
        <Label x={430} y={440} weight={600}>minor</Label>
        <Label x={430} y={466}>{ARENE_NAMES.bromo2Nitro}</Label>
      </g>
    </>
  )
}

function Step5({ play, cycle, reducedMotion, spotlight }: { play: number; cycle: number; reducedMotion: boolean; spotlight: boolean }) {
  const pTop = segmentProgress(play, 0.1, 0.65)
  const pBot = segmentProgress(play, 0.3, 0.85)
  const glow = reducedMotion ? 0.25 : 0.2 + 0.15 * SMath.sin(cycle * Math.PI * 2)
  return (
    <>
      <Label x={W / 2} y={28} weight={600}>Sodium couples carbon fragments in dry ether</Label>
      <Mol smiles={ARENE_SMILES.chlorobenzene} x={92} y={112} scale={38} showLonePairs />
      <Label x={202} y={120}>+</Label>
      <Mol smiles={ARENE_SMILES.chloroethane} x={254} y={112} scale={38} showLonePairs />
      <line x1={330} y1={112} x2={lerp(334, 370, pTop)} y2={112} stroke="var(--fg-muted)" strokeWidth={2} />
      <polygon points="368,106 380,112 368,118" fill="var(--fg-muted)" opacity={pTop} />
      <Label x={353} y={96}>2 Na</Label>
      <g opacity={pTop}>
        <Mol smiles={ARENE_SMILES.ethylbenzene} x={478} y={112} scale={38} highlightBonds={spotlight ? [1] : []} />
        {spotlight && <circle cx={462} cy={112} r={16} fill="var(--accent)" fillOpacity={glow} />}
      </g>
      <Label x={W / 2} y={190} weight={600}>Wurtz–Fittig: a ring bonds to a chain</Label>
      <Mol smiles={ARENE_SMILES.bromobenzene} x={110} y={262} scale={38} showLonePairs />
      <Label x={216} y={270}>+</Label>
      <Mol smiles={ARENE_SMILES.bromobenzene} x={290} y={262} scale={38} showLonePairs />
      <line x1={216} y1={300} x2={216} y2={lerp(304, 330, pBot)} stroke="var(--fg-muted)" strokeWidth={2} />
      <polygon points="210,328 222,328 216,340" fill="var(--fg-muted)" opacity={pBot} />
      <Label x={232} y={326} anchor="start">2 Na</Label>
      <g opacity={pBot}>
        <Mol smiles={ARENE_SMILES.biphenyl} x={216} y={390} scale={38} highlightBonds={spotlight ? [6] : []} />
        {spotlight && <circle cx={216} cy={390} r={16} fill="var(--accent)" fillOpacity={glow} />}
        <Label x={216} y={446}>{formulaOf(ARENE_SMILES.biphenyl)}</Label>
      </g>
      <Label x={W / 2} y={470}>Fittig: both C–X bonds break; one new C–C bond forms.</Label>
    </>
  )
}

/** Scrolly panel for Section 6.7.2: one drawing per Step, all from the lead libs and the shared organic set. */
export function HaloareneReactivity({ step, reducedMotion }: HaloareneReactivityProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const index = Math.min(Math.max(Math.trunc(step), 0), ARENE_STEP_COUNT - 1)

  const [replayCount, setReplayCount] = useState(0)
  const [siteState, setSiteState] = useState<{ step: number; idx: number | null } | null>(null)
  const [cardState, setCardState] = useState<{ step: number; idx: number | null } | null>(null)
  const [step3FocusState, setStep3FocusState] = useState<{ step: number; which: 'para' | 'meta' } | null>(null)
  const [branchState, setBranchState] = useState<{ step: number; b: 'both' | 'para' | 'ortho' } | null>(null)
  const [bondSpotlightState, setBondSpotlightState] = useState<{ step: number; on: boolean } | null>(null)

  const pinnedSite = siteState?.step === index ? siteState.idx : null
  const pinnedCard = cardState?.step === index ? cardState.idx : null
  const step3Focus = step3FocusState?.step === index ? step3FocusState.which : 'para'
  const branch = branchState?.step === index ? branchState.b : 'both'
  const bondSpotlight = bondSpotlightState?.step === index ? bondSpotlightState.on : true

  const play = useProgressPlay(`${index}-${replayCount}`, reducedMotion, 1.25)
  const cycle = useAmbientCycle(isActive, reducedMotion, 3.6, 0.35)

  let scene: ReactNode
  switch (index) {
    case 0:
      scene = (
        <Step0
          play={play}
          cycle={cycle}
          reducedMotion={reducedMotion}
          pinnedSite={pinnedSite}
          onSelectSite={(idx) =>
            setSiteState((prev) => ({
              step: index,
              idx: prev?.step === index && prev.idx === idx ? null : idx,
            }))
          }
        />
      )
      break
    case 1:
      scene = <Step1 play={play} reducedMotion={reducedMotion} />
      break
    case 2:
      scene = (
        <Step2
          play={play}
          cycle={cycle}
          reducedMotion={reducedMotion}
          pinnedCard={pinnedCard}
          onSelectCard={(idx) =>
            setCardState((prev) => ({
              step: index,
              idx: prev?.step === index && prev.idx === idx ? null : idx,
            }))
          }
        />
      )
      break
    case 3:
      scene = (
        <Step3
          play={play}
          cycle={cycle}
          reducedMotion={reducedMotion}
          focusCard={step3Focus}
          onSelectCard={(which) => setStep3FocusState({ step: index, which })}
        />
      )
      break
    case 4:
      scene = (
        <Step4
          play={play}
          cycle={cycle}
          reducedMotion={reducedMotion}
          branch={branch}
          onSelectBranch={(b) =>
            setBranchState((prev) => ({
              step: index,
              b: prev?.step === index && prev.b === b ? 'both' : b,
            }))
          }
        />
      )
      break
    default:
      scene = <Step5 play={play} cycle={cycle} reducedMotion={reducedMotion} spotlight={bondSpotlight} />
  }

  const secondaryLabel =
    index === 0
      ? 'Cycle o / p site'
      : index === 2
        ? 'Step conditions'
        : index === 3
          ? step3Focus === 'para'
            ? 'Compare meta-NO₂'
            : 'Focus para-NO₂'
          : index === 4
            ? branch === 'both'
              ? 'Focus major (para)'
              : branch === 'para'
                ? 'Focus minor (ortho)'
                : 'Show both routes'
            : index === 5
              ? 'Highlight new C–C'
              : null

  const handleSecondary = () => {
    if (index === 0) {
      const next = pinnedSite === null ? 0 : (pinnedSite + 1) % RESONANCE_SITES.length
      setSiteState({ step: index, idx: next })
    } else if (index === 2) {
      const next = pinnedCard === null ? 0 : (pinnedCard + 1) % 4
      setCardState({ step: index, idx: next })
    } else if (index === 3) {
      setStep3FocusState({ step: index, which: step3Focus === 'para' ? 'meta' : 'para' })
    } else if (index === 4) {
      const next = branch === 'both' ? 'para' : branch === 'para' ? 'ortho' : 'both'
      setBranchState({ step: index, b: next })
    } else if (index === 5) {
      setBondSpotlightState({ step: index, on: !bondSpotlight })
    }
  }

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Reactions of haloarenes, drawn one Step at a time"
        className={motionStyles.scrollySvg}
      >
        {scene}
      </svg>
      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {index === 0
            ? 'Click any ortho or para site to pin Cl lone-pair delocalisation.'
            : index === 2
              ? 'Click any card to compare NCERT hydrolysis conditions.'
              : index === 4
                ? 'Click major or minor product to isolate that EAS branch.'
                : 'Use Replay step to watch the electron flow and bond changes again.'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          {secondaryLabel && (
            <button type="button" className={motionStyles.scrollyBtn} onClick={handleSecondary}>
              {secondaryLabel}
            </button>
          )}
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayCount((c) => c + 1)}
          >
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
