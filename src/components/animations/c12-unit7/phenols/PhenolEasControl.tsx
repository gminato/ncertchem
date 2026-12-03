'use client'

import { useRef, useState, type ReactNode } from 'react'
import { CurvedArrow, deltaText } from '@/components/organic'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  PHENOL_EAS_STEP_COUNT,
  STRUCT_DISULPHONIC,
  STRUCT_O_BROMOPHENOL,
  STRUCT_O_NITROPHENOL,
  STRUCT_P_BROMOPHENOL,
  STRUCT_P_NITROPHENOL,
  STRUCT_PHENOL,
  STRUCT_PHENOL_ACTIVATED,
  STRUCT_PHENOL_PLAIN,
  STRUCT_PICRIC_ACID,
  STRUCT_TRIBROMOPHENOL,
  clampStep,
} from '@/lib/chem/c12-u7-s9-phenols'
import { SMath } from '@/lib/stable-math'
import {
  HBondNitrophenolComparison,
  PhenolRing,
  ReactionArrow,
} from './PhenolStructureSvg'
import styles from './PhenolEasControl.module.css'

export interface PhenolEasControlProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 560
const H = 470

const STEP_ALT = [
  'Phenol lone pair activates ortho and para ring carbons with delta minus and polarises approaching Br2 without FeBr3',
  'Dilute HNO3 at 298 K converts phenol into o-nitrophenol and p-nitrophenol',
  'Intramolecular hydrogen bonding makes o-nitrophenol steam volatile, while intermolecular hydrogen bonding associates p-nitrophenol molecules',
  'Direct concentrated HNO3 gives picric acid in poor yield, whereas sulphonation with concentrated H2SO4 followed by concentrated HNO3 gives high yield',
  'Br2 in CS2 at 273 K gives major p-bromophenol and minor o-bromophenol, whereas bromine water precipitates 2,4,6-tribromophenol',
] as const

function Frame({
  title,
  caption,
  children,
}: {
  title: string
  caption: string
  children: ReactNode
}) {
  return (
    <>
      <text
        x={W / 2}
        y={28}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={18}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        {title}
      </text>
      {children}
      <text
        x={W / 2}
        y={446}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        {caption}
      </text>
    </>
  )
}

function Step0({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const arrow1P = smooth01(segmentProgress(play, 0.08, 0.65))
  const arrow2P = smooth01(segmentProgress(play, 0.35, 0.92))
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const packetPt = quadPoint({ x: 222, y: 196 }, { x: 279, y: 152 }, { x: 336, y: 196 }, arrow2P)

  // Activated ortho/para ring coordinates around (164, 222) with r = 58
  const siteCoords = [
    { x: 164 + 58 * SMath.cos(-Math.PI / 6), y: 222 + 58 * SMath.sin(-Math.PI / 6) },
    { x: 164, y: 222 + 58 },
    { x: 164 + 58 * SMath.cos((-150 * Math.PI) / 180), y: 222 + 58 * SMath.sin((-150 * Math.PI) / 180) },
  ]

  return (
    <Frame
      title="-OH activates o, p positions and polarises Br₂"
      caption="No FeBr₃ needed: -OH feeds π electrons into the ring."
    >
      {!reducedMotion &&
        siteCoords.map((pt, idx) => (
          <circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r={16 + 4 * pulse}
            fill="var(--delta-minus)"
            fillOpacity={0.14 + 0.1 * pulse}
          />
        ))}
      <PhenolRing spec={STRUCT_PHENOL_ACTIVATED} cx={164} cy={222} radius={58} />

      <text
        x={164}
        y={334}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        Phenol (+R effect)
      </text>
      <text
        x={164}
        y={358}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontFamily="var(--font-sans)"
        fill="var(--delta-minus)"
      >
        {deltaText('δ− concentrated at C-2, C-4, C-6')}
      </text>

      {/* Approaching Br-Br molecule being polarised */}
      <rect
        x={308}
        y={144}
        width={224}
        height={102}
        rx={12}
        fill="var(--surface-raised)"
        stroke="var(--border)"
        strokeWidth={1.2}
      />
      <text
        x={420}
        y={166}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        Approaching Br₂ molecule
      </text>
      {!reducedMotion && (
        <circle cx={358} cy={204} r={20 + 3 * pulse} fill="var(--delta-plus)" fillOpacity={0.12} />
      )}
      <text
        x={358}
        y={204}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={19}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--delta-plus)"
      >
        {deltaText('Brδ+')}
      </text>
      <line x1={388} y1={204} x2={444} y2={204} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />
      <text
        x={476}
        y={204}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={19}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--delta-minus)"
      >
        {deltaText('Brδ−')}
      </text>

      {/* Draw curved electron-pushing arrows above the card background */}
      <CurvedArrow from={{ x: 140, y: 122 }} to={{ x: 162, y: 156 }} bend={-0.45} progress={arrow1P} />
      <CurvedArrow from={{ x: 222, y: 196 }} to={{ x: 336, y: 196 }} bend={-0.38} progress={arrow2P} />
      {!reducedMotion && arrow2P > 0.05 && arrow2P < 0.96 && (
        <circle cx={packetPt.x} cy={packetPt.y} r={4 + pulse} fill="var(--e-arrow)" opacity={0.85} />
      )}

      <rect
        x={308}
        y={270}
        width={224}
        height={34}
        rx={17}
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeWidth={1.2}
      />
      <text
        x={420}
        y={287}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--accent)"
      >
        No FeBr₃ catalyst required
      </text>
    </Frame>
  )
}

function Step1({
  play,
  cycle,
  reducedMotion,
  focusIsomer,
  onSelectIsomer,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  focusIsomer: 'both' | 'ortho' | 'para'
  onSelectIsomer: (iso: 'both' | 'ortho' | 'para') => void
}) {
  const prodOOpacity = smooth01(segmentProgress(play, 0.25, 0.8)) * (focusIsomer === 'para' ? 0.38 : 1)
  const prodPOpacity = smooth01(segmentProgress(play, 0.42, 0.96)) * (focusIsomer === 'ortho' ? 0.38 : 1)
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <Frame
      title="Dilute nitration at 298 K gives o- and p-nitrophenol"
      caption="Dilute HNO₃ at 298 K stops at mononitration."
    >
      <PhenolRing spec={STRUCT_PHENOL} cx={78} cy={200} radius={38} showName />
      <ReactionArrow x1={134} x2={244} y={200} above="Dilute HNO₃" below="298 K" />

      {!reducedMotion && (
        <circle
          cx={lerp(138, 240, smooth01(segmentProgress(play, 0.05, 0.55)))}
          cy={200}
          r={4}
          fill="var(--accent)"
          opacity={play < 0.6 ? 0.8 : 0}
        />
      )}

      <g
        opacity={prodOOpacity}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus o-nitrophenol isomer"
        onClick={() => onSelectIsomer(focusIsomer === 'ortho' ? 'both' : 'ortho')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectIsomer(focusIsomer === 'ortho' ? 'both' : 'ortho')
          }
        }}
      >
        {focusIsomer === 'ortho' && (
          <circle cx={332} cy={196} r={54 + 3 * pulse} fill="none" stroke="var(--accent)" strokeWidth={1.8} strokeDasharray="5 4" />
        )}
        <PhenolRing spec={STRUCT_O_NITROPHENOL} cx={332} cy={196} radius={34} showName nameYOffset={96} />
      </g>

      <text
        x={418}
        y={196}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={20}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        +
      </text>

      <g
        opacity={prodPOpacity}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus p-nitrophenol isomer"
        onClick={() => onSelectIsomer(focusIsomer === 'para' ? 'both' : 'para')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectIsomer(focusIsomer === 'para' ? 'both' : 'para')
          }
        }}
      >
        {focusIsomer === 'para' && (
          <circle cx={494} cy={196} r={54 + 3 * pulse} fill="none" stroke="var(--accent)" strokeWidth={1.8} strokeDasharray="5 4" />
        )}
        <PhenolRing spec={STRUCT_P_NITROPHENOL} cx={494} cy={196} radius={34} showName nameYOffset={96} />
      </g>
    </Frame>
  )
}

function Step2({
  cycle,
  reducedMotion,
}: {
  cycle: number
  reducedMotion: boolean
}) {
  const steamLift1 = reducedMotion ? 0 : (cycle * 24) % 24
  const steamLift2 = reducedMotion ? 0 : ((cycle + 0.5) * 24) % 24
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <Frame
      title="Steam distillation separates o- and p-nitrophenol"
      caption="o-Nitrophenol distils with steam; p-nitrophenol stays."
    >
      <HBondNitrophenolComparison variant="stacked" />
      {/* Rising steam wisps inside top o-nitrophenol card (bubbles only, no text) */}
      {!reducedMotion && (
        <g>
          <circle
            cx={446}
            cy={186 - steamLift1}
            r={3.2}
            fill="var(--bubble-fill)"
            stroke="var(--accent)"
            strokeWidth={1.2}
            opacity={1 - steamLift1 / 26}
          />
          <circle
            cx={468}
            cy={186 - steamLift2}
            r={2.8}
            fill="var(--bubble-fill)"
            stroke="var(--accent)"
            strokeWidth={1.2}
            opacity={1 - steamLift2 / 26}
          />
          <circle
            cx={154}
            cy={100}
            r={8 + 3 * pulse}
            fill="var(--accent)"
            fillOpacity={0.14}
          />
          <circle
            cx={253}
            cy={325}
            r={9 + 3 * pulse}
            fill="var(--accent)"
            fillOpacity={0.14}
          />
        </g>
      )}
    </Frame>
  )
}

function Step3({
  play,
  focusRoute,
  onSelectRoute,
}: {
  play: number
  focusRoute: 'both' | 'direct' | 'modern'
  onSelectRoute: (r: 'both' | 'direct' | 'modern') => void
}) {
  const step1Op = smooth01(segmentProgress(play, 0.15, 0.55))
  const step2Op = smooth01(segmentProgress(play, 0.45, 0.92))
  const topOpacity = focusRoute === 'modern' ? 0.4 : 1
  const botOpacity = focusRoute === 'direct' ? 0.4 : 1

  return (
    <Frame
      title="Picric acid: direct conc. HNO₃ vs two-step route"
      caption="Sulphonation limits oxidation; 3 -NO₂ make picric acid strong."
    >
      {/* Top card: Direct conc. HNO3 */}
      <g
        opacity={topOpacity}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus direct concentrated nitration"
        onClick={() => onSelectRoute(focusRoute === 'direct' ? 'both' : 'direct')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectRoute(focusRoute === 'direct' ? 'both' : 'direct')
          }
        }}
      >
        <rect
          x={16}
          y={52}
          width={528}
          height={162}
          rx={12}
          fill="var(--surface-raised)"
          stroke={focusRoute === 'direct' ? 'var(--caution)' : 'var(--border)'}
          strokeWidth={focusRoute === 'direct' ? 2 : 1.2}
        />
        <text x={32} y={72} fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
          Direct concentrated nitration
        </text>
        <rect x={346} y={58} width={186} height={24} rx={12} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1} />
        <text x={439} y={70} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--caution)">
          Poor yield (oxidation)
        </text>

        <PhenolRing spec={STRUCT_PHENOL_PLAIN} cx={102} cy={146} radius={24} />
        <ReactionArrow x1={154} x2={292} y={146} above="Conc. HNO₃" />
        <PhenolRing spec={STRUCT_PICRIC_ACID} cx={412} cy={146} radius={24} opacity={step1Op} />
        <text x={102} y={196} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          Phenol
        </text>
        <text x={496} y={140} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)" opacity={step1Op}>
          Picric
        </text>
        <text x={496} y={160} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)" opacity={step1Op}>
          acid
        </text>
      </g>

      {/* Bottom card: Modern two-step route */}
      <g
        opacity={botOpacity}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus modern two-step synthesis"
        onClick={() => onSelectRoute(focusRoute === 'modern' ? 'both' : 'modern')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectRoute(focusRoute === 'modern' ? 'both' : 'modern')
          }
        }}
      >
        <rect
          x={16}
          y={224}
          width={528}
          height={192}
          rx={12}
          fill="var(--surface-raised)"
          stroke={focusRoute === 'modern' ? 'var(--success)' : 'var(--border)'}
          strokeWidth={focusRoute === 'modern' ? 2 : 1.2}
        />
        <text x={32} y={244} fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
          Modern two-step synthesis
        </text>
        <rect x={410} y={230} width={122} height={24} rx={12} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1} />
        <text x={471} y={242} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--success)">
          High yield
        </text>

        <PhenolRing spec={STRUCT_PHENOL_PLAIN} cx={56} cy={318} radius={20} />
        <ReactionArrow x1={88} x2={176} y={318} above="Conc. H₂SO₄" />
        <PhenolRing spec={STRUCT_DISULPHONIC} cx={226} cy={318} radius={20} opacity={step1Op} />
        <ReactionArrow x1={314} x2={402} y={318} above="Conc. HNO₃" />
        <PhenolRing spec={STRUCT_PICRIC_ACID} cx={484} cy={318} radius={20} opacity={step2Op} />

        <text x={226} y={400} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)" opacity={step1Op}>
          Phenol-2,4-disulphonic acid
        </text>
        <text x={484} y={400} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)" opacity={step2Op}>
          Picric acid
        </text>
      </g>
    </Frame>
  )
}

function Step4({
  play,
  cycle,
  reducedMotion,
  focusMedium,
  onSelectMedium,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  focusMedium: 'both' | 'cs2' | 'water'
  onSelectMedium: (m: 'both' | 'cs2' | 'water') => void
}) {
  const monoOp = smooth01(segmentProgress(play, 0.15, 0.72))
  const triOp = smooth01(segmentProgress(play, 0.25, 0.85))
  const pptGrow = smooth01(segmentProgress(play, 0.35, 1))
  const topOpacity = focusMedium === 'water' ? 0.4 : 1
  const botOpacity = focusMedium === 'cs2' ? 0.4 : 1

  const flakes = [
    { x: 486, startY: 294, endY: 334, delay: 0 },
    { x: 500, startY: 290, endY: 330, delay: 0.2 },
    { x: 514, startY: 296, endY: 335, delay: 0.4 },
    { x: 493, startY: 298, endY: 336, delay: 0.6 },
  ]
  const pptHeight = lerp(4, 21, pptGrow)

  return (
    <Frame
      title="Solvent polarity decides mono- vs trisubstitution"
      caption="CS₂ gives monobromophenols; bromine water gives white ppt."
    >
      {/* Top card: CS2 / CHCl3 at 273 K */}
      <g
        opacity={topOpacity}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus low-polarity bromination in CS2"
        onClick={() => onSelectMedium(focusMedium === 'cs2' ? 'both' : 'cs2')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectMedium(focusMedium === 'cs2' ? 'both' : 'cs2')
          }
        }}
      >
        <rect
          x={16}
          y={46}
          width={528}
          height={196}
          rx={12}
          fill="var(--surface-raised)"
          stroke={focusMedium === 'cs2' ? 'var(--accent)' : 'var(--border)'}
          strokeWidth={focusMedium === 'cs2' ? 2 : 1.2}
        />
        <text x={32} y={64} fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
          Low-polarity (CS₂ or CHCl₃, 273 K)
        </text>

        <PhenolRing spec={STRUCT_PHENOL_PLAIN} cx={68} cy={136} radius={18} />
        <ReactionArrow x1={110} x2={216} y={136} above="Br₂ in CS₂" below="273 K" />
        <PhenolRing spec={STRUCT_O_BROMOPHENOL} cx={304} cy={126} radius={18} showName nameYOffset={76} opacity={monoOp} />
        <text x={374} y={126} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg-muted)" opacity={monoOp}>
          +
        </text>
        <PhenolRing spec={STRUCT_P_BROMOPHENOL} cx={448} cy={126} radius={18} showName nameYOffset={76} opacity={monoOp} />
      </g>

      {/* Bottom card: Bromine water */}
      <g
        opacity={botOpacity}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus aqueous bromine water trisubstitution"
        onClick={() => onSelectMedium(focusMedium === 'water' ? 'both' : 'water')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectMedium(focusMedium === 'water' ? 'both' : 'water')
          }
        }}
      >
        <rect
          x={16}
          y={248}
          width={528}
          height={186}
          rx={12}
          fill="var(--surface-raised)"
          stroke={focusMedium === 'water' ? 'var(--success)' : 'var(--border)'}
          strokeWidth={focusMedium === 'water' ? 2 : 1.2}
        />
        <text x={32} y={266} fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
          Aqueous medium (Bromine water)
        </text>

        <PhenolRing spec={STRUCT_PHENOL_PLAIN} cx={62} cy={334} radius={18} />
        <text x={116} y={334} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
          + 3 Br₂
        </text>
        <ReactionArrow x1={156} x2={244} y={334} above="H₂O" below="(aq.)" />
        <PhenolRing spec={STRUCT_TRIBROMOPHENOL} cx={324} cy={326} radius={18} showName nameYOffset={76} opacity={triOp} />
        <text x={426} y={326} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)" opacity={triOp}>
          + 3 HBr
        </text>

        {/* Precipitate flask indicator with settling crystals */}
        <rect x={474} y={290} width={54} height={74} rx={10} fill="var(--surface)" stroke="var(--bond)" strokeWidth={1.8} />
        {!reducedMotion &&
          flakes.map((f, idx) => {
            const p = (cycle + f.delay) % 1
            const cy = lerp(f.startY, f.endY, p)
            return (
              <rect
                key={idx}
                x={f.x - 2.5}
                y={cy - 2.5}
                width={5}
                height={5}
                rx={1}
                fill="var(--precipitate)"
                stroke="var(--border-strong)"
                strokeWidth={0.8}
                opacity={1 - p * 0.35}
              />
            )
          })}
        <rect x={477} y={361 - pptHeight} width={48} height={pptHeight} rx={6} fill="var(--precipitate)" />
        <text x={501} y={384} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--success)">
          White solid
        </text>
      </g>
    </Frame>
  )
}

/** Scrolly animation for Section 7.4.4(c): Nitration & Bromination control in phenol. */
export function PhenolEasControl({ step, reducedMotion }: PhenolEasControlProps) {
  const index = clampStep(step, PHENOL_EAS_STEP_COUNT)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [replay, setReplay] = useState<{ step: number; tick: number }>({ step: -1, tick: 0 })
  const [isoState, setIsoState] = useState<{ step: number; iso: 'both' | 'ortho' | 'para' }>({ step: -1, iso: 'both' })
  const [routeState, setRouteState] = useState<{ step: number; r: 'both' | 'direct' | 'modern' }>({ step: -1, r: 'both' })
  const [medState, setMedState] = useState<{ step: number; m: 'both' | 'cs2' | 'water' }>({ step: -1, m: 'both' })

  const focusIsomer = isoState.step === index ? isoState.iso : 'both'
  const focusRoute = routeState.step === index ? routeState.r : 'both'
  const focusMedium = medState.step === index ? medState.m : 'both'

  const playTick = replay.step === index ? replay.tick : 0
  const play = useProgressPlay(`${index}-${playTick}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={STEP_ALT[index]}
        className={`${styles.drawing} ${motionStyles.scrollySvg}`}
        data-step={index}
      >
        {index === 0 && <Step0 play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 1 && (
          <Step1
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
            focusIsomer={focusIsomer}
            onSelectIsomer={(iso) => setIsoState({ step: index, iso })}
          />
        )}
        {index === 2 && <Step2 cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 3 && (
          <Step3
            play={play}
            focusRoute={focusRoute}
            onSelectRoute={(r) => setRouteState({ step: index, r })}
          />
        )}
        {index === 4 && (
          <Step4
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
            focusMedium={focusMedium}
            onSelectMedium={(m) => setMedState({ step: index, m })}
          />
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {index === 0
            ? 'Watch the phenolic –OH lone pair activate o/p sites without FeBr₃.'
            : index === 1
              ? 'Click either nitrophenol product to spotlight that isomer.'
              : index === 2
                ? 'o-Nitrophenol distils with steam; p-nitrophenol forms H-bonded chains.'
                : index === 3
                  ? 'Click either route card to compare yield and sulphonation control.'
                  : 'Click CS₂ or Bromine water to compare mono- vs tribromination.'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplay((prev) => ({ step: index, tick: prev.step === index ? prev.tick + 1 : 1 }))}
          >
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
