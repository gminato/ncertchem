'use client'

import { BROMINATION_SCROLLY_STEPS, clampStep } from '@/lib/chem/c12-u9-s6-aniline-eas'
import {
  AmideResonanceDiagram,
  AromaticRing,
  ReactionArrow,
  ScrollyFrame,
} from './AnilineRingSvg'
import styles from './AnilineScrolly.module.css'

export interface AnilineBrominationProtectionProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 560
const H = 440

const STEP_ALT = [
  'Aniline five-structure resonance hybrid concentrates electron density (delta minus) at ortho carbons C-2 and C-6 and para carbon C-4',
  'Direct bromination of aniline with aqueous bromine water at room temperature gives a white precipitate of 2,4,6-tribromoaniline and 3 HBr',
  'Acetylation with acetic anhydride and pyridine converts aniline into acetanilide where amide resonance pulls the nitrogen lone pair toward carbonyl oxygen',
  'Monobromination of acetanilide with Br2 in acetic acid gives 4-bromoacetanilide cleanly as the major para isomer',
  'Hydrolysis of 4-bromoacetanilide with OH- or H+ removes the acetyl group and yields pure 4-bromoaniline',
] as const

function Step0Resonance() {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Aniline: +R effect activates ortho & para sites"
      caption="Five resonance structures concentrate electron density at C-2, C-4, and C-6."
    >
      {/* Main resonance hybrid on the left */}
      <AromaticRing
        cx={140}
        cy={210}
        r={48}
        highlightOP
        showLonePair
        substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
        name="Aniline hybrid"
        sublabel="Strong o/p activator"
        nameY={312}
      />

      {/* Curved electron-pushing arrow from N lone pair toward C1-N bond */}
      <path
        d="M 149 114 Q 178 132 143 150"
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <path
        d="M 148 143 L 143 150 L 151 151"
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Clear delta-minus labels outside the ortho/para vertices */}
      <text x={202} y={182} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--delta-minus)">
        δ− (o)
      </text>
      <text x={78} y={182} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--delta-minus)">
        δ− (o)
      </text>
      <text x={140} y={278} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--delta-minus)">
        δ− (p)
      </text>

      {/* Right panel: 3 key charge-separated canonical contributors */}
      <rect
        x={272}
        y={62}
        width={266}
        height={308}
        rx={12}
        fill="var(--surface-raised)"
        stroke="var(--border)"
        strokeWidth={1.5}
      />
      <text
        x={405}
        y={86}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        Key quinoid contributors
      </text>

      {/* Contributor 1: ortho C-2 */}
      <AromaticRing
        cx={340}
        cy={166}
        r={26}
        pattern="quinoid-o1"
        negativeAt={2}
        substituents={[{ pos: 1, label: 'NH₂⁺', color: 'var(--atom-n)', doubleBond: true }]}
        fontSize={15}
      />

      {/* Contributor 2: ortho C-6 */}
      <AromaticRing
        cx={468}
        cy={166}
        r={26}
        pattern="quinoid-o2"
        negativeAt={6}
        substituents={[{ pos: 1, label: 'NH₂⁺', color: 'var(--atom-n)', doubleBond: true }]}
        fontSize={15}
      />

      {/* Contributor 3: para C-4 */}
      <AromaticRing
        cx={405}
        cy={294}
        r={26}
        pattern="quinoid-p"
        negativeAt={4}
        substituents={[{ pos: 1, label: 'NH₂⁺', color: 'var(--atom-n)', doubleBond: true }]}
        fontSize={15}
      />

      <text
        x={405}
        y={354}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        + 2 Kekule forms = 5 total
      </text>
    </ScrollyFrame>
  )
}

function Step1DirectBromination() {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Direct bromination: runaway trisubstitution"
      caption="All three activated sites react at once in aqueous bromine water."
    >
      <AromaticRing
        cx={84}
        cy={186}
        r={34}
        substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
        name="Aniline"
        nameY={248}
      />

      <text
        x={152}
        y={186}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--el-Br)"
      >
        + 3 Br₂
      </text>

      <ReactionArrow
        x1={194}
        x2={296}
        y={186}
        above="Br₂ / H₂O"
        below="Room temp"
      />

      <AromaticRing
        cx={386}
        cy={186}
        r={34}
        substituents={[
          { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
          { pos: 2, label: 'Br', color: 'var(--el-Br)' },
          { pos: 4, label: 'Br', color: 'var(--el-Br)' },
          { pos: 6, label: 'Br', color: 'var(--el-Br)' },
        ]}
        name="2,4,6-Tribromoaniline"
        nameY={278}
      />

      <text
        x={498}
        y={186}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        + 3 HBr
      </text>

      {/* Precipitate observation callout */}
      <rect
        x={32}
        y={322}
        width={496}
        height={64}
        rx={12}
        fill="var(--surface-raised)"
        stroke="var(--border)"
        strokeWidth={1.5}
      />
      {/* Subtle precipitate solid cluster graphic */}
      <g transform="translate(66, 354)">
        <circle cx={-10} cy={6} r={5} fill="var(--precipitate)" stroke="var(--fg-muted)" strokeWidth={1.2} />
        <circle cx={0} cy={8} r={5.5} fill="var(--precipitate)" stroke="var(--fg-muted)" strokeWidth={1.2} />
        <circle cx={10} cy={6} r={5} fill="var(--precipitate)" stroke="var(--fg-muted)" strokeWidth={1.2} />
        <circle cx={-4} cy={-2} r={4.5} fill="var(--precipitate)" stroke="var(--fg-muted)" strokeWidth={1.2} />
        <circle cx={5} cy={-2} r={4.5} fill="var(--precipitate)" stroke="var(--fg-muted)" strokeWidth={1.2} />
      </g>
      <text
        x={96}
        y={346}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        Dense white precipitate forms immediately
      </text>
      <text
        x={96}
        y={368}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={15}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        No FeBr₃ catalyst needed; -NH₂ over-activates the ring
      </text>
    </ScrollyFrame>
  )
}

function Step2Protection() {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Step 1: Acetylate -NH₂ to moderate activation"
      caption="Acetanilide remains o/p-directing, but far less reactive than aniline."
    >
      <AromaticRing
        cx={118}
        cy={156}
        r={34}
        showLonePair
        substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
        name="Aniline"
        nameY={216}
      />

      <ReactionArrow
        x1={182}
        x2={334}
        y={156}
        above="(CH₃CO)₂O"
        below="Pyridine"
      />

      <AromaticRing
        cx={428}
        cy={156}
        r={34}
        substituents={[{ pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' }]}
        name="Acetanilide"
        sublabel="N-Phenylethanamide"
        nameY={216}
      />

      <AmideResonanceDiagram x={36} y={272} width={488} />
    </ScrollyFrame>
  )
}

function Step3Monobromination() {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Step 2: Clean para monobromination"
      caption="Moderated activation + bulky -NHCOCH₃ steer Br₂ cleanly to C-4."
    >
      <AromaticRing
        cx={126}
        cy={198}
        r={38}
        stericShield
        substituents={[{ pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' }]}
        name="Acetanilide"
        sublabel="Ortho sites shielded"
        nameY={268}
      />

      <ReactionArrow
        x1={196}
        x2={328}
        y={198}
        above="Br₂"
        below="CH₃COOH"
      />

      <AromaticRing
        cx={422}
        cy={198}
        r={38}
        stericShield
        substituents={[
          { pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' },
          { pos: 4, label: 'Br', color: 'var(--el-Br)' },
        ]}
        name="4-Bromoacetanilide"
        sublabel="Major product"
        nameY={308}
      />

      <rect
        x={24}
        y={348}
        width={512}
        height={44}
        rx={10}
        fill="var(--caution-soft)"
        stroke="var(--caution)"
        strokeWidth={1.2}
      />
      <text
        x={W / 2}
        y={370}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        Dashed arc: bulky amide hinders ortho attack → para dominates
      </text>
    </ScrollyFrame>
  )
}

function Step4Hydrolysis() {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Step 3: Hydrolysis restores free -NH₂"
      caption="Cleaving the acetyl shield isolates pure 4-bromoaniline."
    >
      <AromaticRing
        cx={128}
        cy={198}
        r={38}
        substituents={[
          { pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' },
          { pos: 4, label: 'Br', color: 'var(--el-Br)' },
        ]}
        name="4-Bromoacetanilide"
        nameY={304}
      />

      <ReactionArrow
        x1={202}
        x2={334}
        y={198}
        above="OH⁻ or H⁺"
        below="Hydrolysis"
      />

      <AromaticRing
        cx={422}
        cy={198}
        r={38}
        showLocants
        substituents={[
          { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
          { pos: 4, label: 'Br', color: 'var(--el-Br)' },
        ]}
        name="4-Bromoaniline"
        sublabel="Target monosubstituted amine"
        nameY={304}
      />

      <rect
        x={48}
        y={350}
        width={464}
        height={42}
        rx={10}
        fill="var(--success-soft)"
        stroke="var(--success)"
        strokeWidth={1.2}
      />
      <text
        x={W / 2}
        y={371}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        Protect → Substitute → Deprotect = selective control
      </text>
    </ScrollyFrame>
  )
}

export function AnilineBrominationProtection({
  step,
  reducedMotion,
}: AnilineBrominationProtectionProps) {
  const s = clampStep(step, BROMINATION_SCROLLY_STEPS)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={STEP_ALT[s]}
      className={styles.drawing}
    >
      <g key={s} className={reducedMotion ? undefined : styles.enter}>
        {s === 0 && <Step0Resonance />}
        {s === 1 && <Step1DirectBromination />}
        {s === 2 && <Step2Protection />}
        {s === 3 && <Step3Monobromination />}
        {s === 4 && <Step4Hydrolysis />}
      </g>
    </svg>
  )
}
