'use client'

import {
  HELIX_RNA_STEP_COUNT,
  getHelixRnaStep,
} from './dna-helix-rna-steps'
import {
  BASE_SOFT_TONE,
  BASE_TONE,
  DoubleHelixGraphic,
  type HelixRungSpec,
} from '../s7-shared/NucleicAcidArt'
import styles from './DnaHelixAndRnaTypes.module.css'

export interface DnaHelixAndRnaTypesProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 600
const H = 480

function Step0PrimarySequence() {
  const units = [
    { x: 140, base: 'A' as const },
    { x: 256, base: 'G' as const },
    { x: 372, base: 'C' as const },
    { x: 488, base: 'T' as const },
  ]
  const phosphates = [82, 198, 314, 430]

  return (
    <g>
      {/* Top primary chain card */}
      <rect x={24} y={56} width={552} height={212} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />
      <text x={300} y={80} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Linear Nucleotide Sequence (Primary Structure)
      </text>

      {/* Sugar-Phosphate backbone rail */}
      <line x1={62} y1={196} x2={536} y2={196} stroke="var(--fg-muted)" strokeWidth={3} strokeLinecap="round" />

      {/* 5' and 3' rail ends */}
      <rect x={30} y={181} width={34} height={30} rx={8} fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x={47} y={196} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--accent)">
        5′
      </text>

      <rect x={534} y={181} width={34} height={30} rx={8} fill="var(--success-soft)" stroke="var(--success)" />
      <text x={551} y={196} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--success)">
        3′
      </text>

      {/* Phosphate nodes */}
      {phosphates.map((px, i) => (
        <g key={`p-${i}`}>
          <circle cx={px} cy={196} r={14} fill="var(--caution-soft)" stroke="var(--atom-p)" strokeWidth={1.5} />
          <text x={px} y={196} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-p)">
            P
          </text>
        </g>
      ))}

      {/* Sugar nodes + protruding bases */}
      {units.map((u) => (
        <g key={u.base}>
          <line x1={u.x} y1={178} x2={u.x} y2={150} stroke="var(--fg)" strokeWidth={2.2} />
          <rect x={u.x - 26} y={180} width={52} height={32} rx={8} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.3} />
          <text x={u.x} y={196} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill="var(--fg)">
            Sugar
          </text>
          <rect x={u.x - 24} y={108} width={48} height={40} rx={10} fill={BASE_SOFT_TONE[u.base]} stroke={BASE_TONE[u.base]} strokeWidth={1.8} />
          <text x={u.x} y={128} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={BASE_TONE[u.base]}>
            {u.base}
          </text>
        </g>
      ))}

      <text x={300} y={242} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        Bases project from C-1′ along the repeating Sugar-Phosphate rail
      </text>

      {/* Bottom comparison: sequence order determines identity */}
      <rect x={24} y={280} width={552} height={150} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />
      <text x={300} y={302} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        Base order defines a distinct polynucleotide
      </text>

      {/* Chain 1 */}
      <text x={44} y={346} dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--fg-muted)">
        Chain 1:
      </text>
      <text x={136} y={346} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--accent)">
        5′
      </text>
      {(['A', 'G', 'C', 'T'] as const).map((b, i) => (
        <g key={`c1-${i}`}>
          <rect x={162 + i * 54} y={330} width={42} height={32} rx={8} fill={BASE_SOFT_TONE[b]} stroke={BASE_TONE[b]} strokeWidth={1.5} />
          <text x={183 + i * 54} y={346} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[b]}>
            {b}
          </text>
        </g>
      ))}
      <text x={392} y={346} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--success)">
        3′
      </text>
      <text x={490} y={346} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill="var(--fg)">
        5′-A-G-C-T-3′
      </text>

      {/* Chain 2 */}
      <text x={44} y={396} dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--fg-muted)">
        Chain 2:
      </text>
      <text x={136} y={396} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--accent)">
        5′
      </text>
      {(['A', 'C', 'G', 'T'] as const).map((b, i) => (
        <g key={`c2-${i}`}>
          <rect
            x={162 + i * 54}
            y={380}
            width={42}
            height={32}
            rx={8}
            fill={BASE_SOFT_TONE[b]}
            stroke={BASE_TONE[b]}
            strokeWidth={i === 1 || i === 2 ? 2.2 : 1.5}
          />
          <text x={183 + i * 54} y={396} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[b]}>
            {b}
          </text>
        </g>
      ))}
      <text x={392} y={396} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--success)">
        3′
      </text>
      <text x={490} y={396} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--rev)">
        Different sequence
      </text>
    </g>
  )
}

function Step1BasePairing() {
  return (
    <g>
      {/* Top panel: A = T (2 H-bonds) */}
      <rect x={24} y={56} width={552} height={166} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />
      <text x={42} y={76} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        A = T Pair (2 Hydrogen Bonds)
      </text>
      <text x={558} y={76} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        Purine (2 rings) + Pyrimidine (1 ring)
      </text>

      {/* Left backbone rail tick */}
      <line x1={52} y1={104} x2={52} y2={192} stroke="var(--accent)" strokeWidth={4} strokeLinecap="round" />
      <line x1={52} y1={148} x2={84} y2={148} stroke="var(--fg)" strokeWidth={2.2} />

      {/* Purine A block (5+6 fused rings schematic) */}
      <polygon
        points="84,132 108,118 128,132 128,164 108,178 84,164"
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <polygon
        points="128,132 156,116 184,132 184,164 156,180 128,164"
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <text x={156} y={148} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill="var(--accent)">
        A
      </text>

      {/* 2 H-bonds */}
      <text x={218} y={126} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-n)">
        N-H
      </text>
      <line x1={246} y1={126} x2={348} y2={126} stroke="var(--fg)" strokeWidth={2.2} strokeDasharray="5 4" />
      <text x={378} y={126} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        O=C
      </text>

      <text x={218} y={166} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-n)">
        N:
      </text>
      <line x1={246} y1={166} x2={348} y2={166} stroke="var(--fg)" strokeWidth={2.2} strokeDasharray="5 4" />
      <text x={378} y={166} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-n)">
        H-N
      </text>

      <rect x={246} y={186} width={104} height={24} rx={12} fill="var(--accent-soft)" />
      <text x={298} y={198} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--accent)">
        2 H-bonds
      </text>

      {/* Pyrimidine T block */}
      <polygon
        points="414,132 444,116 474,132 474,164 444,180 414,164"
        fill="var(--caution-soft)"
        stroke="var(--rev)"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <text x={444} y={148} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill="var(--rev)">
        T
      </text>
      <line x1={474} y1={148} x2={548} y2={148} stroke="var(--fg)" strokeWidth={2.2} />
      <line x1={548} y1={104} x2={548} y2={192} stroke="var(--fwd)" strokeWidth={4} strokeLinecap="round" />

      {/* Bottom panel: G triple-bond C (3 H-bonds) */}
      <rect x={24} y={232} width={552} height={172} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />
      <text x={42} y={252} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fwd)">
        G ≡ C Pair (3 Hydrogen Bonds)
      </text>
      <text x={558} y={252} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        Stronger G≡C pairing
      </text>

      {/* Left backbone rail tick */}
      <line x1={52} y1={278} x2={52} y2={376} stroke="var(--accent)" strokeWidth={4} strokeLinecap="round" />
      <line x1={52} y1={320} x2={84} y2={320} stroke="var(--fg)" strokeWidth={2.2} />

      {/* Purine G block */}
      <polygon
        points="84,304 108,290 128,304 128,336 108,350 84,336"
        fill="var(--success-soft)"
        stroke="var(--fwd)"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <polygon
        points="128,304 156,288 184,304 184,336 156,352 128,336"
        fill="var(--success-soft)"
        stroke="var(--fwd)"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <text x={156} y={320} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill="var(--fwd)">
        G
      </text>

      {/* 3 H-bonds */}
      <text x={218} y={286} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        C=O
      </text>
      <line x1={246} y1={286} x2={348} y2={286} stroke="var(--fg)" strokeWidth={2.2} strokeDasharray="5 4" />
      <text x={378} y={286} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-n)">
        H-N
      </text>

      <text x={218} y={318} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-n)">
        N-H
      </text>
      <line x1={246} y1={318} x2={348} y2={318} stroke="var(--fg)" strokeWidth={2.2} strokeDasharray="5 4" />
      <text x={378} y={318} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-n)">
        :N
      </text>

      <text x={218} y={350} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-n)">
        N-H
      </text>
      <line x1={246} y1={350} x2={348} y2={350} stroke="var(--fg)" strokeWidth={2.2} strokeDasharray="5 4" />
      <text x={378} y={350} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        O=C
      </text>

      <rect x={246} y={372} width={104} height={24} rx={12} fill="var(--success-soft)" />
      <text x={298} y={384} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--fwd)">
        3 H-bonds
      </text>

      {/* Pyrimidine C block */}
      <polygon
        points="414,304 444,288 474,304 474,336 444,352 414,336"
        fill="var(--caution-soft)"
        stroke="var(--ox)"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <text x={444} y={320} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill="var(--ox)">
        C
      </text>
      <line x1={474} y1={320} x2={548} y2={320} stroke="var(--fg)" strokeWidth={2.2} />
      <line x1={548} y1={278} x2={548} y2={376} stroke="var(--fwd)" strokeWidth={4} strokeLinecap="round" />

      {/* Constant helix width caliper */}
      <line x1={52} y1={418} x2={548} y2={418} stroke="var(--accent)" strokeWidth={2} />
      <polygon points="52,418 62,413 62,423" fill="var(--accent)" />
      <polygon points="548,418 538,413 538,423" fill="var(--accent)" />
      <rect x={128} y={406} width={344} height={24} rx={12} fill="var(--surface-raised)" />
      <text x={300} y={418} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--accent)">
        Equal helix width: 1 Purine + 1 Pyrimidine
      </text>
    </g>
  )
}

const FIG_10_7_RUNGS: readonly HelixRungSpec[] = [
  { leftBase: 'G', rightBase: 'C', hBonds: 3 },
  { leftBase: 'A', rightBase: 'T', hBonds: 2 },
  { leftBase: 'T', rightBase: 'A', hBonds: 2 },
  { leftBase: 'C', rightBase: 'G', hBonds: 3 },
  { leftBase: 'G', rightBase: 'C', hBonds: 3 },
  { leftBase: 'T', rightBase: 'A', hBonds: 2 },
  { leftBase: 'A', rightBase: 'T', hBonds: 2 },
  { leftBase: 'C', rightBase: 'G', hBonds: 3 },
] as const

function Step2DoubleHelix() {
  return (
    <g>
      {/* Left panel: Antiparallel Watson-Crick helix */}
      <rect x={24} y={56} width={324} height={374} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />

      <rect x={92} y={66} width={52} height={26} rx={13} fill="var(--success-soft)" stroke="var(--fwd)" />
      <text x={118} y={79} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--fwd)">
        5′
      </text>

      <rect x={228} y={66} width={52} height={26} rx={13} fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x={254} y={79} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--accent)">
        3′
      </text>

      <DoubleHelixGraphic
        cx={186}
        yTop={102}
        height={282}
        amplitude={58}
        turns={1.5}
        rungs={FIG_10_7_RUNGS}
      />

      <rect x={92} y={394} width={52} height={26} rx={13} fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x={118} y={407} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--accent)">
        5′
      </text>

      <rect x={228} y={394} width={52} height={26} rx={13} fill="var(--success-soft)" stroke="var(--fwd)" />
      <text x={254} y={407} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--fwd)">
        3′
      </text>

      {/* Right panel: 3 core structural pillars */}
      <rect x={360} y={56} width={216} height={374} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />

      <rect x={372} y={72} width={192} height={106} rx={10} fill="var(--surface-raised)" stroke="var(--fwd)" strokeWidth={1.2} />
      <text x={468} y={96} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fwd)">
        Antiparallel Rails
      </text>
      <text x={468} y={124} textAnchor="middle" dominantBaseline="central" fontSize={15} fill="var(--fg)">
        One strand 5′ → 3′
      </text>
      <text x={468} y={150} textAnchor="middle" dominantBaseline="central" fontSize={15} fill="var(--fg)">
        Partner strand 3′ → 5′
      </text>

      <rect x={372} y={192} width={192} height={106} rx={10} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.2} />
      <text x={468} y={216} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--accent)">
        Strict H-Bond Rungs
      </text>
      <text x={468} y={244} textAnchor="middle" dominantBaseline="central" fontSize={15} fill="var(--fg)">
        A = T (2 H-bonds)
      </text>
      <text x={468} y={270} textAnchor="middle" dominantBaseline="central" fontSize={15} fill="var(--fg)">
        G ≡ C (3 H-bonds)
      </text>

      <rect x={372} y={312} width={192} height={104} rx={10} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={468} y={336} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fg)">
        Watson &amp; Crick
      </text>
      <text x={468} y={364} textAnchor="middle" dominantBaseline="central" fontSize={15} fill="var(--fg-muted)">
        1953 double helix;
      </text>
      <text x={468} y={390} textAnchor="middle" dominantBaseline="central" fontSize={15} fill="var(--fg-muted)">
        1962 Nobel (+ Wilkins)
      </text>
    </g>
  )
}

function Step3RnaAndTypes() {
  const stemPairs = [
    { y: 320, left: 'G', right: 'C', h: 3 },
    { y: 278, left: 'C', right: 'G', h: 3 },
    { y: 236, left: 'A', right: 'U', h: 2 },
    { y: 194, left: 'U', right: 'A', h: 2 },
  ] as const

  return (
    <g>
      {/* Left panel: Single-stranded RNA folding into hairpin */}
      <rect x={24} y={56} width={248} height={374} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />
      <text x={148} y={78} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill="var(--fg)">
        Single-Stranded RNA
      </text>
      <text x={148} y={102} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--field-b)">
        Uracil (U) replaces T
      </text>

      {/* Continuous single-stranded hairpin ribbon */}
      <path
        d="M 86 348 L 86 178 A 62 56 0 0 1 210 178 L 210 348"
        fill="none"
        stroke="var(--field-b)"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <text x={66} y={358} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--accent)">
        5′
      </text>
      <text x={230} y={358} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--success)">
        3′
      </text>

      {/* Loop top unpaired bases cleanly inside dome */}
      <text x={148} y={156} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--fg-muted)">
        U-C-G-A
      </text>

      {/* Intra-strand stem pairs */}
      {stemPairs.map((p, idx) => (
        <g key={`sp-${idx}`}>
          <rect x={70} y={p.y - 14} width={32} height={28} rx={7} fill="var(--surface)" stroke={BASE_TONE[p.left]} strokeWidth={1.7} />
          <text x={86} y={p.y} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={BASE_TONE[p.left]}>
            {p.left}
          </text>

          <line x1={106} y1={p.y - 3} x2={190} y2={p.y - 3} stroke="var(--fg-muted)" strokeWidth={1.6} strokeDasharray="4 3" />
          <line x1={106} y1={p.y + 3} x2={190} y2={p.y + 3} stroke="var(--fg-muted)" strokeWidth={1.6} strokeDasharray="4 3" />
          {p.h === 3 && (
            <line x1={106} y1={p.y - 9} x2={190} y2={p.y - 9} stroke="var(--fg-muted)" strokeWidth={1.5} strokeDasharray="4 3" />
          )}

          <rect x={194} y={p.y - 14} width={32} height={28} rx={7} fill="var(--surface)" stroke={BASE_TONE[p.right]} strokeWidth={1.7} />
          <text x={210} y={p.y} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={BASE_TONE[p.right]}>
            {p.right}
          </text>
        </g>
      ))}

      <text x={148} y={388} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill="var(--fg)">
        Folds back on itself
      </text>
      <text x={148} y={412} textAnchor="middle" dominantBaseline="central" fontSize={15} fill="var(--fg-muted)">
        Intra-strand A=U &amp; G≡C
      </text>

      {/* Right panel: 3 functional RNA types */}
      <rect x={284} y={56} width={292} height={374} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.3} />

      {/* 1. m-RNA */}
      <rect x={296} y={70} width={268} height={110} rx={10} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.3} />
      <text x={312} y={92} dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--accent)">
        m-RNA (Messenger)
      </text>
      <rect x={312} y={110} width={234} height={28} rx={6} fill="var(--surface)" stroke="var(--accent)" />
      <text x={429} y={124} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--fg)">
        5′- A U G - G C U - U A C -3′
      </text>
      <text x={312} y={158} dominantBaseline="central" fontSize={15} fill="var(--fg)">
        Carries DNA code to ribosome
      </text>

      {/* 2. r-RNA */}
      <rect x={296} y={188} width={268} height={110} rx={10} fill="var(--success-soft)" stroke="var(--fwd)" strokeWidth={1.3} />
      <text x={312} y={210} dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fwd)">
        r-RNA (Ribosomal)
      </text>
      <ellipse cx={354} cy={244} rx={36} ry={16} fill="var(--surface)" stroke="var(--fwd)" strokeWidth={1.8} />
      <text x={354} y={244} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--fwd)">
        Core
      </text>
      <text x={402} y={244} dominantBaseline="central" fontSize={15} fontWeight={600} fill="var(--fg)">
        Ribosome scaffold
      </text>
      <text x={312} y={278} dominantBaseline="central" fontSize={15} fill="var(--fg)">
        Site of peptide bond synthesis
      </text>

      {/* 3. t-RNA */}
      <rect x={296} y={306} width={268} height={110} rx={10} fill="var(--caution-soft)" stroke="var(--ox)" strokeWidth={1.3} />
      <text x={312} y={328} dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--ox)">
        t-RNA (Transfer)
      </text>
      <path d="M 326 364 L 350 364 L 350 348 L 368 348" fill="none" stroke="var(--ox)" strokeWidth={2.8} strokeLinecap="round" />
      <rect x={374} y={336} width={44} height={24} rx={8} fill="var(--surface)" stroke="var(--ox)" />
      <text x={396} y={348} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--ox)">
        AA
      </text>
      <text x={430} y={356} dominantBaseline="central" fontSize={15} fontWeight={600} fill="var(--fg)">
        Adaptor carrier
      </text>
      <text x={312} y={396} dominantBaseline="central" fontSize={15} fill="var(--fg)">
        Delivers amino acids to m-RNA
      </text>
    </g>
  )
}

const VIEWS = [
  Step0PrimarySequence,
  Step1BasePairing,
  Step2DoubleHelix,
  Step3RnaAndTypes,
] as const

/**
 * 4-step Scrolly animation for primary structure, Watson-Crick base pairing,
 * antiparallel DNA double helix (NCERT Fig. 10.7), and RNA single-stranded types.
 */
export function DnaHelixAndRnaTypes({ step, reducedMotion }: DnaHelixAndRnaTypesProps) {
  const spec = getHelixRnaStep(step)
  const View = VIEWS[spec.index]

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`DNA double helix and RNA types, ${spec.badge}: ${spec.title}`}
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

export { HELIX_RNA_STEP_COUNT }
