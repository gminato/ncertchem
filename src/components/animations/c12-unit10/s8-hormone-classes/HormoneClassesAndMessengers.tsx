'use client'

import {
  HORMONE_CLASSES_STEP_COUNT,
  HORMONE_CLASSES_STEP_TITLES,
  clampStep,
} from '@/lib/chem/c12-u10-s8-hormones'
import {
  EndocrineCapillaryFlow,
  HormoneBadgeText,
  PolypeptideChainDiagram,
  ScrollyFrame,
  SteroidRingSkeleton,
  TyrosineThyroxineDiagram,
} from '../s8-shared/HormoneArt'
import styles from './HormoneClassesAndMessengers.module.css'

export interface HormoneClassesAndMessengersProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 600
const H = 500

function Step0Overview({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Endocrine glands secrete messengers straight into blood"
      caption="Blood circulation carries hormones from ductless glands to distant receptors."
    >
      <EndocrineCapillaryFlow
        glandLabel="Endocrine Gland"
        glandSub="No duct"
        targetLabel="Target Cell"
        targetSub="Site of Action"
        messengerTone="var(--proton)"
        highlightPathway
        reducedMotion={reducedMotion}
      />

      <rect x={16} y={214} width={568} height={246} rx={14} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <HormoneBadgeText x={W / 2} y={236} label="Three chemical families transported in blood" tone="fg" size={16} weight={700} />

      {/* Card 1: Steroids */}
      <rect x={28} y={256} width={172} height={192} rx={11} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.3} />
      <HormoneBadgeText x={114} y={276} label="1. Steroids" tone="accent" size={15.5} weight={700} />
      <SteroidRingSkeleton cx={114} cy={340} bondLen={15} stroke="var(--accent)" showRingLetters={false} />
      <HormoneBadgeText x={114} y={406} label="Fused 4-ring core" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={114} y={430} label="Adrenal & gonads" tone="muted" size={15.5} weight={500} />

      {/* Card 2: Polypeptides */}
      <rect x={214} y={256} width={172} height={192} rx={11} fill="var(--surface)" stroke="var(--work)" strokeWidth={1.3} />
      <HormoneBadgeText x={300} y={276} label="2. Polypeptides" tone="success" size={15.5} weight={700} />
      <g transform="translate(300, 344) scale(0.76) translate(-300, -344)">
        <PolypeptideChainDiagram cx={300} cy={360} showMagnifiedPeptideBond={false} />
      </g>
      <HormoneBadgeText x={300} y={406} label="-CO-NH- chains" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={300} y={430} label="Insulin (51 AA)" tone="muted" size={15.5} weight={500} />

      {/* Card 3: Amino acid derivatives */}
      <rect x={400} y={256} width={172} height={192} rx={11} fill="var(--surface)" stroke="var(--el-I)" strokeWidth={1.3} />
      <HormoneBadgeText x={486} y={276} label="3. AA Derivatives" tone="i" size={15.5} weight={700} />
      <g transform="translate(486, 338) scale(0.68) translate(-486, -338)">
        <TyrosineThyroxineDiagram cx={478} cy={338} showFullConversion={false} />
      </g>
      <HormoneBadgeText x={486} y={406} label="Modified 1 AA" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={486} y={430} label="Thyroxine & Epi." tone="muted" size={15.5} weight={500} />
    </ScrollyFrame>
  )
}

function Step1Steroids({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Class 1: Steroids (fused four-ring hormones)"
      caption="Adrenal cortex and gonads build steroids on a four-ring core."
    >
      <EndocrineCapillaryFlow
        glandLabel="Cortex / Gonads"
        glandSub="Steroids"
        targetLabel="Target Cell"
        targetSub="Site of Action"
        messengerTone="var(--accent)"
        highlightPathway={false}
        reducedMotion={reducedMotion}
      />

      <rect x={16} y={214} width={568} height={246} rx={14} fill="var(--surface-raised)" stroke="var(--accent)" strokeWidth={1.5} />
      <HormoneBadgeText x={30} y={234} label="Class 1: Steroids (Fused Polycyclic Skeleton)" tone="accent" size={16} weight={700} anchor="start" />

      {/* Left structural showcase */}
      <rect x={30} y={254} width={244} height={194} rx={11} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} />
      <SteroidRingSkeleton cx={152} cy={334} bondLen={23} stroke="var(--accent)" showRingLetters />
      <HormoneBadgeText x={152} y={422} label="A-B-C-D fused 4-ring core" tone="fg" size={15.5} weight={600} />

      {/* Right NCERT examples & sources */}
      <rect x={286} y={254} width={284} height={194} rx={11} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} />
      <HormoneBadgeText x={302} y={278} label="Sources: Adrenal & gonads" tone="accent" size={15.5} weight={700} anchor="start" />
      <HormoneBadgeText x={302} y={310} label="Estradiol (estrogen)" tone="fg" size={15.5} weight={600} anchor="start" />
      <HormoneBadgeText x={302} y={340} label="Testosterone (androgen)" tone="fg" size={15.5} weight={600} anchor="start" />
      <HormoneBadgeText x={302} y={370} label="Progesterone (ovaries)" tone="fg" size={15.5} weight={600} anchor="start" />
      <HormoneBadgeText x={302} y={400} label="Glucocorticoids (cortex)" tone="fg" size={15.5} weight={600} anchor="start" />
      <HormoneBadgeText x={302} y={430} label="Mineralocorticoids (cortex)" tone="fg" size={15.5} weight={600} anchor="start" />
    </ScrollyFrame>
  )
}

function Step2Polypeptides({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Class 2: Polypeptides (peptide-linked chains)"
      caption="Chains of alpha-amino acids joined by -CO-NH- amide linkages."
    >
      <EndocrineCapillaryFlow
        glandLabel="Pancreas"
        glandSub="Polypeptides"
        targetLabel="Target Cell"
        targetSub="Site of Action"
        messengerTone="var(--work)"
        highlightPathway={false}
        reducedMotion={reducedMotion}
      />

      <rect x={16} y={214} width={568} height={246} rx={14} fill="var(--surface-raised)" stroke="var(--work)" strokeWidth={1.5} />
      <HormoneBadgeText x={30} y={234} label="Class 2: Polypeptides (-CO-NH- Peptide Bonds)" tone="success" size={16} weight={700} anchor="start" />

      {/* Left polypeptide ribbon + magnified -CO-NH- inset */}
      <rect x={30} y={254} width={274} height={194} rx={11} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} />
      <PolypeptideChainDiagram cx={167} cy={336} showMagnifiedPeptideBond />

      {/* Right NCERT examples */}
      <rect x={316} y={254} width={254} height={194} rx={11} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} />
      <rect x={330} y={268} width={226} height={32} rx={8} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.1} />
      <HormoneBadgeText x={443} y={284} label="Insulin: 51 amino acids" tone="success" size={15.5} weight={700} />

      <HormoneBadgeText x={332} y={326} label="Glucagon (raises glucose)" tone="fg" size={15.5} weight={600} anchor="start" />
      <HormoneBadgeText x={332} y={358} label="Endorphins (peptides)" tone="fg" size={15.5} weight={600} anchor="start" />
      <HormoneBadgeText x={332} y={390} label="Amide links: -CO-NH-" tone="accent" size={15.5} weight={600} anchor="start" />
      <HormoneBadgeText x={332} y={422} label="Globular coiled folding" tone="muted" size={15.5} weight={500} anchor="start" />
    </ScrollyFrame>
  )
}

function Step3AminoAcidDerivatives({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Class 3: Amino acid derivatives (modified residues)"
      caption="Iodinating tyrosine gives thyroxine; epinephrine shares this class."
    >
      <EndocrineCapillaryFlow
        glandLabel="Thyroid"
        glandSub="Modified Tyr"
        targetLabel="Target Cell"
        targetSub="Site of Action"
        messengerTone="var(--el-I)"
        highlightPathway={false}
        reducedMotion={reducedMotion}
      />

      <rect x={16} y={214} width={568} height={246} rx={14} fill="var(--surface-raised)" stroke="var(--el-I)" strokeWidth={1.5} />
      <HormoneBadgeText x={30} y={234} label="Class 3: Amino Acid Derivatives (Tyrosine Iodination)" tone="i" size={16} weight={700} anchor="start" />

      <rect x={30} y={252} width={540} height={142} rx={11} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} />
      <TyrosineThyroxineDiagram cx={300} cy={314} showFullConversion />

      <rect x={30} y={402} width={540} height={46} rx={10} fill="var(--surface)" stroke="var(--el-I)" strokeWidth={1.2} />
      <HormoneBadgeText
        x={300}
        y={425}
        label="Other NCERT examples: Epinephrine & Norepinephrine"
        tone="fg"
        size={15.5}
        weight={700}
      />
    </ScrollyFrame>
  )
}

/**
 * 4-step Scrolly animation introducing endocrine secretion and the three chemical classes of hormones
 * (NCERT Class 12 Part II Unit 10 Section 10.6).
 */
export function HormoneClassesAndMessengers({ step, reducedMotion }: HormoneClassesAndMessengersProps) {
  const index = clampStep(step, HORMONE_CLASSES_STEP_COUNT)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Hormone transport and chemical classes, Step ${index + 1} of ${HORMONE_CLASSES_STEP_COUNT}: ${HORMONE_CLASSES_STEP_TITLES[index]}`}
      className={styles.drawing}
      data-step={index}
    >
      <g key={index} className={reducedMotion ? undefined : styles.enter}>
        {index === 0 ? <Step0Overview reducedMotion={reducedMotion} /> : null}
        {index === 1 ? <Step1Steroids reducedMotion={reducedMotion} /> : null}
        {index === 2 ? <Step2Polypeptides reducedMotion={reducedMotion} /> : null}
        {index === 3 ? <Step3AminoAcidDerivatives reducedMotion={reducedMotion} /> : null}
      </g>
    </svg>
  )
}
