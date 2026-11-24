'use client'

import type { ReactNode } from 'react'
import { CurvedArrow, deltaText } from '@/components/organic'
import {
  COUPLING_SYNTHESIS_STEP_COUNT,
  COUPLING_SYNTHESIS_STEP_TITLES,
  clampStep,
} from '@/lib/chem/c12-u9-s8-diazonium'
import {
  ArylHexagon,
  AzoDimer,
  ChemArrow,
  DiazoniumStick,
  LabVessel,
} from '../s8-shared/DiazoniumArt'
import styles from './AzoCouplingAndSynthesis.module.css'

export interface AzoCouplingAndSynthesisProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 600
const H = 470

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
        y={26}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17.5}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        {title}
      </text>
      {children}
      <text
        x={W / 2}
        y={448}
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

function Step0() {
  return (
    <Frame
      title="Electrophilic attack at para C retains both nitrogens"
      caption="Activated para carbon attacks terminal N without expelling N₂ gas."
    >
      <rect x={16} y={50} width={568} height={284} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />

      <rect x={28} y={64} width={236} height={28} rx={14} fill="var(--accent-soft)" />
      <text x={146} y={78} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--accent)">
        Mild electrophile (-N⁺≡N)
      </text>

      <rect x={336} y={64} width={236} height={28} rx={14} fill="var(--success-soft)" />
      <text x={454} y={78} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--success)">
        Activated para carbon
      </text>

      {/* Left: Benzenediazonium cation */}
      <DiazoniumStick cx={88} cy={196} radius={32} counterion={null} cleaving={false} />
      <text x={196} y={160} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--delta-plus)">
        {deltaText('δ+')}
      </text>

      {/* Approach dashed interaction between terminal N (198) and para C4 (370) */}
      <line x1={216} y1={196} x2={358} y2={196} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="5 5" strokeLinecap="round" />

      {/* Right: Activated ring with para-H angled down-left */}
      <ArylHexagon
        cx={410}
        cy={196}
        radius={40}
        orientation="flat"
        ringStyle="hybrid"
        highlightPositions={[4]}
        substituents={[{ position: 1, label: 'OH / NH₂', tone: 'o', bondLength: 18 }]}
      />
      <line x1={370} y1={196} x2={346} y2={220} stroke="var(--fg)" strokeWidth={2.6} strokeLinecap="round" />
      <text x={334} y={230} textAnchor="end" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        H
      </text>
      <text x={364} y={160} textAnchor="end" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--delta-minus)">
        {deltaText('δ−')}
      </text>

      {/* Curved electron-pushing arrows */}
      <CurvedArrow from={{ x: 368, y: 184 }} to={{ x: 190, y: 184 }} bend={0.36} />
      <CurvedArrow from={{ x: 174, y: 205 }} to={{ x: 146, y: 202 }} bend={-0.48} gap={2} headSize={9} strokeWidth={2.2} />

      <text x={286} y={288} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        π electrons of partner ring form new C-N bond
      </text>

      {/* Bottom two summary cards */}
      <rect x={16} y={346} width={276} height={74} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={154} y={372} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Electrophilic Substitution
      </text>
      <text x={154} y={398} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        Couples selectively at para site
      </text>

      <rect x={308} y={346} width={276} height={74} rx={12} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.2} />
      <text x={446} y={372} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
        No N₂ gas bubbles out
      </text>
      <text x={446} y={398} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        Both N atoms stay in -N=N-
      </text>
    </Frame>
  )
}

function CouplingScene({
  partnerGroup,
  mediumAbove,
  mediumBelow,
  productName,
  dyeAppearance,
  dyeLabel,
  subNote,
  title,
  caption,
  reducedMotion,
}: {
  partnerGroup: 'OH' | 'NH₂'
  mediumAbove: string
  mediumBelow: string
  productName: string
  dyeAppearance: 'orange' | 'yellow'
  dyeLabel: string
  subNote: string
  title: string
  caption: string
  reducedMotion: boolean
}) {
  const accentColor = dyeAppearance === 'orange' ? 'var(--heat)' : 'var(--caution)'
  return (
    <Frame title={title} caption={caption}>
      {/* Row 1: Reactants + coupling arrow */}
      <rect x={16} y={50} width={568} height={134} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <DiazoniumStick cx={76} cy={116} radius={22} counterion="Cl⁻" showDetails />
      <text x={228} y={116} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        +
      </text>
      <ArylHexagon
        cx={304}
        cy={116}
        radius={22}
        orientation="flat"
        highlightPositions={[4]}
        substituents={[
          { position: 4, label: 'H', tone: 'c', bondLength: 13 },
          { position: 1, label: partnerGroup, tone: partnerGroup === 'OH' ? 'o' : 'n', bondLength: 13 },
        ]}
      />
      <ChemArrow x1={388} x2={544} y={116} above={mediumAbove} below={mediumBelow} aboveTone={accentColor} />

      {/* Row 2 left: Azo product + extended conjugation */}
      <rect x={16} y={196} width={416} height={224} rx={12} fill="var(--surface-raised)" stroke={accentColor} strokeWidth={1.4} />
      <text x={224} y={220} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        {productName}
      </text>

      <AzoDimer cx={214} cy={284} radius={24} partnerGroup={partnerGroup} dyeAppearance={dyeAppearance} />

      <text x={224} y={350} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        + Cl⁻ + H₂O (no N₂ lost)
      </text>
      <text x={224} y={384} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        {subNote}
      </text>

      {/* Row 2 right: Colorimetric dye flask */}
      <rect x={444} y={196} width={140} height={224} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <LabVessel
        x={468}
        y={230}
        width={92}
        height={94}
        dyeAppearance={dyeAppearance}
        tempMode="cold"
        label={dyeLabel}
        subLabel="Azo chromophore"
        reducedMotion={reducedMotion}
      />
    </Frame>
  )
}

function Step3() {
  const row1Groups = [
    { group: '-F', route: '(HBF₄/Δ)' },
    { group: '-Cl', route: '(Cu⁺)' },
    { group: '-Br', route: '(Cu⁺)' },
    { group: '-I', route: '(KI)' },
  ] as const
  const row2Groups = [
    { group: '-CN', route: '(CuCN)' },
    { group: '-OH', route: '(283 K)' },
    { group: '-NO₂', route: '(Cu/Δ)' },
  ] as const

  return (
    <Frame
      title="Section 9.10: Seven groups & temporary -NH₂ directing"
      caption="Install difficult substituents or use -NH₂ as a removable o/p director."
    >
      {/* Top Panel: 7 groups unlocked */}
      <rect x={16} y={48} width={568} height={116} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={32} y={68} dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Seven substituents accessible from ArN₂⁺X⁻:
      </text>

      <rect x={28} y={94} width={104} height={44} rx={10} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.2} />
      <text x={80} y={116} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        ArN₂⁺X⁻
      </text>
      <line x1={136} y1={116} x2={170} y2={116} stroke="var(--fg-muted)" strokeWidth={2.2} strokeLinecap="round" />
      <polygon points="178,116 168,111 168,121" fill="var(--fg-muted)" />

      {row1Groups.map((item, idx) => {
        const px = 186 + idx * 96
        return (
          <g key={item.group}>
            <rect x={px} y={84} width={90} height={28} rx={7} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.1} />
            <text x={px + 45} y={98} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
              {`${item.group} ${item.route}`}
            </text>
          </g>
        )
      })}
      {row2Groups.map((item, idx) => {
        const px = 186 + idx * 128
        return (
          <g key={item.group}>
            <rect x={px} y={122} width={120} height={28} rx={7} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.1} />
            <text x={px + 60} y={136} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
              {`${item.group} ${item.route}`}
            </text>
          </g>
        )
      })}

      {/* Bottom Panel: p-Toluidine -> 3,5-Dibromotoluene */}
      <rect x={16} y={174} width={568} height={248} rx={12} fill="var(--surface-raised)" stroke="var(--accent)" strokeWidth={1.3} />
      <text x={32} y={192} dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        Temporary -NH₂ trick: p-Toluidine → 3,5-Dibromotoluene
      </text>

      {/* Row 1 of synthesis snake (y = 258) */}
      <ArylHexagon
        cx={84}
        cy={258}
        radius={18}
        orientation="pointy"
        substituents={[
          { position: 1, label: 'CH₃', tone: 'c', bondLength: 10 },
          { position: 4, label: 'NH₂', tone: 'n', bondLength: 10 },
        ]}
      />
      <ChemArrow x1={134} x2={264} y={258} above="Br₂ / H₂O" below="-NH₂ directs o" />
      <ArylHexagon
        cx={344}
        cy={258}
        radius={18}
        orientation="pointy"
        substituents={[
          { position: 1, label: 'CH₃', tone: 'c', bondLength: 10 },
          { position: 3, label: 'Br', tone: 'br', bondLength: 10 },
          { position: 4, label: 'NH₂', tone: 'n', bondLength: 10 },
          { position: 5, label: 'Br', tone: 'br', bondLength: 10 },
        ]}
      />
      <ChemArrow x1={408} x2={548} y={258} above="NaNO₂ / HCl" below="273-278 K" />

      {/* Row 2 of synthesis snake (y = 368) */}
      <ArylHexagon
        cx={96}
        cy={368}
        radius={18}
        orientation="pointy"
        substituents={[
          { position: 1, label: 'CH₃', tone: 'c', bondLength: 10 },
          { position: 3, label: 'Br', tone: 'br', bondLength: 10 },
          { position: 4, label: 'N₂⁺Cl⁻', tone: 'n', bondLength: 10 },
          { position: 5, label: 'Br', tone: 'br', bondLength: 10 },
        ]}
      />
      <ChemArrow x1={160} x2={280} y={368} above="H₃PO₂ + H₂O" below="Erases -N₂⁺" />
      <ArylHexagon
        cx={348}
        cy={368}
        radius={18}
        orientation="pointy"
        highlightPositions={[4]}
        substituents={[
          { position: 1, label: 'CH₃', tone: 'c', bondLength: 10 },
          { position: 3, label: 'Br', tone: 'br', bondLength: 10 },
          { position: 5, label: 'Br', tone: 'br', bondLength: 10 },
        ]}
      />

      <rect x={410} y={324} width={166} height={84} rx={10} fill="var(--surface)" stroke="var(--success)" strokeWidth={1.2} />
      <text x={493} y={346} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
        3,5-Dibromotoluene
      </text>
      <text x={493} y={370} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        Br meta to CH₃
      </text>
      <text x={493} y={392} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        -NH₂ vanishes
      </text>
    </Frame>
  )
}

/**
 * 4-step Scrolly animation for Category B azo dye coupling and Section 9.10 synthetic power
 * (NCERT Class 12 Unit 9 Section 9.9(B)-9.10).
 */
export function AzoCouplingAndSynthesis({ step, reducedMotion }: AzoCouplingAndSynthesisProps) {
  const index = clampStep(step, COUPLING_SYNTHESIS_STEP_COUNT)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Azo coupling and aromatic synthesis, Step ${index + 1} of ${COUPLING_SYNTHESIS_STEP_COUNT}: ${COUPLING_SYNTHESIS_STEP_TITLES[index]}`}
      className={styles.drawing}
      data-step={index}
    >
      <g key={index} className={reducedMotion ? undefined : styles.enter}>
        {index === 0 ? <Step0 /> : null}
        {index === 1 ? (
          <CouplingScene
            partnerGroup="OH"
            mediumAbove="OH⁻"
            mediumBelow="Basic medium"
            productName="p-Hydroxyazobenzene (orange dye)"
            dyeAppearance="orange"
            dyeLabel="Orange dye"
            subNote="Extended conjugation across rings & -N=N-"
            title="Phenol coupling in basic OH⁻ gives an orange dye"
            caption="OH⁻ generates phenoxide, activating para attack to form p-hydroxyazobenzene."
            reducedMotion={reducedMotion}
          />
        ) : null}
        {index === 2 ? (
          <CouplingScene
            partnerGroup="NH₂"
            mediumAbove="H⁺"
            mediumBelow="Acidic medium"
            productName="p-Aminoazobenzene (yellow dye)"
            dyeAppearance="yellow"
            dyeLabel="Yellow dye"
            subNote="Extended conjugation across rings & -N=N-"
            title="Aniline coupling in acidic H⁺ gives a yellow dye"
            caption="Aniline couples at its para site in mild acid (H⁺) to yield p-aminoazobenzene."
            reducedMotion={reducedMotion}
          />
        ) : null}
        {index === 3 ? <Step3 /> : null}
      </g>
    </svg>
  )
}
