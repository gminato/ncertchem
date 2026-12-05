'use client'

import {
  PEPTIDE_BOND_STEP_ALTS,
  PEPTIDE_BOND_STEP_COUNT,
  STEP_0_MONOMER_ALIGNMENT,
  STEP_1_DIPEPTIDE,
  STEP_2_OLIGOMER_SERIES,
  STEP_3_SCALE_LADDER,
} from './peptide-bond-steps'
import stageStyles from '@/components/animations/c12-stage.module.css'

const W = 600
const H = 448

const FONT = 'var(--font-sans)'
const MONO = 'var(--font-mono)'

function Pill({
  x,
  y,
  w,
  h = 34,
  text,
  fill = 'var(--surface-raised)',
  stroke = 'var(--border)',
  color = 'var(--fg)',
}: {
  x: number
  y: number
  w: number
  h?: number
  text: string
  fill?: string
  stroke?: string
  color?: string
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth={1.5} />
      <text
        x={x + w / 2}
        y={y + h / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily={FONT}
        fill={color}
      >
        {text}
      </text>
    </g>
  )
}

/** Step 0: Glycine and Alanine aligned head-to-tail for H2O condensation. */
function Step0() {
  return (
    <g>
      <text x={W / 2} y={28} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Aligning Reactive Ends: Glycine + Alanine
      </text>

      {/* Left monomer card: Glycine */}
      <rect x={16} y={48} width={268} height={240} rx={14} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={150} y={76} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        {STEP_0_MONOMER_ALIGNMENT.leftName} ({STEP_0_MONOMER_ALIGNMENT.leftAbbr})
      </text>

      {/* Glycine skeleton at y = 160 */}
      <text x={52} y={160} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        H₂N
      </text>
      <line x1={74} y1={160} x2={98} y2={160} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={118} y={160} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH
      </text>
      {/* Side chain R1 = -H */}
      <line x1={118} y1={174} x2={118} y2={208} stroke="var(--bond)" strokeWidth={2} />
      <rect x={78} y={210} width={80} height={30} rx={8} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.3} />
      <text x={118} y={225} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        R₁ = H
      </text>

      {/* Glycine C=O */}
      <line x1={136} y1={160} x2={172} y2={160} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={184} y={160} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        C
      </text>
      <line x1={181} y1={144} x2={181} y2={116} stroke="var(--bond)" strokeWidth={2} />
      <line x1={187} y1={144} x2={187} y2={116} stroke="var(--bond)" strokeWidth={2} />
      <text x={184} y={104} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>

      {/* Glycine -OH */}
      <line x1={196} y1={160} x2={228} y2={160} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={252} y={160} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
        OH
      </text>
      <text x={150} y={268} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Carboxyl −COOH donor
      </text>

      {/* Right monomer card: Alanine */}
      <rect x={316} y={48} width={268} height={240} rx={14} fill="var(--surface)" stroke="var(--ox)" strokeWidth={1.6} />
      <text x={450} y={76} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--ox)">
        {STEP_0_MONOMER_ALIGNMENT.rightName} ({STEP_0_MONOMER_ALIGNMENT.rightAbbr})
      </text>

      {/* Alanine skeleton at y = 160 */}
      <text x={346} y={160} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
        H
      </text>
      <line x1={358} y1={160} x2={382} y2={160} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={402} y={160} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        NH
      </text>
      <line x1={422} y1={160} x2={446} y2={160} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={464} y={160} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH
      </text>

      {/* Side chain R2 = -CH3 */}
      <line x1={464} y1={174} x2={464} y2={208} stroke="var(--bond)" strokeWidth={2} />
      <rect x={410} y={210} width={108} height={30} rx={8} fill="var(--caution-soft)" stroke="var(--ox)" strokeWidth={1.3} />
      <text x={464} y={225} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--ox)">
        R₂ = −CH₃
      </text>

      {/* Alanine -COOH */}
      <line x1={480} y1={160} x2={504} y2={160} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={540} y={160} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        COOH
      </text>
      <text x={450} y={268} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Amino −NH₂ acceptor
      </text>

      {/* Dotted condensation halo bridging Gly -OH and Ala H- */}
      <rect
        x={228}
        y={136}
        width={138}
        height={48}
        rx={24}
        fill="var(--highlight)"
        stroke="var(--proton)"
        strokeWidth={2}
        strokeDasharray="5 4"
      />

      {/* Callout below halo */}
      <line x1={297} y1={184} x2={297} y2={308} stroke="var(--proton)" strokeWidth={2} strokeDasharray="4 3" />
      <rect x={182} y={308} width={236} height={36} rx={18} fill="var(--caution-soft)" stroke="var(--proton)" strokeWidth={1.6} />
      <text x={300} y={326} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
        Condensation loses 1 H₂O
      </text>

      {/* Bottom status strip */}
      <Pill x={20} y={384} w={172} text="Monomers: 2" fill="var(--accent-soft)" stroke="var(--accent)" color="var(--accent)" />
      <Pill x={210} y={384} w={180} text="Peptide links: 0" />
      <Pill x={408} y={384} w={172} text="Head-to-tail ready" fill="var(--success-soft)" stroke="var(--success)" color="var(--success)" />
    </g>
  )
}

/** Step 1: H2O eliminated, planar amide peptide linkage (-CO-NH-) yields Gly-Ala. */
function Step1() {
  return (
    <g>
      <text x={W / 2} y={28} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Forging the Peptide Bond: {STEP_1_DIPEPTIDE.productName} ({STEP_1_DIPEPTIDE.abbreviation})
      </text>

      {/* Eliminated H2O drifting upward */}
      <rect x={236} y={50} width={128} height={38} rx={19} fill="var(--liquid)" stroke="var(--liquid-edge)" strokeWidth={1.8} />
      <text x={300} y={69} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        −H₂O lost
      </text>
      <line x1={300} y1={128} x2={300} y2={98} stroke="var(--liquid-edge)" strokeWidth={2.4} strokeDasharray="4 3" />
      <polygon points="300,90 293,102 307,102" fill="var(--liquid-edge)" />

      {/* Main dipeptide card */}
      <rect x={16} y={132} width={568} height={224} rx={14} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.6} />

      {/* Highlighted Peptide Linkage (-CO-NH-) box */}
      <rect
        x={204}
        y={144}
        width={144}
        height={104}
        rx={12}
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeWidth={2.2}
      />
      <text x={276} y={270} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Peptide linkage (−CO−NH−)
      </text>

      {/* Free -NH2 left end */}
      <rect x={28} y={180} width={62} height={36} rx={10} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.5} />
      <text x={59} y={198} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        H₂N
      </text>
      <text x={32} y={248} textAnchor="start" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--success)">
        Free −NH₂
      </text>

      {/* Gly CH2 */}
      <line x1={90} y1={198} x2={120} y2={198} stroke="var(--bond)" strokeWidth={2.6} />
      <text x={146} y={198} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH₂
      </text>
      <line x1={172} y1={198} x2={220} y2={198} stroke="var(--bond)" strokeWidth={2.6} />

      {/* Carbonyl C=O inside peptide box */}
      <text x={234} y={198} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        C
      </text>
      <line x1={231} y1={182} x2={231} y2={164} stroke="var(--atom-o)" strokeWidth={2} />
      <line x1={237} y1={182} x2={237} y2={164} stroke="var(--atom-o)" strokeWidth={2} />
      <text x={234} y={154} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>

      {/* New C-N peptide amide bond */}
      <line x1={246} y1={198} x2={302} y2={198} stroke="var(--accent)" strokeWidth={4} strokeLinecap="round" />

      {/* Amide N-H inside peptide box */}
      <text x={318} y={198} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        N
      </text>
      <line x1={318} y1={212} x2={318} y2={228} stroke="var(--bond)" strokeWidth={2} />
      <text x={318} y={236} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        H
      </text>

      {/* Ala CH(CH3) */}
      <line x1={332} y1={198} x2={406} y2={198} stroke="var(--bond)" strokeWidth={2.6} />
      <text x={426} y={198} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH
      </text>
      <line x1={426} y1={212} x2={426} y2={242} stroke="var(--bond)" strokeWidth={2} />
      <rect x={392} y={244} width={68} height={30} rx={8} fill="var(--caution-soft)" stroke="var(--ox)" strokeWidth={1.3} />
      <text x={426} y={259} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--ox)">
        CH₃
      </text>

      {/* Free -COOH right end */}
      <line x1={444} y1={198} x2={482} y2={198} stroke="var(--bond)" strokeWidth={2.6} />
      <rect x={484} y={180} width={86} height={36} rx={10} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.5} />
      <text x={527} y={198} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        COOH
      </text>
      <text x={568} y={248} textAnchor="end" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--success)">
        Free −COOH
      </text>

      <text x={300} y={326} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Directional chain: Gly-Ala ≠ Ala-Gly
      </text>

      {/* Bottom strip */}
      <Pill x={20} y={384} w={172} text="Residues: n = 2" fill="var(--accent-soft)" stroke="var(--accent)" color="var(--accent)" />
      <Pill x={206} y={384} w={188} text="Peptide links: 1" fill="var(--success-soft)" stroke="var(--success)" color="var(--success)" />
      <Pill x={408} y={384} w={172} text="Class: Dipeptide" />
    </g>
  )
}

/** Step 2: Chain growth from Dipeptide (2) to Hexapeptide (6) showing n - 1 linkage count. */
function Step2() {
  const beadColors = [
    'var(--accent)',
    'var(--ox)',
    'var(--fwd)',
    'var(--field-b)',
    'var(--proton)',
    'var(--work)',
  ]

  return (
    <g>
      <text x={W / 2} y={28} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Chain Growth: n Amino Acids Have n − 1 Peptide Links
      </text>

      {STEP_2_OLIGOMER_SERIES.map((row, rowIdx) => {
        const yTop = 48 + rowIdx * 62
        const cy = yTop + 26
        const beadStart = 166
        const beadSpacing = 44

        return (
          <g key={row.term}>
            <rect
              x={16}
              y={yTop}
              width={568}
              height={52}
              rx={10}
              fill="var(--surface)"
              stroke={rowIdx === 4 ? 'var(--accent)' : 'var(--border)'}
              strokeWidth={rowIdx === 4 ? 1.8 : 1.3}
            />
            <text x={30} y={cy} dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
              {row.term}
            </text>

            {/* Peptide bridges */}
            {Array.from({ length: row.peptideLinkages }, (_, bIdx) => {
              const x1 = beadStart + bIdx * beadSpacing + 14
              const x2 = beadStart + (bIdx + 1) * beadSpacing - 14
              return (
                <g key={`link-${bIdx}`}>
                  <line x1={x1} y1={cy} x2={x2} y2={cy} stroke="var(--accent)" strokeWidth={4} strokeLinecap="round" />
                  <circle cx={(x1 + x2) / 2} cy={cy} r={3.5} fill="var(--proton)" />
                </g>
              )
            })}

            {/* Amino acid residue beads */}
            {Array.from({ length: row.residues }, (_, rIdx) => {
              const bx = beadStart + rIdx * beadSpacing
              const col = beadColors[rIdx % beadColors.length]
              return (
                <g key={`bead-${rIdx}`}>
                  <circle cx={bx} cy={cy} r={14} fill={col} fillOpacity={0.2} stroke={col} strokeWidth={2} />
                  <text
                    x={bx}
                    y={cy}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={16}
                    fontWeight={700}
                    fontFamily={MONO}
                    fill={col}
                  >
                    {rIdx + 1}
                  </text>
                </g>
              )
            })}

            {/* Live count badge on right */}
            <rect x={428} y={yTop + 9} width={144} height={34} rx={17} fill="var(--surface-raised)" stroke="var(--border)" />
            <text
              x={500}
              y={cy}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={16}
              fontWeight={700}
              fontFamily={FONT}
              fill="var(--accent)"
            >
              {row.residues} aa · {row.peptideLinkages} link{row.peptideLinkages > 1 ? 's' : ''}
            </text>
          </g>
        )
      })}

      {/* Bottom rule pill */}
      <Pill
        x={32}
        y={374}
        w={536}
        h={42}
        text="Formula: n residues → (n − 1) covalent −CO−NH− linkages"
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        color="var(--accent)"
      />
    </g>
  )
}

/** Step 3: Scale ladder (Short peptides -> Polypeptide > 10 -> Protein > 100 / >10,000 u) + Insulin 51 aa. */
function Step3() {
  return (
    <g>
      <text x={W / 2} y={28} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Polypeptide vs Protein Scale (and Insulin)
      </text>

      {/* Three classification tiers */}
      {/* Tier 1: Short peptides */}
      <rect x={16} y={54} width={174} height={154} rx={12} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.5} />
      <text x={103} y={82} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Oligopeptides
      </text>
      <text x={103} y={114} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={MONO} fill="var(--accent)">
        2 to 6 residues
      </text>
      <text x={103} y={142} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
        1 to 5 links
      </text>
      <text x={103} y={182} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Di- to hexapeptides
      </text>

      {/* Tier 2: Polypeptide */}
      <rect x={206} y={54} width={186} height={154} rx={12} fill="var(--surface)" stroke="var(--ox)" strokeWidth={1.7} />
      <text x={299} y={82} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--ox)">
        Polypeptide
      </text>
      <text x={299} y={114} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={MONO} fill="var(--fg)">
        {STEP_3_SCALE_LADDER.polypeptideThreshold} residues
      </text>
      <text x={299} y={142} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
        {STEP_3_SCALE_LADDER.polypeptideLinks} links
      </text>
      <text x={299} y={182} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Extended polymer
      </text>

      {/* Tier 3: Protein */}
      <rect x={408} y={54} width={176} height={154} rx={12} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={2} />
      <text x={496} y={82} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Protein
      </text>
      <text x={496} y={114} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={MONO} fill="var(--fg)">
        {STEP_3_SCALE_LADDER.proteinThreshold}
      </text>
      <text x={496} y={142} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        Mass {STEP_3_SCALE_LADDER.proteinMassThreshold}
      </text>
      <text x={496} y={182} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        {STEP_3_SCALE_LADDER.proteinLinks} links
      </text>

      {/* Spotlight card: Insulin exception crossing into Protein */}
      <rect x={16} y={228} width={568} height={134} rx={14} fill="var(--surface)" stroke="var(--success)" strokeWidth={2} />
      <text x={32} y={258} fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--success)">
        Notable Exception: {STEP_3_SCALE_LADDER.insulinName} ({STEP_3_SCALE_LADDER.insulinCount} amino acids)
      </text>

      {/* Schematic compact folded 3D insulin coil on left */}
      <rect x={32} y={274} width={120} height={72} rx={12} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.4} />
      <path
        d="M 48 310 C 60 282, 78 338, 92 308 C 106 278, 122 336, 136 306"
        fill="none"
        stroke="var(--success)"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path
        d="M 52 292 C 74 324, 110 282, 134 324"
        fill="none"
        stroke="var(--accent)"
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray="4 3"
      />

      {/* Arrow into Protein badge */}
      <line x1={164} y1={310} x2={212} y2={310} stroke="var(--success)" strokeWidth={2.6} />
      <polygon points="222,310 209,303 209,317" fill="var(--success)" />

      {/* Explanation text on right */}
      <text x={234} y={298} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Classified as a globular protein
      </text>
      <text x={234} y={326} fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
        Adopts a well-defined 3D conformation
      </text>

      {/* Bottom summary pills */}
      <Pill x={20} y={384} w={174} text="Polypeptide: > 10" />
      <Pill x={208} y={384} w={184} text="Protein: > 100 aa" fill="var(--accent-soft)" stroke="var(--accent)" color="var(--accent)" />
      <Pill x={406} y={384} w={174} text="Insulin: 51 aa" fill="var(--success-soft)" stroke="var(--success)" color="var(--success)" />
    </g>
  )
}

const VIEWS = [Step0, Step1, Step2, Step3] as const

export function PeptideBondAssembly({
  step,
}: {
  step: number
  reducedMotion: boolean
}) {
  const index = Math.min(PEPTIDE_BOND_STEP_COUNT - 1, Math.max(0, Math.round(step)))
  const View = VIEWS[index]
  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${PEPTIDE_BOND_STEP_ALTS[index]}, Step ${index + 1} of ${PEPTIDE_BOND_STEP_COUNT}`}
      data-step={index}
    >
      <View />
    </svg>
  )
}
