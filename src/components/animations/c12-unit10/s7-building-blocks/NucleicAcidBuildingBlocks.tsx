'use client'

import {
  BUILDING_BLOCKS_STEP_COUNT,
  getBuildingBlockStep,
} from './nucleic-acid-building-blocks-steps'
import {
  HaworthPentose,
  KekuleBaseStructure,
} from '../s7-shared/NucleicAcidArt'
import styles from './NucleicAcidBuildingBlocks.module.css'

export interface NucleicAcidBuildingBlocksProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 600
const H = 480

function Step0PentoseSugars() {
  return (
    <g>
      {/* Left card: RNA beta-D-ribose */}
      <rect x={24} y={56} width={268} height={374} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />
      <text x={158} y={78} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        RNA: β-D-ribose
      </text>
      <rect x={68} y={96} width={180} height={26} rx={13} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.1} />
      <text x={158} y={109} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        C₅H₁₀O₅ (5 O atoms)
      </text>

      <HaworthPentose
        cx={162}
        cy={226}
        kind="RNA"
        scale={1.08}
        c1Attachment="OH"
        c5Mode="free-ch2oh"
        c3Mode="OH"
        highlightC2
      />

      {/* Callout arrow & badge for 2'-OH */}
      <line x1={194} y1={318} x2={194} y2={344} stroke="var(--atom-o)" strokeWidth={2} />
      <polygon points="189,338 199,338 194,347" fill="var(--atom-o)" />

      <rect x={36} y={350} width={244} height={66} rx={10} fill="var(--caution-soft)" stroke="var(--atom-o)" strokeWidth={1.3} />
      <text x={158} y={372} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-o)">
        C-2′ retains -OH group
      </text>
      <text x={158} y={398} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        Primes 1′-5′ label sugar C
      </text>

      {/* Right card: DNA beta-D-2-deoxyribose */}
      <rect x={308} y={56} width={268} height={374} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />
      <text x={442} y={78} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        DNA: β-D-2-deoxyribose
      </text>
      <rect x={352} y={96} width={180} height={26} rx={13} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.1} />
      <text x={442} y={109} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        C₅H₁₀O₄ (4 O atoms)
      </text>

      <HaworthPentose
        cx={446}
        cy={226}
        kind="DNA"
        scale={1.08}
        c1Attachment="OH"
        c5Mode="free-ch2oh"
        c3Mode="OH"
        highlightC2
      />

      <line x1={478} y1={318} x2={478} y2={344} stroke="var(--accent)" strokeWidth={2} />
      <polygon points="473,338 483,338 478,347" fill="var(--accent)" />

      <rect x={320} y={350} width={244} height={66} rx={10} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.3} />
      <text x={442} y={372} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        C-2′ has -H (no oxygen)
      </text>
      <text x={442} y={398} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        “2-deoxy” = 1 less oxygen
      </text>
    </g>
  )
}

function Step1FiveBases() {
  return (
    <g>
      {/* Section 1: Purines */}
      <text x={26} y={66} dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        Purines (two fused rings: 6-membered + 5-membered)
      </text>

      {/* Adenine Card */}
      <rect x={24} y={84} width={268} height={144} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />
      <KekuleBaseStructure symbol="A" cx={96} cy={166} scale={0.86} />
      <text x={222} y={110} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Adenine (A)
      </text>
      <text x={222} y={138} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        C₅H₅N₅
      </text>
      <rect x={166} y={156} width={112} height={26} rx={13} fill="var(--success-soft)" />
      <text x={222} y={169} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
        DNA &amp; RNA
      </text>
      <text x={222} y={204} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        Only -NH₂
      </text>

      {/* Guanine Card */}
      <rect x={308} y={84} width={268} height={144} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />
      <KekuleBaseStructure symbol="G" cx={372} cy={166} scale={0.82} />
      <text x={508} y={110} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Guanine (G)
      </text>
      <text x={508} y={138} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        C₅H₅N₅O
      </text>
      <rect x={452} y={156} width={112} height={26} rx={13} fill="var(--success-soft)" />
      <text x={508} y={169} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
        DNA &amp; RNA
      </text>
      <text x={508} y={204} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        C=O &amp; -NH₂
      </text>

      {/* Section 2: Pyrimidines */}
      <text x={26} y={248} dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--rev)">
        Pyrimidines (single 6-membered ring): T vs U methyl shift
      </text>

      {/* Cytosine Card */}
      <rect x={24} y={264} width={176} height={166} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />
      <text x={112} y={284} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Cytosine (C)
      </text>
      <KekuleBaseStructure symbol="C" cx={108} cy={350} scale={0.78} />
      <text x={112} y={412} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
        DNA &amp; RNA
      </text>

      {/* Thymine Card */}
      <rect x={212} y={264} width={176} height={166} rx={10} fill="var(--surface)" stroke="var(--rev)" strokeWidth={1.4} />
      <text x={300} y={284} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Thymine (T)
      </text>
      <KekuleBaseStructure symbol="T" cx={312} cy={350} scale={0.78} highlightMethylDiff />
      <text x={300} y={412} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--rev)">
        DNA only (-CH₃)
      </text>

      {/* Uracil Card */}
      <rect x={400} y={264} width={176} height={166} rx={10} fill="var(--surface)" stroke="var(--field-b)" strokeWidth={1.4} />
      <text x={488} y={284} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Uracil (U)
      </text>
      <KekuleBaseStructure symbol="U" cx={496} cy={350} scale={0.78} highlightMethylDiff />
      <text x={488} y={412} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--field-b)">
        RNA only (no -CH₃)
      </text>
    </g>
  )
}

function Step2Nucleoside() {
  return (
    <g>
      {/* Left: Nucleoside assembly diagram */}
      <rect x={24} y={56} width={332} height={374} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />
      <text x={190} y={80} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Nucleoside (NCERT Fig. 10.5a)
      </text>

      <rect x={36} y={102} width={162} height={30} rx={15} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.1} />
      <text x={117} y={117} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
        5′-CH₂OH stays free
      </text>

      <rect x={208} y={102} width={136} height={30} rx={15} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.1} />
      <text x={276} y={117} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        Base at C-1′
      </text>

      <line x1={250} y1={134} x2={250} y2={174} stroke="var(--accent)" strokeWidth={2} />
      <polygon points="245,168 255,168 250,177" fill="var(--accent)" />

      <HaworthPentose
        cx={190}
        cy={262}
        kind="RNA"
        scale={1.16}
        c1Attachment="Base"
        c5Mode="free-ch2oh"
        c3Mode="OH"
        highlightC1
        highlightC5
      />

      <rect x={44} y={372} width={292} height={42} rx={10} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={190} y={393} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Pentose + Base → Nucleoside
      </text>

      {/* Right: Key rules */}
      <rect x={368} y={56} width={208} height={374} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />

      <rect x={380} y={72} width={184} height={104} rx={10} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={472} y={96} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        Why primed numbers?
      </text>
      <text x={472} y={124} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        1′-5′ avoid confusion
      </text>
      <text x={472} y={150} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        with base ring atoms
      </text>

      <rect x={380} y={190} width={184} height={104} rx={10} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.2} />
      <text x={472} y={214} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        C-1′ attachment
      </text>
      <text x={472} y={242} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        Base bonds at the
      </text>
      <text x={472} y={268} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        anomeric 1′ carbon
      </text>

      <rect x={380} y={308} width={184} height={104} rx={10} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.2} />
      <text x={472} y={332} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
        Next: Phosphorylation
      </text>
      <text x={472} y={360} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        Open 5′-CH₂OH reacts
      </text>
      <text x={472} y={386} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        with H₃PO₄ at 5′
      </text>
    </g>
  )
}

function Step3Nucleotide() {
  return (
    <g>
      <rect x={24} y={56} width={352} height={374} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />
      <text x={200} y={80} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Nucleotide (NCERT Fig. 10.5b)
      </text>

      {/* Phosphate ester badge */}
      <rect x={40} y={104} width={174} height={30} rx={15} fill="var(--caution-soft)" stroke="var(--atom-p)" strokeWidth={1.2} />
      <text x={127} y={119} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-p)">
        H₃PO₄ ester at C-5′
      </text>

      {/* Phosphate group attached to 5'-CH2 */}
      <rect x={36} y={148} width={144} height={124} rx={12} fill="var(--caution-soft)" stroke="var(--atom-p)" strokeWidth={1.4} />
      <text x={54} y={214} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        ⁻O
      </text>
      <line x1={68} y1={214} x2={86} y2={214} stroke="var(--fg)" strokeWidth={2.1} />
      <circle cx={102} cy={214} r={14} fill="var(--surface)" stroke="var(--atom-p)" strokeWidth={1.6} />
      <text x={102} y={214} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-p)">
        P
      </text>
      {/* =O up */}
      <line x1={99} y1={199} x2={99} y2={178} stroke="var(--fg)" strokeWidth={1.9} />
      <line x1={105} y1={199} x2={105} y2={178} stroke="var(--fg)" strokeWidth={1.9} />
      <text x={102} y={165} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        O
      </text>
      {/* -O- down */}
      <line x1={102} y1={229} x2={102} y2={245} stroke="var(--fg)" strokeWidth={2.1} />
      <text x={102} y={258} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        O⁻
      </text>
      {/* -O- right to 5'-CH2 */}
      <line x1={116} y1={214} x2={140} y2={214} stroke="var(--fg)" strokeWidth={2.1} />
      <text x={152} y={214} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        O
      </text>
      <line x1={164} y1={214} x2={184} y2={218} stroke="var(--fg)" strokeWidth={2.3} />

      <HaworthPentose
        cx={264}
        cy={262}
        kind="RNA"
        scale={1.08}
        c1Attachment="Base"
        c5Mode="ch2-open"
        c3Mode="OH"
      />

      <rect x={32} y={372} width={336} height={42} rx={10} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={200} y={393} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Nucleoside + Phosphoric acid → Nucleotide
      </text>

      {/* Right summary cards */}
      <rect x={388} y={56} width={188} height={374} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />

      <rect x={400} y={76} width={164} height={98} rx={10} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={482} y={102} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        3 Parts Assembled
      </text>
      <text x={482} y={128} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        Base + Pentose
      </text>
      <text x={482} y={154} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        + Phosphate (5′)
      </text>

      <rect x={400} y={192} width={164} height={98} rx={10} fill="var(--caution-soft)" stroke="var(--atom-p)" strokeWidth={1.2} />
      <text x={482} y={218} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-p)">
        Phosphate Site
      </text>
      <text x={482} y={244} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        Esterified only at
      </text>
      <text x={482} y={270} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        the C-5′ position
      </text>

      <rect x={400} y={308} width={164} height={98} rx={10} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.2} />
      <text x={482} y={334} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        Free 3′-OH Handle
      </text>
      <text x={482} y={360} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        Ready to link to
      </text>
      <text x={482} y={386} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
        next 5′ phosphate
      </text>
    </g>
  )
}

function Step4Dinucleotide() {
  return (
    <g>
      {/* Left dinucleotide diagram (NCERT Fig. 10.6) */}
      <rect x={24} y={56} width={376} height={374} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />

      {/* 5' end badge */}
      <rect x={36} y={66} width={144} height={28} rx={14} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.2} />
      <text x={108} y={80} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        5′ end of chain
      </text>

      {/* Top 5' phosphate */}
      <rect x={36} y={98} width={144} height={38} rx={10} fill="var(--caution-soft)" stroke="var(--atom-p)" strokeWidth={1.2} />
      <text x={108} y={117} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-p)">
        ⁻O-P(=O)(O⁻)-O
      </text>
      <line x1={180} y1={114} x2={208} y2={114} stroke="var(--fg)" strokeWidth={2.1} />

      {/* Upper pentose (C3' at x = 264 - 30*0.72 = 242.4) */}
      <HaworthPentose
        cx={264}
        cy={142}
        kind="RNA"
        scale={0.72}
        showPrimes
        c1Attachment="Base"
        c5Mode="ch2-open"
        c3Mode="bridge-down"
      />

      {/* Middle 5'-3' Phosphodiester Linkage capsule centered along x = 242.4 */}
      <rect x={162} y={204} width={142} height={74} rx={12} fill="var(--caution-soft)" stroke="var(--atom-p)" strokeWidth={1.5} />
      <line x1={242.4} y1={182} x2={242.4} y2={208} stroke="var(--fg)" strokeWidth={2.2} />
      <text x={242.4} y={217} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        O
      </text>
      <line x1={242.4} y1={225} x2={242.4} y2={232} stroke="var(--fg)" strokeWidth={2.1} />
      <circle cx={242.4} cy={241} r={11.5} fill="var(--surface)" stroke="var(--atom-p)" strokeWidth={1.5} />
      <text x={242.4} y={241} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-p)">
        P
      </text>
      {/* -O- left and =O right */}
      <line x1={229} y1={241} x2={212} y2={241} stroke="var(--fg)" strokeWidth={2} />
      <text x={192} y={241} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        O⁻
      </text>
      <line x1={255} y1={238} x2={272} y2={238} stroke="var(--fg)" strokeWidth={1.8} />
      <line x1={255} y1={244} x2={272} y2={244} stroke="var(--fg)" strokeWidth={1.8} />
      <text x={286} y={241} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        O
      </text>
      {/* down to O then lower 5' CH2 */}
      <line x1={242.4} y1={253} x2={242.4} y2={260} stroke="var(--fg)" strokeWidth={2.1} />
      <text x={242.4} y={268} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        O
      </text>
      <line x1={242.4} y1={276} x2={242.4} y2={294} stroke="var(--fg)" strokeWidth={2.2} />

      {/* Phosphodiester label on left with generous gap before capsule */}
      <text x={86} y={216} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-p)">
        5′-3′
      </text>
      <text x={86} y={240} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Phosphodiester
      </text>
      <text x={86} y={264} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        linkage
      </text>

      {/* Lower pentose (C4' at x = 278.4 - 50*0.72 = 242.4 -> exact vertical alignment!) */}
      <HaworthPentose
        cx={278.4}
        cy={334}
        kind="RNA"
        scale={0.72}
        showPrimes
        c1Attachment="Base"
        c5Mode="ch2-open"
        c3Mode="OH"
      />

      {/* 3' end badge */}
      <rect x={172} y={396} width={168} height={26} rx={13} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.2} />
      <text x={256} y={409} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
        3′ end of chain
      </text>

      {/* Right panel: Simplified repeating backbone */}
      <rect x={412} y={56} width={164} height={374} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />
      <text x={494} y={82} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Repeating Chain
      </text>

      {/* Vertical Sugar-Phosphate diagram */}
      <rect x={450} y={108} width={88} height={28} rx={8} fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x={494} y={122} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--accent)">
        5′ Base 1
      </text>
      <line x1={494} y1={136} x2={494} y2={152} stroke="var(--fg)" strokeWidth={2} />
      <rect x={454} y={152} width={80} height={28} rx={8} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={494} y={166} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill="var(--fg)">
        Sugar
      </text>
      <line x1={494} y1={180} x2={494} y2={196} stroke="var(--fg)" strokeWidth={2} />
      <rect x={442} y={196} width={104} height={28} rx={14} fill="var(--caution-soft)" stroke="var(--atom-p)" />
      <text x={494} y={210} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-p)">
        Phosphate
      </text>
      <line x1={494} y1={224} x2={494} y2={240} stroke="var(--fg)" strokeWidth={2} />
      <rect x={454} y={240} width={80} height={28} rx={8} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={494} y={254} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill="var(--fg)">
        Sugar
      </text>
      <line x1={494} y1={268} x2={494} y2={284} stroke="var(--fg)" strokeWidth={2} />
      <rect x={450} y={284} width={88} height={28} rx={8} fill="var(--success-soft)" stroke="var(--success)" />
      <text x={494} y={298} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--success)">
        Base 2 (3′)
      </text>

      <rect x={424} y={332} width={140} height={82} rx={10} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={494} y={356} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--fg)">
        5′ → 3′ Polarity
      </text>
      <text x={494} y={380} textAnchor="middle" dominantBaseline="central" fontSize={15} fill="var(--fg-muted)">
        Two ester links
      </text>
      <text x={494} y={402} textAnchor="middle" dominantBaseline="central" fontSize={15} fill="var(--fg-muted)">
        per phosphate
      </text>
    </g>
  )
}

const VIEWS = [
  Step0PentoseSugars,
  Step1FiveBases,
  Step2Nucleoside,
  Step3Nucleotide,
  Step4Dinucleotide,
] as const

/**
 * 5-step Scrolly animation for NCERT Section 10.5.1-10.5.2 chemical composition,
 * nucleoside/nucleotide assembly (Fig. 10.5), and 5'-3' phosphodiester linkage (Fig. 10.6).
 */
export function NucleicAcidBuildingBlocks({ step, reducedMotion }: NucleicAcidBuildingBlocksProps) {
  const spec = getBuildingBlockStep(step)
  const View = VIEWS[spec.index]

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Nucleic acid building blocks, ${spec.badge}: ${spec.title}`}
      className={styles.drawing}
      data-step={spec.index}
    >
      <rect x={14} y={10} width={108} height={28} rx={14} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.2} />
      <text
        x={68}
        y={24}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        {spec.badge}
      </text>
      <text
        x={134}
        y={24}
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        {spec.title}
      </text>

      <rect x={14} y={46} width={572} height={390} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.3} />

      <g key={spec.index} className={reducedMotion ? undefined : styles.enter}>
        <View />
      </g>

      <text
        x={W / 2}
        y={456}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        {spec.footer}
      </text>
    </svg>
  )
}

export { BUILDING_BLOCKS_STEP_COUNT }
