'use client'

import type { ReactNode } from 'react'
import {
  DISPLACEMENT_STEP_COUNT,
  DISPLACEMENT_STEP_TITLES,
  clampStep,
} from '@/lib/chem/c12-u9-s8-diazonium'
import {
  ArylHexagon,
  ChemArrow,
  DiazoniumStick,
  LabVessel,
} from '../s8-shared/DiazoniumArt'
import styles from './DiazoniumN2Displacement.module.css'

export interface DiazoniumN2DisplacementProps {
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

function Step0({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Frame
      title="Cold chloride in solution vs room-temp fluoroborate"
      caption="Breaking C-N expels N≡N gas, making -N₂⁺ an eager leaving group."
    >
      {/* Left card: Benzenediazonium chloride */}
      <rect x={16} y={50} width={276} height={372} rx={12} fill="var(--surface-raised)" stroke="var(--accent)" strokeWidth={1.3} />
      <rect x={30} y={62} width={248} height={28} rx={14} fill="var(--accent-soft)" />
      <text x={154} y={76} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        C₆H₅N₂⁺Cl⁻ (aq.)
      </text>

      <DiazoniumStick cx={76} cy={146} radius={26} counterion="Cl⁻" cleaving />
      <text x={154} y={196} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--delta-plus)">
        Weak C-N bond, strong N≡N
      </text>

      <LabVessel
        x={108}
        y={222}
        width={92}
        height={92}
        tempMode="cold"
        label="Cold: 273-278 K"
        subLabel="Soluble; warm -> reacts"
        reducedMotion={reducedMotion}
      />

      {/* Right card: Benzenediazonium fluoroborate */}
      <rect x={308} y={50} width={276} height={372} rx={12} fill="var(--surface-raised)" stroke="var(--success)" strokeWidth={1.3} />
      <rect x={322} y={62} width={248} height={28} rx={14} fill="var(--success-soft)" />
      <text x={446} y={76} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
        C₆H₅N₂⁺BF₄⁻ (s)
      </text>

      <DiazoniumStick cx={366} cy={146} radius={26} counterion="BF₄⁻" cleaving={false} />
      <text x={446} y={196} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--success)">
        Water-insoluble precipitate
      </text>

      <LabVessel
        x={400}
        y={222}
        width={92}
        height={92}
        tempMode="room"
        precipitate
        label="Room temp. stable"
        subLabel="Isolated as solid salt"
        reducedMotion={reducedMotion}
      />
    </Frame>
  )
}

function Step1({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Frame
      title="Sandmeyer Cu(I) salts vs Gattermann Cu powder"
      caption="Sandmeyer gives better yields than Gattermann and also installs -CN."
    >
      {/* Left: Starting ArN2+X- + escaping N2 */}
      <rect x={16} y={50} width={166} height={372} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <ArylHexagon
        cx={98}
        cy={172}
        radius={30}
        orientation="pointy"
        substituents={[{ position: 1, label: 'N₂⁺X⁻', tone: 'n', bondLength: 16 }]}
        highlightPositions={[1]}
        caption="ArN₂⁺X⁻"
        captionYOffset={56}
      />
      <LabVessel
        x={58}
        y={264}
        width={80}
        height={84}
        n2Bubbles
        tempMode="cold"
        label="N₂ escapes"
        reducedMotion={reducedMotion}
      />

      {/* Top right: Sandmeyer reaction */}
      <rect x={196} y={50} width={388} height={224} rx={12} fill="var(--surface-raised)" stroke="var(--accent)" strokeWidth={1.4} />
      <text x={212} y={72} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Sandmeyer (Cu(I) salts)
      </text>
      <rect x={456} y={59} width={114} height={25} rx={12.5} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1} />
      <text x={513} y={71.5} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--success)">
        Higher yield
      </text>

      {/* Row 1: Cu2Cl2/HCl */}
      <ChemArrow x1={212} x2={342} y={118} above="Cu₂Cl₂ / HCl" />
      <ArylHexagon cx={378} cy={118} radius={16} orientation="flat" substituents={[{ position: 1, label: 'Cl', tone: 'cl', bondLength: 11 }]} />
      <text x={442} y={118} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        ArCl + N₂↑
      </text>

      {/* Row 2: Cu2Br2/HBr */}
      <ChemArrow x1={212} x2={342} y={176} above="Cu₂Br₂ / HBr" />
      <ArylHexagon cx={378} cy={176} radius={16} orientation="flat" substituents={[{ position: 1, label: 'Br', tone: 'br', bondLength: 11 }]} />
      <text x={442} y={176} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        ArBr + N₂↑
      </text>

      {/* Row 3: CuCN/KCN */}
      <ChemArrow x1={212} x2={342} y={234} above="CuCN / KCN" />
      <ArylHexagon cx={378} cy={234} radius={16} orientation="flat" substituents={[{ position: 1, label: 'CN', tone: 'n', bondLength: 11 }]} />
      <text x={442} y={234} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        ArCN + N₂↑
      </text>

      {/* Bottom right: Gattermann reaction */}
      <rect x={196} y={286} width={388} height={136} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={212} y={308} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Gattermann (Cu powder)
      </text>
      <rect x={456} y={295} width={114} height={25} rx={12.5} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1} />
      <text x={513} y={307.5} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--caution)">
        Lower yield
      </text>

      {/* Row 1: Cu/HCl */}
      <ChemArrow x1={212} x2={342} y={348} above="Cu / HCl" />
      <ArylHexagon cx={378} cy={348} radius={14} orientation="flat" substituents={[{ position: 1, label: 'Cl', tone: 'cl', bondLength: 10 }]} />
      <text x={436} y={348} textAnchor="start" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        ArCl + N₂ + CuX
      </text>

      {/* Row 2: Cu/HBr */}
      <ChemArrow x1={212} x2={342} y={394} above="Cu / HBr" />
      <ArylHexagon cx={378} cy={394} radius={14} orientation="flat" substituents={[{ position: 1, label: 'Br', tone: 'br', bondLength: 10 }]} />
      <text x={436} y={394} textAnchor="start" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        ArBr + N₂ + CuX
      </text>
    </Frame>
  )
}

function Step2({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Frame
      title="Introducing -I (KI) and -F (HBF₄ then Δ)"
      caption="Direct iodination and fluorination fail, so diazonium salts fill the gap."
    >
      {/* Top card: Iodide */}
      <rect x={16} y={50} width={568} height={170} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={32} y={74} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Replacement by iodide (I⁻)
      </text>
      <rect x={380} y={61} width={192} height={26} rx={13} fill="var(--accent-soft)" />
      <text x={476} y={74} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--accent)">
        No Cu catalyst needed
      </text>

      <ArylHexagon cx={62} cy={148} radius={22} orientation="pointy" substituents={[{ position: 1, label: 'N₂⁺Cl⁻', tone: 'n', bondLength: 13 }]} />
      <text x={118} y={148} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        + KI
      </text>
      <ChemArrow x1={152} x2={256} y={148} above="Aqueous" below="Direct swap" />
      <ArylHexagon
        cx={304}
        cy={148}
        radius={22}
        orientation="pointy"
        substituents={[{ position: 1, label: 'I', tone: 'i', bondLength: 13 }]}
        caption="Iodobenzene"
        captionYOffset={44}
      />
      <text x={358} y={148} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        + KCl + N₂↑
      </text>
      <LabVessel x={494} y={102} width={74} height={78} n2Bubbles tempMode="cold" reducedMotion={reducedMotion} />

      {/* Bottom card: Fluoride */}
      <rect x={16} y={234} width={568} height={186} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={32} y={258} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Replacement by fluoride (F⁻)
      </text>
      <rect x={412} y={245} width={156} height={26} rx={13} fill="var(--success-soft)" />
      <text x={490} y={258} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--success)">
        Via ArN₂⁺BF₄⁻
      </text>

      <ArylHexagon cx={56} cy={340} radius={22} orientation="pointy" substituents={[{ position: 1, label: 'N₂⁺Cl⁻', tone: 'n', bondLength: 13 }]} />
      <ChemArrow x1={94} x2={182} y={340} above="+ HBF₄" below="Precipitates" />
      <ArylHexagon
        cx={228}
        cy={340}
        radius={22}
        orientation="pointy"
        substituents={[{ position: 1, label: 'N₂⁺BF₄⁻', tone: 'n', bondLength: 13 }]}
        caption="ArN₂⁺BF₄⁻ (s)"
        captionYOffset={44}
      />
      <ChemArrow x1={276} x2={366} y={340} above="Heat (Δ)" below="Decomposes" />
      <ArylHexagon
        cx={414}
        cy={340}
        radius={22}
        orientation="pointy"
        substituents={[{ position: 1, label: 'F', tone: 'f', bondLength: 13 }]}
        caption="Fluorobenzene"
        captionYOffset={44}
      />
      <text x={464} y={340} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        + BF₃ + N₂↑
      </text>
    </Frame>
  )
}

function Step3({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Frame
      title="Hydrolysis to phenol (283 K) & nitration (-NO₂)"
      caption="Keep ArN₂⁺Cl⁻ below 278 K until needed; warming to 283 K forms phenol."
    >
      {/* Top card: Warm hydrolysis at 283 K */}
      <rect x={16} y={50} width={568} height={170} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={32} y={74} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Hydrolysis by warming to 283 K
      </text>
      <rect x={402} y={61} width={168} height={26} rx={13} fill="var(--caution-soft)" />
      <text x={486} y={74} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--caution)">
        283 K breaks C-N
      </text>

      <ArylHexagon cx={62} cy={148} radius={22} orientation="pointy" substituents={[{ position: 1, label: 'N₂⁺Cl⁻', tone: 'n', bondLength: 13 }]} />
      <text x={122} y={148} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        + H₂O
      </text>
      <ChemArrow x1={160} x2={266} y={148} above="283 K" below="Warm aq." />
      <ArylHexagon
        cx={316}
        cy={148}
        radius={22}
        orientation="pointy"
        substituents={[{ position: 1, label: 'OH', tone: 'o', bondLength: 13 }]}
        caption="Phenol"
        captionYOffset={44}
      />
      <text x={368} y={148} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        + N₂↑ + HCl
      </text>
      <LabVessel x={494} y={102} width={74} height={78} n2Bubbles tempMode="warm" reducedMotion={reducedMotion} />

      {/* Bottom card: Nitrobenzene */}
      <rect x={16} y={234} width={568} height={186} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={32} y={258} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Replacement by nitro group (-NO₂)
      </text>
      <rect x={384} y={245} width={188} height={26} rx={13} fill="var(--accent-soft)" />
      <text x={478} y={258} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--accent)">
        NaNO₂(aq) + Cu + Δ
      </text>

      <ArylHexagon cx={56} cy={340} radius={22} orientation="pointy" substituents={[{ position: 1, label: 'N₂⁺Cl⁻', tone: 'n', bondLength: 13 }]} />
      <ChemArrow x1={94} x2={176} y={340} above="+ HBF₄" />
      <ArylHexagon
        cx={220}
        cy={340}
        radius={22}
        orientation="pointy"
        substituents={[{ position: 1, label: 'N₂⁺BF₄⁻', tone: 'n', bondLength: 13 }]}
        caption="Ppt. salt"
        captionYOffset={44}
      />
      <ChemArrow x1={266} x2={376} y={340} above="NaNO₂ (aq)" below="Cu, Δ" />
      <ArylHexagon
        cx={422}
        cy={340}
        radius={22}
        orientation="pointy"
        substituents={[{ position: 1, label: 'NO₂', tone: 'n', bondLength: 13 }]}
        caption="Nitrobenzene"
        captionYOffset={44}
      />
      <text x={472} y={328} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        + N₂↑
      </text>
      <text x={472} y={352} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        + NaBF₄
      </text>
    </Frame>
  )
}

function Step4() {
  return (
    <Frame
      title="Deamination to Ar-H via H₃PO₂ or ethanol"
      caption="Mild reductants oxidise themselves while leaving a clean C-H bond."
    >
      {/* Left: Starting ArN2+Cl- */}
      <rect x={16} y={54} width={166} height={364} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <ArylHexagon
        cx={99}
        cy={226}
        radius={32}
        orientation="pointy"
        substituents={[{ position: 1, label: 'N₂⁺Cl⁻', tone: 'n', bondLength: 16 }]}
        highlightPositions={[1]}
        caption="ArN₂⁺Cl⁻"
        captionYOffset={58}
        subCaption="Leaving -N₂⁺"
      />

      {/* Top right: H3PO2 */}
      <rect x={196} y={54} width={388} height={172} rx={12} fill="var(--surface-raised)" stroke="var(--success)" strokeWidth={1.3} />
      <text x={212} y={78} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Hypophosphorous acid (H₃PO₂)
      </text>
      <ChemArrow x1={210} x2={318} y={148} above="H₃PO₂ + H₂O" below="Reduces -N₂⁺" />
      <ArylHexagon
        cx={366}
        cy={152}
        radius={22}
        orientation="pointy"
        substituents={[{ position: 1, label: 'H', tone: 'success', bondLength: 13 }]}
        highlightPositions={[1]}
        caption="Arene (Ar-H)"
        captionYOffset={42}
      />
      <rect x={418} y={102} width={154} height={96} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.1} />
      <text x={495} y={124} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        Reductant oxidised:
      </text>
      <text x={495} y={150} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        H₃PO₂ → H₃PO₃
      </text>
      <text x={495} y={176} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        + N₂↑ + HCl
      </text>

      {/* Bottom right: Ethanol */}
      <rect x={196} y={246} width={388} height={172} rx={12} fill="var(--surface-raised)" stroke="var(--accent)" strokeWidth={1.3} />
      <text x={212} y={270} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Ethanol (CH₃CH₂OH)
      </text>
      <ChemArrow x1={210} x2={318} y={340} above="CH₃CH₂OH" below="Reduces -N₂⁺" />
      <ArylHexagon
        cx={366}
        cy={344}
        radius={22}
        orientation="pointy"
        substituents={[{ position: 1, label: 'H', tone: 'success', bondLength: 13 }]}
        highlightPositions={[1]}
        caption="Arene (Ar-H)"
        captionYOffset={42}
      />
      <rect x={418} y={294} width={154} height={96} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.1} />
      <text x={495} y={316} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        Reductant oxidised:
      </text>
      <text x={495} y={342} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        C₂H₅OH → CH₃CHO
      </text>
      <text x={495} y={368} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        + N₂↑ + HCl
      </text>
    </Frame>
  )
}

/**
 * 5-step Scrolly animation for Category A displacement reactions of arenediazonium salts
 * (NCERT Class 12 Unit 9 Section 9.8-9.9(A)).
 */
export function DiazoniumN2Displacement({ step, reducedMotion }: DiazoniumN2DisplacementProps) {
  const index = clampStep(step, DISPLACEMENT_STEP_COUNT)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Diazonium N2 displacement reactions, Step ${index + 1} of ${DISPLACEMENT_STEP_COUNT}: ${DISPLACEMENT_STEP_TITLES[index]}`}
      className={styles.drawing}
      data-step={index}
    >
      <g key={index} className={reducedMotion ? undefined : styles.enter}>
        {index === 0 ? <Step0 reducedMotion={reducedMotion} /> : null}
        {index === 1 ? <Step1 reducedMotion={reducedMotion} /> : null}
        {index === 2 ? <Step2 reducedMotion={reducedMotion} /> : null}
        {index === 3 ? <Step3 reducedMotion={reducedMotion} /> : null}
        {index === 4 ? <Step4 /> : null}
      </g>
    </svg>
  )
}
