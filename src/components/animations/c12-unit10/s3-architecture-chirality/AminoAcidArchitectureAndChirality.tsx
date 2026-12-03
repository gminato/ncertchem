'use client'

import {
  getArchitectureChiralityStep,
  getTable102ClassGroups,
} from './architecture-chirality-steps'

export interface AminoAcidArchitectureAndChiralityProps {
  step: number
  reducedMotion: boolean
}

const W = 600
const H = 500
const FONT = 'var(--font-sans)'

function StepFrame({
  badge,
  title,
  footer,
}: {
  badge: string
  title: string
  footer: string
}) {
  return (
    <g>
      <rect
        x={16}
        y={14}
        width={106}
        height={28}
        rx={14}
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeWidth={1.2}
      />
      <text
        x={69}
        y={33}
        textAnchor="middle"
        fontSize={15}
        fontWeight={600}
        fontFamily={FONT}
        fill="var(--accent)"
      >
        {badge}
      </text>
      <text
        x={134}
        y={34}
        fontSize={18}
        fontWeight={700}
        fontFamily={FONT}
        fill="var(--fg)"
      >
        {title}
      </text>
      <line x1={16} y1={52} x2={W - 16} y2={52} stroke="var(--border)" strokeWidth={1.5} />
      <rect
        x={16}
        y={452}
        width={W - 32}
        height={34}
        rx={8}
        fill="var(--surface-raised)"
        stroke="var(--border)"
        strokeWidth={1}
      />
      <text
        x={W / 2}
        y={474}
        textAnchor="middle"
        fontSize={15}
        fontWeight={500}
        fontFamily={FONT}
        fill="var(--fg)"
      >
        {footer}
      </text>
    </g>
  )
}

function StepAlphaCarbonLocant() {
  const carbons = [
    { x: 100, atom: 'CH₂', locant: 'γ (C-4)', active: false },
    { x: 218, atom: 'CH₂', locant: 'β (C-3)', active: false },
    { x: 344, atom: 'CH', locant: 'α (C-2)', active: true },
    { x: 468, atom: 'C', locant: 'C-1', active: false },
  ] as const

  return (
    <g>
      <text x={300} y={80} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Count Greek locants outward from the carboxyl carbon (C-1)
      </text>

      {/* Ghosted beta and gamma amino alternatives */}
      <g opacity={0.42}>
        <rect x={54} y={96} width={92} height={28} rx={14} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} strokeDasharray="4 3" />
        <text x={100} y={115} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
          γ-amino
        </text>
        <text x={100} y={156} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
          NH₂
        </text>
        <line x1={100} y1={174} x2={100} y2={224} stroke="var(--bond)" strokeWidth={2.2} strokeDasharray="4 3" />

        <rect x={172} y={96} width={92} height={28} rx={14} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} strokeDasharray="4 3" />
        <text x={218} y={115} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
          β-amino
        </text>
        <text x={218} y={156} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
          NH₂
        </text>
        <line x1={218} y1={174} x2={218} y2={224} stroke="var(--bond)" strokeWidth={2.2} strokeDasharray="4 3" />
      </g>

      {/* Highlighted alpha-amino substituent */}
      <rect x={282} y={96} width={124} height={28} rx={14} fill="var(--success-soft)" stroke="var(--fwd)" strokeWidth={1.6} />
      <text x={344} y={115} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        α-amino ✓
      </text>
      <text x={344} y={156} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        NH₂
      </text>
      <line x1={344} y1={174} x2={344} y2={222} stroke="var(--atom-n)" strokeWidth={3} strokeLinecap="round" />

      {/* Alpha-carbon halo */}
      <circle cx={344} cy={246} r={28} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={2} />

      {/* Carboxyl =O and -OH */}
      <line x1={463} y1={226} x2={463} y2={176} stroke="var(--bond)" strokeWidth={2.6} />
      <line x1={473} y1={226} x2={473} y2={176} stroke="var(--bond)" strokeWidth={2.6} />
      <text x={468} y={156} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <line x1={488} y1={246} x2={526} y2={246} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />
      <text x={552} y={246} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        OH
      </text>

      {/* Backbone horizontal bonds */}
      <text x={40} y={246} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        R
      </text>
      <line x1={55} y1={246} x2={74} y2={246} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />
      <line x1={126} y1={246} x2={192} y2={246} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />
      <line x1={244} y1={246} x2={316} y2={246} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />
      <line x1={372} y1={246} x2={446} y2={246} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />

      {/* Carbon atoms & locant pills */}
      {carbons.map((c) => (
        <g key={c.locant}>
          <text
            x={c.x}
            y={246}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={19}
            fontWeight={700}
            fontFamily={FONT}
            fill={c.active ? 'var(--accent)' : 'var(--fg)'}
          >
            {c.atom}
          </text>
          <rect
            x={c.x - 36}
            y={286}
            width={72}
            height={28}
            rx={14}
            fill={c.active ? 'var(--accent)' : 'var(--surface-raised)'}
            stroke={c.active ? 'var(--accent)' : 'var(--border)'}
            strokeWidth={1.2}
          />
          <text
            x={c.x}
            y={305}
            textAnchor="middle"
            fontSize={15}
            fontWeight={700}
            fontFamily={FONT}
            fill={c.active ? 'var(--accent-fg)' : 'var(--fg-muted)'}
          >
            {c.locant}
          </text>
        </g>
      ))}

      {/* Summary card */}
      <rect x={24} y={336} width={552} height={96} rx={12} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4} />
      <text x={300} y={366} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Natural proteins are built exclusively from α-amino acids
      </text>
      <text x={300} y={394} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--accent)">
        General structure:  R−CH(NH₂)−COOH   (−NH₂ on C-2)
      </text>
      <text x={300} y={418} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        β- and γ-amino acids never emerge from protein hydrolysis
      </text>
    </g>
  )
}

function StepSideChainGallery() {
  const examples = [
    { name: 'Ala', tag: 'alkyl', r: '−CH₃', x: 248, y: 68 },
    { name: 'Ser', tag: 'hydroxyl', r: '−CH₂OH', x: 420, y: 68 },
    { name: 'Cys', tag: 'thiol', r: '−CH₂SH', x: 248, y: 138 },
    { name: 'Asp', tag: 'acidic', r: '−CH₂COOH', x: 420, y: 138 },
    { name: 'Lys', tag: 'basic', r: '−(CH₂)₄NH₂', x: 248, y: 208 },
    { name: 'Phe', tag: 'aromatic', r: '−CH₂−Ph', x: 420, y: 208 },
  ] as const

  // Proline 5-membered pyrrolidine ring vertices
  const ringPts = '96,356 154,356 168,402 125,426 82,402'

  return (
    <g>
      {/* Left: conserved L-backbone template */}
      <rect x={20} y={68} width={214} height={200} rx={12} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={127} y={92} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Shared L-Backbone
      </text>

      {/* Fischer cross */}
      <line x1={127} y1={130} x2={127} y2={208} stroke="var(--bond)" strokeWidth={2.4} />
      <line x1={82} y1={164} x2={172} y2={164} stroke="var(--bond)" strokeWidth={2.4} />
      <circle cx={127} cy={164} r={16} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.8} />
      <text x={127} y={164} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Cα
      </text>

      <text x={127} y={116} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        COOH
      </text>
      <text x={54} y={164} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        H₂N
      </text>
      <text x={190} y={164} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        H
      </text>

      <rect x={68} y={214} width={118} height={38} rx={10} fill="var(--highlight)" stroke="var(--caution)" strokeWidth={1.6} strokeDasharray="4 3" />
      <text x={127} y={238} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        R (swappable)
      </text>

      {/* Right 2x3 side-chain gallery */}
      {examples.map((ex) => (
        <g key={ex.name}>
          <rect x={ex.x} y={ex.y} width={160} height={60} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4} />
          <text x={ex.x + 12} y={ex.y + 24} fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
            {ex.name}
          </text>
          <text x={ex.x + 148} y={ex.y + 24} textAnchor="end" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
            {ex.tag}
          </text>
          <text x={ex.x + 12} y={ex.y + 48} fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
            {ex.r}
          </text>
        </g>
      ))}

      {/* Bottom Proline cyclic exception */}
      <rect x={20} y={282} width={560} height={156} rx={12} fill="var(--surface)" stroke="var(--caution)" strokeWidth={1.8} />

      {/* Pyrrolidine-2-carboxylic acid drawing on left of Proline card */}
      <polygon points={ringPts} fill="var(--caution-soft)" stroke="var(--bond)" strokeWidth={2.5} strokeLinejoin="round" />
      {/* Mask behind HN and C-alpha */}
      <rect x={64} y={342} width={44} height={26} rx={6} fill="var(--surface)" />
      <text x={86} y={356} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        HN
      </text>

      <circle cx={154} cy={356} r={16} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.8} />
      <text x={154} y={356} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Cα
      </text>

      {/* COOH above C-alpha */}
      <line x1={154} y1={338} x2={154} y2={322} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={154} y={308} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        COOH
      </text>

      {/* H right of C-alpha */}
      <line x1={172} y1={356} x2={192} y2={356} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={206} y={356} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        H
      </text>

      {/* Ring label */}
      <text x={125} y={392} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--caution)">
        (CH₂)₃
      </text>

      {/* Explanatory text on right of Proline card */}
      <text x={232} y={316} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
        20. Proline (Pro, P): Footnote a
      </text>
      <text x={232} y={348} fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        Side chain −(CH₂)₃− loops onto α-N
      </text>
      <text x={232} y={376} fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Turns −NH₂ into secondary −NH− inside
      </text>
      <text x={232} y={402} fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        a 5-membered pyrrolidine ring.
      </text>
    </g>
  )
}

function StepTable102Map() {
  const groups = getTable102ClassGroups()

  return (
    <g>
      {/* Neutral (15) card */}
      <rect x={20} y={66} width={560} height={224} rx={12} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.5} />
      <text x={36} y={94} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Neutral (15): equal −NH₂ and −COOH count
      </text>
      <text x={564} y={94} textAnchor="end" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
        * = Essential (10)
      </text>

      {groups.neutral.map((chip, idx) => {
        const col = idx % 5
        const row = Math.floor(idx / 5)
        const x = 36 + col * 108
        const y = 110 + row * 44
        return (
          <g key={chip.threeLetter}>
            <rect
              x={x}
              y={y}
              width={96}
              height={34}
              rx={17}
              fill={chip.essential ? 'var(--caution-soft)' : 'var(--surface-raised)'}
              stroke={chip.essential ? 'var(--caution)' : 'var(--border)'}
              strokeWidth={chip.essential ? 1.8 : 1.2}
            />
            <text
              x={x + 48}
              y={y + 22}
              textAnchor="middle"
              fontSize={15}
              fontWeight={700}
              fontFamily={FONT}
              fill={chip.essential ? 'var(--caution)' : 'var(--fg)'}
            >
              {`${chip.threeLetter}${chip.essential ? '*' : ''}`}
            </text>
          </g>
        )
      })}

      <text x={36} y={274} fontSize={15} fontWeight={500} fontFamily={FONT} fill="var(--fg-muted)">
        Includes neutral amides (Gln, Asn) &amp; aromatic indole (Trp)
      </text>

      {/* Acidic (2) card */}
      <rect x={20} y={304} width={228} height={134} rx={12} fill="var(--surface)" stroke="var(--acid)" strokeWidth={1.6} />
      <text x={36} y={332} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        Acidic (2): extra −COOH
      </text>
      {groups.acidic.map((chip, idx) => {
        const x = 36 + idx * 102
        const y = 348
        return (
          <g key={chip.threeLetter}>
            <rect x={x} y={y} width={90} height={36} rx={18} fill="var(--surface-raised)" stroke="var(--acid)" strokeWidth={1.4} />
            <text x={x + 45} y={y + 23} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
              {chip.threeLetter}
            </text>
          </g>
        )
      })}
      <text x={36} y={416} fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Both non-essential
      </text>

      {/* Basic (3) card */}
      <rect x={264} y={304} width={316} height={134} rx={12} fill="var(--surface)" stroke="var(--base)" strokeWidth={1.6} />
      <text x={280} y={332} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--base)">
        Basic (3): extra −NH₂ / N
      </text>
      {groups.basic.map((chip, idx) => {
        const x = 280 + idx * 96
        const y = 348
        return (
          <g key={chip.threeLetter}>
            <rect x={x} y={y} width={86} height={36} rx={18} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.8} />
            <text x={x + 43} y={y + 23} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
              {`${chip.threeLetter}*`}
            </text>
          </g>
        )
      })}
      <text x={280} y={416} fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        All 3 basic acids are essential (*)
      </text>
    </g>
  )
}

function StepMirrorChirality() {
  return (
    <g>
      {/* Top Panel: Glycine (Achiral) */}
      <rect x={20} y={66} width={560} height={178} rx={12} fill="var(--surface)" stroke="var(--fwd)" strokeWidth={1.6} />
      <text x={36} y={96} fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Glycine (R = H)
      </text>
      <text x={36} y={122} fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Two identical H on Cα
      </text>
      <rect x={36} y={138} width={156} height={32} rx={16} fill="var(--success-soft)" stroke="var(--fwd)" strokeWidth={1.4} />
      <text x={114} y={159} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        Superposable ✓
      </text>
      <text x={36} y={196} fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        Achiral
      </text>
      <text x={36} y={218} fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fwd)">
        Optically inactive
      </text>

      {/* Left Glycine tetrahedral projection */}
      <g>
        <line x1={314} y1={146} x2={314} y2={114} stroke="var(--bond)" strokeWidth={2.4} />
        <line x1={314} y1={174} x2={278} y2={204} stroke="var(--bond)" strokeWidth={2.8} />
        <line x1={314} y1={174} x2={350} y2={204} stroke="var(--bond)" strokeWidth={2.4} />
        <line x1={324} y1={154} x2={348} y2={132} stroke="var(--bond)" strokeWidth={2} strokeDasharray="3 3" />
        <circle cx={314} cy={160} r={15} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.7} />
        <text x={314} y={160} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
          Cα
        </text>
        <text x={314} y={96} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          COOH
        </text>
        <text x={262} y={216} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          H₂N
        </text>
        <text x={360} y={216} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
        <text x={358} y={128} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
      </g>

      {/* Mirror plane */}
      <text x={408} y={90} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Mirror
      </text>
      <line x1={408} y1={100} x2={408} y2={232} stroke="var(--accent)" strokeWidth={2} strokeDasharray="5 4" />

      {/* Right Glycine reflection */}
      <g>
        <line x1={502} y1={146} x2={502} y2={114} stroke="var(--bond)" strokeWidth={2.4} />
        <line x1={502} y1={174} x2={538} y2={204} stroke="var(--bond)" strokeWidth={2.8} />
        <line x1={502} y1={174} x2={466} y2={204} stroke="var(--bond)" strokeWidth={2.4} />
        <line x1={492} y1={154} x2={468} y2={132} stroke="var(--bond)" strokeWidth={2} strokeDasharray="3 3" />
        <circle cx={502} cy={160} r={15} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.7} />
        <text x={502} y={160} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
          Cα
        </text>
        <text x={502} y={96} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          COOH
        </text>
        <text x={552} y={216} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          NH₂
        </text>
        <text x={456} y={216} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
        <text x={458} y={128} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
      </g>

      {/* Bottom Panel: Alanine (Chiral) */}
      <rect x={20} y={258} width={560} height={180} rx={12} fill="var(--surface)" stroke="var(--caution)" strokeWidth={1.6} />
      <text x={36} y={288} fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Alanine (R = CH₃)
      </text>
      <text x={36} y={314} fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        4 distinct groups on Cα
      </text>
      <rect x={36} y={330} width={174} height={32} rx={16} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.4} />
      <text x={123} y={351} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
        Non-superposable ✗
      </text>
      <text x={36} y={388} fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
        Chiral (D / L forms)
      </text>
      <text x={36} y={410} fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--caution)">
        Optically active
      </text>

      {/* Left Alanine */}
      <g>
        <line x1={314} y1={338} x2={314} y2={306} stroke="var(--bond)" strokeWidth={2.4} />
        <line x1={314} y1={366} x2={278} y2={396} stroke="var(--bond)" strokeWidth={2.8} />
        <line x1={314} y1={366} x2={350} y2={396} stroke="var(--caution)" strokeWidth={2.8} />
        <line x1={324} y1={346} x2={348} y2={324} stroke="var(--bond)" strokeWidth={2} strokeDasharray="3 3" />
        <circle cx={314} cy={352} r={15} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.7} />
        <text x={314} y={352} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
          Cα
        </text>
        <text x={314} y={288} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          COOH
        </text>
        <text x={262} y={410} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          H₂N
        </text>
        <text x={360} y={410} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
          CH₃
        </text>
        <text x={358} y={320} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
      </g>

      {/* Mirror plane */}
      <text x={408} y={282} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Mirror
      </text>
      <line x1={408} y1={292} x2={408} y2={424} stroke="var(--accent)" strokeWidth={2} strokeDasharray="5 4" />

      {/* Right Alanine reflection */}
      <g>
        <line x1={502} y1={338} x2={502} y2={306} stroke="var(--bond)" strokeWidth={2.4} />
        <line x1={502} y1={366} x2={538} y2={396} stroke="var(--bond)" strokeWidth={2.8} />
        <line x1={502} y1={366} x2={466} y2={396} stroke="var(--caution)" strokeWidth={2.8} />
        <line x1={492} y1={346} x2={468} y2={324} stroke="var(--bond)" strokeWidth={2} strokeDasharray="3 3" />
        <circle cx={502} cy={352} r={15} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.7} />
        <text x={502} y={352} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
          Cα
        </text>
        <text x={502} y={288} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          COOH
        </text>
        <text x={552} y={410} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          NH₂
        </text>
        <text x={456} y={410} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
          CH₃
        </text>
        <text x={458} y={320} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
      </g>
    </g>
  )
}

function StepFischerLRule() {
  return (
    <g>
      <text x={300} y={78} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Standard Fischer cross: −COOH at top, −R at bottom
      </text>

      {/* Left card: L-amino acid (natural) */}
      <rect x={22} y={96} width={256} height={284} rx={14} fill="var(--surface)" stroke="var(--fwd)" strokeWidth={2} />
      <rect x={44} y={108} width={212} height={30} rx={15} fill="var(--success-soft)" />
      <text x={150} y={128} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        L-Amino acid (Natural)
      </text>

      {/* Fischer cross */}
      <line x1={150} y1={174} x2={150} y2={284} stroke="var(--bond)" strokeWidth={2.6} />
      <line x1={96} y1={228} x2={204} y2={228} stroke="var(--bond)" strokeWidth={2.6} />
      <circle cx={150} cy={228} r={16} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.8} />
      <text x={150} y={228} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Cα
      </text>

      <text x={150} y={160} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        COOH
      </text>
      <text x={150} y={306} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        R
      </text>

      {/* Highlighted -NH2 on left */}
      <rect x={36} y={211} width={58} height={34} rx={17} fill="var(--accent-soft)" stroke="var(--atom-n)" strokeWidth={1.8} />
      <text x={65} y={228} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        H₂N
      </text>
      <text x={222} y={228} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        H
      </text>

      <rect x={40} y={332} width={220} height={34} rx={10} fill="var(--success-soft)" />
      <text x={150} y={354} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        −NH₂ on LEFT side
      </text>

      {/* Mirror divider */}
      <line x1={300} y1={108} x2={300} y2={372} stroke="var(--border)" strokeWidth={2} strokeDasharray="6 4" />

      {/* Right card: D-amino acid */}
      <rect x={322} y={96} width={256} height={284} rx={14} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.6} />
      <rect x={344} y={108} width={212} height={30} rx={15} fill="var(--surface-raised)" />
      <text x={450} y={128} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        D-Amino acid (Mirror)
      </text>

      {/* Fischer cross */}
      <line x1={450} y1={174} x2={450} y2={284} stroke="var(--bond)" strokeWidth={2.6} />
      <line x1={396} y1={228} x2={504} y2={228} stroke="var(--bond)" strokeWidth={2.6} />
      <circle cx={450} cy={228} r={16} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.6} />
      <text x={450} y={228} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        Cα
      </text>

      <text x={450} y={160} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        COOH
      </text>
      <text x={450} y={306} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        R
      </text>
      <text x={378} y={228} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        H
      </text>

      <rect x={506} y={211} width={58} height={34} rx={17} fill="var(--surface-raised)" stroke="var(--atom-n)" strokeWidth={1.4} />
      <text x={535} y={228} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        NH₂
      </text>

      <rect x={340} y={332} width={220} height={34} rx={10} fill="var(--surface-raised)" />
      <text x={450} y={354} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        −NH₂ on RIGHT side
      </text>

      {/* Bottom rule */}
      <rect x={22} y={394} width={556} height={44} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4} />
      <text x={300} y={421} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        19 chiral amino acids form D/L pairs; biology uses L-forms
      </text>
    </g>
  )
}

export function AminoAcidArchitectureAndChirality({
  step,
}: AminoAcidArchitectureAndChiralityProps) {
  const active = getArchitectureChiralityStep(step)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={active.alt}
      style={{ width: '100%', height: 'auto', maxHeight: '100%', display: 'block' }}
    >
      <StepFrame badge={active.badge} title={active.title} footer={active.footer} />

      {active.index === 0 && <StepAlphaCarbonLocant />}
      {active.index === 1 && <StepSideChainGallery />}
      {active.index === 2 && <StepTable102Map />}
      {active.index === 3 && <StepMirrorChirality />}
      {active.index === 4 && <StepFischerLRule />}
    </svg>
  )
}
