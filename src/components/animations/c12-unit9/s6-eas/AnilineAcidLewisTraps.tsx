'use client'

import { ACID_LEWIS_SCROLLY_STEPS, clampStep } from '@/lib/chem/c12-u9-s6-aniline-eas'
import {
  AromaticRing,
  NitrationBarChart,
  ReactionArrow,
  ScrollyFrame,
} from './AnilineRingSvg'
import styles from './AnilineScrolly.module.css'

export interface AnilineAcidLewisTrapsProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 560
const H = 440

const STEP_ALT = [
  'In concentrated HNO3 and H2SO4 at 288 K, aniline is protonated to the meta-directing anilinium ion C6H5NH3+',
  'Direct nitration of aniline at 288 K yields 51 percent p-nitroaniline, 47 percent m-nitroaniline, and 2 percent o-nitroaniline alongside tarry oxidation products',
  'Acetylating aniline to acetanilide blocks protonation so nitration at 288 K gives p-nitroacetanilide and hydrolysis yields clean p-nitroaniline',
  'Concentrated H2SO4 converts aniline to anilinium hydrogensulphate which on heating at 453 to 473 K forms sulphanilic acid in equilibrium with its dipolar zwitterion',
  'Aniline forms a salt with Lewis acid AlCl3 placing a positive charge on nitrogen that strongly deactivates the ring and blocks Friedel-Crafts reactions',
] as const

function Step0Protonation() {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Strong acid protonates -NH₂ into meta-directing -NH₃⁺"
      caption="Without a nitrogen lone pair, +R activation vanishes and -NH₃⁺ directs meta."
    >
      <AromaticRing
        cx={116}
        cy={196}
        r={38}
        highlightOP
        showLonePair
        substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
        name="Aniline"
        sublabel="o/p-directing (+R)"
        nameY={268}
      />

      <ReactionArrow
        x1={186}
        x2={342}
        y={196}
        above="H⁺ (HNO₃ / H₂SO₄)"
        below="288 K"
      />

      <AromaticRing
        cx={436}
        cy={196}
        r={38}
        deactivated
        highlightMeta
        substituents={[{ pos: 1, label: 'NH₃⁺', color: 'var(--acid)' }]}
        name="Anilinium ion"
        sublabel="Meta-directing (−I)"
        nameY={268}
      />

      <rect
        x={52}
        y={326}
        width={456}
        height={58}
        rx={12}
        fill="var(--caution-soft)"
        stroke="var(--caution)"
        strokeWidth={1.3}
      />
      <text
        x={W / 2}
        y={346}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        Gold rings mark meta sites (C-3, C-5) on anilinium ion
      </text>
      <text
        x={W / 2}
        y={368}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        Full positive charge on N withdraws electrons from the ring
      </text>
    </ScrollyFrame>
  )
}

function Step1NitrationSplit() {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Direct nitration at 288 K: 51% para / 47% meta / 2% ortho"
      caption="Plus dark tarry oxidation products from strong nitric acid."
    >
      {/* Three isomer structures across top */}
      <AromaticRing
        cx={96}
        cy={136}
        r={26}
        substituents={[
          { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
          { pos: 4, label: 'NO₂', color: 'var(--atom-o)' },
        ]}
        name="para (51%)"
        nameY={216}
        fontSize={15}
      />

      <text
        x={186}
        y={136}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={20}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        +
      </text>

      <AromaticRing
        cx={276}
        cy={136}
        r={26}
        substituents={[
          { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
          { pos: 3, label: 'NO₂', color: 'var(--atom-o)' },
        ]}
        name="meta (47%)"
        nameY={216}
        fontSize={15}
      />

      <text
        x={366}
        y={136}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={20}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        +
      </text>

      <AromaticRing
        cx={454}
        cy={136}
        r={26}
        substituents={[
          { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
          { pos: 2, label: 'NO₂', color: 'var(--atom-o)' },
        ]}
        name="ortho (2%)"
        nameY={216}
        fontSize={15}
      />

      {/* Exact NCERT bar chart */}
      <NitrationBarChart x={40} y={248} width={480} />
    </ScrollyFrame>
  )
}

function Step2ProtectedNitration() {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Protection via acetanilide delivers clean p-nitroaniline"
      caption="Acetylation prevents protonation to anilinium, eliminating the 47% meta split."
    >
      {/* Row 1: Protection */}
      <AromaticRing
        cx={104}
        cy={126}
        r={26}
        substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
        name="Aniline"
        nameY={176}
        fontSize={15}
      />

      <ReactionArrow
        x1={154}
        x2={278}
        y={126}
        above="(CH₃CO)₂O"
        below="Pyridine"
      />

      <AromaticRing
        cx={342}
        cy={126}
        r={26}
        substituents={[{ pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' }]}
        name="Acetanilide"
        nameY={176}
        fontSize={15}
      />

      <rect
        x={414}
        y={104}
        width={126}
        height={44}
        rx={10}
        fill="var(--success-soft)"
        stroke="var(--success)"
        strokeWidth={1.2}
      />
      <text
        x={477}
        y={126}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        Resists H⁺
      </text>

      {/* Row 2: Nitration then Hydrolysis */}
      <AromaticRing
        cx={84}
        cy={290}
        r={26}
        substituents={[{ pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' }]}
        name="Acetanilide"
        nameY={370}
        fontSize={15}
      />

      <ReactionArrow
        x1={132}
        x2={244}
        y={290}
        above="HNO₃, H₂SO₄"
        below="288 K"
      />

      <AromaticRing
        cx={298}
        cy={290}
        r={26}
        substituents={[
          { pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' },
          { pos: 4, label: 'NO₂', color: 'var(--atom-o)' },
        ]}
        name="p-Nitroacetanilide"
        nameY={370}
        fontSize={15}
      />

      <ReactionArrow
        x1={352}
        x2={446}
        y={290}
        above="OH⁻ or H⁺"
        below="Hydrolysis"
      />

      <AromaticRing
        cx={498}
        cy={290}
        r={26}
        substituents={[
          { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
          { pos: 4, label: 'NO₂', color: 'var(--atom-o)' },
        ]}
        name="p-Nitroaniline"
        nameY={370}
        fontSize={15}
      />
    </ScrollyFrame>
  )
}

function Step3Sulphonation() {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Sulphonation forms sulphanilic acid & its zwitterion"
      caption="Internal proton transfer shifts H⁺ from -SO₃H to -NH₂."
    >
      {/* Row 1: Salt formation */}
      <AromaticRing
        cx={118}
        cy={126}
        r={26}
        showLonePair
        substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
        name="Aniline"
        nameY={176}
        fontSize={15}
      />

      <ReactionArrow
        x1={174}
        x2={318}
        y={126}
        above="Conc. H₂SO₄"
        below="Acid-base salt"
      />

      <AromaticRing
        cx={418}
        cy={126}
        r={26}
        deactivated
        substituents={[{ pos: 1, label: 'NH₃⁺', counterion: 'HSO₄⁻', color: 'var(--acid)', anchor: 'start' }]}
        name="Anilinium hydrogensulphate"
        nameY={176}
        fontSize={15}
      />

      {/* Row 2: Heat 453-473 K -> Sulphanilic acid <=> Zwitterion */}
      <ReactionArrow
        x1={32}
        x2={140}
        y={290}
        above="H₂SO₄"
        below="453-473 K"
      />

      <AromaticRing
        cx={208}
        cy={290}
        r={26}
        substituents={[
          { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
          { pos: 4, label: 'SO₃H', color: 'var(--atom-s)' },
        ]}
        name="Sulphanilic acid"
        nameY={374}
        fontSize={15}
      />

      <ReactionArrow
        x1={270}
        x2={364}
        y={290}
        above="H⁺ transfer"
        equilibrium
      />

      <AromaticRing
        cx={436}
        cy={290}
        r={26}
        substituents={[
          { pos: 1, label: 'NH₃⁺', color: 'var(--atom-n)' },
          { pos: 4, label: 'SO₃⁻', color: 'var(--atom-s)' },
        ]}
        name="Zwitterion"
        nameY={374}
        fontSize={15}
      />
    </ScrollyFrame>
  )
}

function Step4FriedelCraftsLock() {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Lewis-acid lock: why aniline fails Friedel-Crafts"
      caption="Aniline coordinates to AlCl₃, placing a deactivating + charge on N."
    >
      <AromaticRing
        cx={84}
        cy={194}
        r={32}
        showLonePair
        substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
        name="Aniline"
        sublabel="Lewis base"
        nameY={252}
        fontSize={15}
      />

      <text
        x={162}
        y={156}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--caution)"
      >
        + AlCl₃
      </text>

      {/* Curved arrow from N lone pair to AlCl3 */}
      <path
        d="M 96 122 Q 130 112 150 138"
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <path
        d="M 143 136 L 151 140 L 151 131"
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2.2}
        strokeLinecap="round"
      />

      <ReactionArrow
        x1={198}
        x2={264}
        y={194}
        above="Salt"
      />

      <AromaticRing
        cx={336}
        cy={194}
        r={32}
        deactivated
        substituents={[{ pos: 1, label: 'NH₂⁺-AlCl₃⁻', color: 'var(--acid)', anchor: 'start' }]}
        name="Lewis-acid salt"
        sublabel="Strongly deactivated"
        nameY={252}
        fontSize={15}
      />

      <ReactionArrow
        x1={408}
        x2={530}
        y={194}
        above="R-X / RCOCl"
        below="No reaction"
        blocked
      />

      <rect
        x={54}
        y={322}
        width={452}
        height={58}
        rx={12}
        fill="var(--surface-raised)"
        stroke="var(--acid)"
        strokeWidth={1.5}
      />
      <text
        x={W / 2}
        y={342}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--acid)"
      >
        Friedel-Crafts alkylation &amp; acetylation are blocked
      </text>
      <text
        x={W / 2}
        y={364}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        Catalyst AlCl₃ is consumed as a salt with the basic -NH₂ group
      </text>
    </ScrollyFrame>
  )
}

export function AnilineAcidLewisTraps({
  step,
  reducedMotion,
}: AnilineAcidLewisTrapsProps) {
  const s = clampStep(step, ACID_LEWIS_SCROLLY_STEPS)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={STEP_ALT[s]}
      className={styles.drawing}
    >
      <g key={s} className={reducedMotion ? undefined : styles.enter}>
        {s === 0 && <Step0Protonation />}
        {s === 1 && <Step1NitrationSplit />}
        {s === 2 && <Step2ProtectedNitration />}
        {s === 3 && <Step3Sulphonation />}
        {s === 4 && <Step4FriedelCraftsLock />}
      </g>
    </svg>
  )
}
