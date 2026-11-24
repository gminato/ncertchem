'use client'

import {
  HIERARCHY_TIER_PILLS,
  PROTEIN_HIERARCHY_STEP_ALTS,
  PROTEIN_HIERARCHY_STEP_COUNT,
  STEP_0_PRIMARY_SEQUENCE,
  STEP_3_TERTIARY_FORCES,
} from './protein-hierarchy-steps'

const W = 600
const H = 448

const FONT = 'var(--font-sans)'
const MONO = 'var(--font-mono)'

const TIER_PILLS_WITH_X = HIERARCHY_TIER_PILLS.map((pill, idx) => {
  const x = 14 + HIERARCHY_TIER_PILLS.slice(0, idx).reduce((acc, item) => acc + item.w + 8, 0)
  return { ...pill, x }
})

function TierBar({ activeIndex }: { activeIndex: number }) {
  return (
    <g>
      {TIER_PILLS_WITH_X.map((pill, idx) => {
        const active = idx === activeIndex
        return (
          <g key={pill.id}>
            <rect
              x={pill.x}
              y={12}
              width={pill.w}
              height={32}
              rx={16}
              fill={active ? 'var(--accent)' : 'var(--surface-raised)'}
              stroke={active ? 'var(--accent)' : 'var(--border)'}
              strokeWidth={1.5}
            />
            <text
              x={pill.x + pill.w / 2}
              y={28}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15.5}
              fontWeight={700}
              fontFamily={FONT}
              fill={active ? 'var(--accent-fg)' : 'var(--fg-muted)'}
            >
              {pill.label}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function FooterPill({
  text,
  fill = 'var(--accent-soft)',
  stroke = 'var(--accent)',
  color = 'var(--accent)',
}: {
  text: string
  fill?: string
  stroke?: string
  color?: string
}) {
  return (
    <g>
      <rect x={24} y={400} width={552} height={36} rx={18} fill={fill} stroke={stroke} strokeWidth={1.5} />
      <text
        x={W / 2}
        y={418}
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

/** Step 0: 1° Primary sequence & effect of changing one residue. */
function Step0() {
  const beadColors = [
    'var(--accent)',
    'var(--fwd)',
    'var(--ox)',
    'var(--field-b)',
    'var(--work)',
    'var(--accent)',
    'var(--success)',
  ]
  const xs = [84, 156, 228, 300, 372, 444, 516]

  return (
    <g>
      <TierBar activeIndex={0} />

      <text x={W / 2} y={70} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Primary (1°) Structure: Specific Linear Sequence
      </text>

      {/* Native protein chain */}
      <rect x={16} y={88} width={568} height={140} rx={14} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={32} y={114} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Native protein sequence (Figs. 10.3a & 10.4a)
      </text>
      <line x1={84} y1={156} x2={516} y2={156} stroke="var(--bond)" strokeWidth={3.5} />
      {STEP_0_PRIMARY_SEQUENCE.nativeSequence.map((aa, idx) => {
        const col = beadColors[idx]
        return (
          <g key={`nat-${idx}`}>
            <circle cx={xs[idx]} cy={156} r={22} fill="var(--surface)" stroke={col} strokeWidth={2.4} />
            <circle cx={xs[idx]} cy={156} r={19} fill={col} fillOpacity={0.18} />
            <text
              x={xs[idx]}
              y={156}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={16}
              fontWeight={700}
              fontFamily={MONO}
              fill={col}
            >
              {aa}
            </text>
          </g>
        )
      })}
      <text x={W / 2} y={208} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Each bead is linked covalently by −CO−NH− peptide bonds
      </text>

      {/* Mutated chain comparison */}
      <rect x={16} y={242} width={568} height={144} rx={14} fill="var(--surface)" stroke="var(--proton)" strokeWidth={1.6} />
      <text x={32} y={268} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
        Change 1 amino acid (Glu → Val at position 4):
      </text>
      <line x1={84} y1={314} x2={516} y2={314} stroke="var(--bond)" strokeWidth={3.5} />
      {STEP_0_PRIMARY_SEQUENCE.mutatedSequence.map((aa, idx) => {
        const isMut = idx === STEP_0_PRIMARY_SEQUENCE.mutatedIndex
        const col = isMut ? 'var(--proton)' : beadColors[idx]
        return (
          <g key={`mut-${idx}`}>
            {isMut && (
              <circle
                cx={xs[idx]}
                cy={314}
                r={27}
                fill="var(--highlight)"
                stroke="var(--proton)"
                strokeWidth={2}
                strokeDasharray="4 3"
              />
            )}
            <circle cx={xs[idx]} cy={314} r={22} fill="var(--surface)" stroke={col} strokeWidth={2.4} />
            <circle cx={xs[idx]} cy={314} r={19} fill={col} fillOpacity={isMut ? 0.28 : 0.18} />
            <text
              x={xs[idx]}
              y={314}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={16}
              fontWeight={700}
              fontFamily={MONO}
              fill={col}
            >
              {aa}
            </text>
          </g>
        )
      })}
      <text x={W / 2} y={368} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
        Any change in 1° sequence creates a different protein!
      </text>

      <FooterPill text="Stabilised by: Covalent amide peptide linkages (−CO−NH−)" />
    </g>
  )
}

/** Step 1: 2° Alpha-Helix (NCERT Fig. 10.1). */
function Step1() {
  return (
    <g>
      <TierBar activeIndex={1} />

      <text x={W / 2} y={70} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Secondary (2°): α-Helix (NCERT Fig. 10.1)
      </text>

      {/* Left card: Right-handed screw ribbon */}
      <rect x={16} y={88} width={238} height={298} rx={14} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.5} />
      <text x={135} y={114} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Right-handed screw
      </text>

      {/* Central axis rod */}
      <line x1={135} y1={134} x2={135} y2={352} stroke="var(--fg-muted)" strokeWidth={3} />
      {/* Screw turn arrow at top */}
      <path d="M 106 140 A 30 12 0 1 0 162 140" fill="none" stroke="var(--accent)" strokeWidth={2.4} />
      <polygon points="165,140 156,133 158,146" fill="var(--accent)" />

      {/* Back helix turns (behind axis) */}
      <path d="M 80 182 C 80 160, 190 160, 190 182" fill="none" stroke="var(--atom-o)" strokeOpacity={0.38} strokeWidth={15} strokeLinecap="round" />
      <path d="M 80 242 C 80 220, 190 220, 190 242" fill="none" stroke="var(--atom-o)" strokeOpacity={0.38} strokeWidth={15} strokeLinecap="round" />
      <path d="M 80 302 C 80 280, 190 280, 190 302" fill="none" stroke="var(--atom-o)" strokeOpacity={0.38} strokeWidth={15} strokeLinecap="round" />

      {/* Front helix turns (in front of axis) */}
      <path d="M 190 182 C 190 212, 80 212, 80 242" fill="none" stroke="var(--atom-o)" strokeWidth={15} strokeLinecap="round" />
      <path d="M 190 242 C 190 272, 80 272, 80 302" fill="none" stroke="var(--atom-o)" strokeWidth={15} strokeLinecap="round" />
      <path d="M 190 302 C 190 332, 80 332, 80 350" fill="none" stroke="var(--atom-o)" strokeWidth={15} strokeLinecap="round" />

      <text x={135} y={372} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Backbone coils clockwise
      </text>

      {/* Right card: Atomic intramolecular H-bonds */}
      <rect x={268} y={88} width={316} height={298} rx={14} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={426} y={114} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Intramolecular H-bonds
      </text>

      {/* Schematic helical turns with C=O and H-N aligned vertically */}
      <path d="M 294 146 Q 426 128 558 146" fill="none" stroke="var(--atom-o)" strokeOpacity={0.45} strokeWidth={10} strokeLinecap="round" />
      <path d="M 294 274 Q 426 294 558 274" fill="none" stroke="var(--atom-o)" strokeWidth={10} strokeLinecap="round" />

      {/* Left H-bond column at x = 358 */}
      <text x={358} y={146} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        C
      </text>
      <line x1={355} y1={158} x2={355} y2={174} stroke="var(--atom-o)" strokeWidth={2} />
      <line x1={361} y1={158} x2={361} y2={174} stroke="var(--atom-o)" strokeWidth={2} />
      <text x={358} y={186} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      {/* Dashed vertical H-bond */}
      <line x1={358} y1={198} x2={358} y2={236} stroke="var(--accent)" strokeWidth={3} strokeDasharray="4 4" />
      <text x={358} y={248} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        H
      </text>
      <line x1={358} y1={258} x2={358} y2={272} stroke="var(--bond)" strokeWidth={2} />
      <text x={358} y={284} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        N
      </text>

      {/* Right H-bond column at x = 494 */}
      <text x={494} y={146} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        C
      </text>
      <line x1={491} y1={158} x2={491} y2={174} stroke="var(--atom-o)" strokeWidth={2} />
      <line x1={497} y1={158} x2={497} y2={174} stroke="var(--atom-o)" strokeWidth={2} />
      <text x={494} y={186} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      {/* Dashed vertical H-bond */}
      <line x1={494} y1={198} x2={494} y2={236} stroke="var(--accent)" strokeWidth={3} strokeDasharray="4 4" />
      <text x={494} y={248} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        H
      </text>
      <line x1={494} y1={258} x2={494} y2={272} stroke="var(--bond)" strokeWidth={2} />
      <text x={494} y={284} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        N
      </text>

      {/* H-bond badge between columns */}
      <rect x={380} y={202} width={92} height={30} rx={15} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.3} />
      <text x={426} y={217} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        H-bond
      </text>

      <text x={426} y={334} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        −NH ··· O=C&lt; rungs
      </text>
      <text x={426} y={362} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
        Parallel to helical axis
      </text>

      <FooterPill text="Intramolecular H-bonds join adjacent turns of the same chain" />
    </g>
  )
}

/** Step 2: 2° Beta-Pleated Sheet (NCERT Fig. 10.2). */
function Step2() {
  const strandCenters = [104, 300, 496]
  const rowYs = [152, 232, 312]

  return (
    <g>
      <TierBar activeIndex={2} />

      <text x={W / 2} y={70} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Secondary (2°): β-Pleated Sheet (NCERT Fig. 10.2)
      </text>

      <rect x={16} y={88} width={568} height={298} rx={14} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.5} />

      {/* Pleated drapery shading panels */}
      <polygon points="44,120 164,120 164,352 44,352" fill="var(--accent-soft)" fillOpacity={0.35} />
      <polygon points="240,120 360,120 360,352 240,352" fill="var(--surface-raised)" fillOpacity={0.8} />
      <polygon points="436,120 556,120 556,352 436,352" fill="var(--accent-soft)" fillOpacity={0.35} />

      {/* Three extended zig-zag polypeptide chains */}
      {strandCenters.map((cx, sIdx) => (
        <g key={`strand-${sIdx}`}>
          <polyline
            points={`${cx - 12},124 ${cx + 12},152 ${cx - 12},192 ${cx + 12},232 ${cx - 12},272 ${cx + 12},312 ${cx - 12},346`}
            fill="none"
            stroke="var(--fg)"
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x={cx} y={110} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
            Strand {sIdx + 1}
          </text>
          {/* Side-chain R badges */}
          <text x={cx - 32} y={192} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--ox)">
            R
          </text>
          <text x={cx - 32} y={272} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--ox)">
            R
          </text>
        </g>
      ))}

      {/* Intermolecular H-bonds between Strand 1 and Strand 2, and Strand 2 and Strand 3 */}
      {rowYs.map((y, rIdx) => {
        const leftDonor = rIdx % 2 === 0 ? 'C=O' : 'H−N'
        const rightAcceptor = rIdx % 2 === 0 ? 'H−N' : 'O=C'
        return (
          <g key={`row-${rIdx}`}>
            {/* Gap 1: between Strand 1 (116) and Strand 2 (288) */}
            <text x={144} y={y} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={rIdx % 2 === 0 ? 'var(--atom-o)' : 'var(--atom-n)'}>
              {leftDonor}
            </text>
            <line x1={168} y1={y} x2={236} y2={y} stroke="var(--accent)" strokeWidth={2.8} strokeDasharray="4 4" />
            <text x={260} y={y} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={rIdx % 2 === 0 ? 'var(--atom-n)' : 'var(--atom-o)'}>
              {rightAcceptor}
            </text>

            {/* Gap 2: between Strand 2 (312) and Strand 3 (484) */}
            <text x={340} y={y} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={rIdx % 2 === 0 ? 'var(--atom-o)' : 'var(--atom-n)'}>
              {leftDonor}
            </text>
            <line x1={364} y1={y} x2={432} y2={y} stroke="var(--accent)" strokeWidth={2.8} strokeDasharray="4 4" />
            <text x={456} y={y} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={rIdx % 2 === 0 ? 'var(--atom-n)' : 'var(--atom-o)'}>
              {rightAcceptor}
            </text>
          </g>
        )
      })}

      <text x={W / 2} y={372} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Stretched chains aligned side by side like pleated drapery
      </text>

      <FooterPill text="Intermolecular H-bonds link neighbouring extended strands" />
    </g>
  )
}

/** Step 3: 3° Tertiary structure & four stabilising forces. */
function Step3() {
  return (
    <g>
      <TierBar activeIndex={3} />

      <text x={W / 2} y={70} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Tertiary (3°) Folding & Four Stabilising Forces
      </text>

      {/* Left globular 3D fold diagram */}
      <rect x={16} y={88} width={316} height={298} rx={14} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.5} />
      <text x={174} y={114} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        3D Globular Fold (2° coils + sheets)
      </text>

      {/* Folded polypeptide ribbon backbone */}
      <path
        d="M 52 204 C 48 138, 134 128, 152 178 C 166 220, 212 130, 266 154 C 314 176, 304 268, 250 280 C 194 292, 166 232, 118 258 C 82 276, 62 246, 52 204"
        fill="var(--accent-soft)"
        fillOpacity={0.38}
        stroke="var(--accent)"
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Interaction 1: H-bond */}
      <line x1={124} y1={164} x2={182} y2={164} stroke="var(--accent)" strokeWidth={2.8} strokeDasharray="4 3" />
      <circle cx={153} cy={164} r={12} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={153} y={164} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        H
      </text>

      {/* Interaction 2: Disulphide -S-S- */}
      <line x1={216} y1={174} x2={256} y2={230} stroke="var(--ox)" strokeWidth={4} strokeLinecap="round" />
      <rect x={212} y={190} width={56} height={26} rx={13} fill="var(--surface)" stroke="var(--ox)" strokeWidth={1.6} />
      <text x={240} y={203} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--ox)">
        S−S
      </text>

      {/* Interaction 3: van der Waals hydrophobic pocket */}
      <ellipse cx={102} cy={222} rx={36} ry={22} fill="var(--success-soft)" stroke="var(--fwd)" strokeWidth={1.5} strokeDasharray="4 3" />
      <text x={102} y={222} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        vdW
      </text>

      {/* Interaction 4: Electrostatic + / - */}
      <circle cx={176} cy={258} r={13} fill="var(--proton)" fillOpacity={0.2} stroke="var(--proton)" strokeWidth={1.8} />
      <text x={176} y={258} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
        +
      </text>
      <line x1={190} y1={258} x2={212} y2={258} stroke="var(--proton)" strokeWidth={2} strokeDasharray="3 3" />
      <circle cx={226} cy={258} r={13} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.8} />
      <text x={226} y={258} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        −
      </text>

      {/* Fibrous vs Globular inset */}
      <rect x={24} y={300} width={300} height={74} rx={10} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={36} y={326} fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Fibrous: keratin (parallel cable)
      </text>
      <text x={36} y={354} fontSize={15.5} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Globular: albumin (coiled sphere)
      </text>

      {/* Right stacked cards for the 4 stabilising forces */}
      {STEP_3_TERTIARY_FORCES.forces.map((force, idx) => {
        const y0 = 88 + idx * 76
        return (
          <g key={force.name}>
            <rect x={346} y={y0} width={238} height={68} rx={12} fill="var(--surface)" stroke={force.tone} strokeWidth={1.6} />
            <text x={360} y={y0 + 24} fontSize={16} fontWeight={700} fontFamily={FONT} fill={force.tone}>
              {force.name}
            </text>
            <text x={360} y={y0 + 50} fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
              {force.detail}
            </text>
          </g>
        )
      })}

      <FooterPill text="Four forces stabilise 2° and 3° folds of proteins" />
    </g>
  )
}

/** Step 4: 4° Quaternary structure (Haemoglobin, NCERT Figs. 10.3 & 10.4). */
function Step4() {
  const subunits = [
    { cx: 134, cy: 184, label: 'α₁', color: 'var(--accent)', bg: 'var(--accent-soft)' },
    { cx: 270, cy: 184, label: 'β₁', color: 'var(--ox)', bg: 'var(--caution-soft)' },
    { cx: 134, cy: 300, label: 'β₂', color: 'var(--ox)', bg: 'var(--caution-soft)' },
    { cx: 270, cy: 300, label: 'α₂', color: 'var(--accent)', bg: 'var(--accent-soft)' },
  ] as const

  return (
    <g>
      <TierBar activeIndex={4} />

      <text x={W / 2} y={70} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Quaternary (4°) Structure: Haemoglobin (Figs. 10.3 &amp; 10.4)
      </text>

      {/* Left tetramer showcase */}
      <rect x={16} y={88} width={368} height={298} rx={14} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.5} />
      <text x={200} y={114} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        4 Folded Subunits (2 Types)
      </text>

      {/* Subunit docking interface cross lines */}
      <line x1={202} y1={134} x2={202} y2={352} stroke="var(--border)" strokeWidth={2} strokeDasharray="5 4" />
      <line x1={68} y1={242} x2={336} y2={242} stroke="var(--border)" strokeWidth={2} strokeDasharray="5 4" />

      {subunits.map((sub) => (
        <g key={sub.label}>
          {/* Folded globular domain */}
          <rect
            x={sub.cx - 60}
            y={sub.cy - 44}
            width={120}
            height={88}
            rx={32}
            fill={sub.bg}
            stroke={sub.color}
            strokeWidth={2.4}
          />
          {/* Internal coiled fold ribbon */}
          <path
            d={`M ${sub.cx - 40} ${sub.cy - 18} C ${sub.cx - 12} ${sub.cy - 34}, ${sub.cx + 12} ${sub.cy + 34}, ${sub.cx + 40} ${sub.cy - 14}`}
            fill="none"
            stroke={sub.color}
            strokeWidth={4}
            strokeLinecap="round"
          />
          {/* Subunit label badge */}
          <text
            x={sub.cx - 34}
            y={sub.cy + 20}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={16}
            fontWeight={700}
            fontFamily={FONT}
            fill={sub.color}
          >
            {sub.label}
          </text>
          {/* Red Haeme pocket */}
          <rect
            x={sub.cx - 10}
            y={sub.cy + 4}
            width={62}
            height={28}
            rx={8}
            fill="var(--proton)"
            fillOpacity={0.22}
            stroke="var(--proton)"
            strokeWidth={1.8}
          />
          <text
            x={sub.cx + 21}
            y={sub.cy + 18}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={15.5}
            fontWeight={700}
            fontFamily={FONT}
            fill="var(--proton)"
          >
            Haeme
          </text>
        </g>
      ))}

      {/* Right legend card */}
      <rect x={398} y={88} width={186} height={298} rx={14} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={491} y={118} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Assembly Legend
      </text>

      <rect x={414} y={142} width={154} height={46} rx={10} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.3} />
      <text x={491} y={165} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        2 × α-subunits
      </text>

      <rect x={414} y={200} width={154} height={46} rx={10} fill="var(--caution-soft)" stroke="var(--ox)" strokeWidth={1.3} />
      <text x={491} y={223} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--ox)">
        2 × β-subunits
      </text>

      <rect x={414} y={258} width={154} height={46} rx={10} fill="var(--surface-raised)" stroke="var(--proton)" strokeWidth={1.3} />
      <text x={491} y={281} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
        4 Haeme pockets
      </text>

      <text x={491} y={336} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        Spatial subunit
      </text>
      <text x={491} y={360} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        packing = 4°
      </text>

      <FooterPill text="4° structure: spatial packing of multiple folded subunits" />
    </g>
  )
}

const VIEWS = [Step0, Step1, Step2, Step3, Step4] as const

export function ProteinHierarchyFolding({
  step,
}: {
  step: number
  reducedMotion: boolean
}) {
  const index = Math.min(PROTEIN_HIERARCHY_STEP_COUNT - 1, Math.max(0, Math.round(step)))
  const View = VIEWS[index]
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${PROTEIN_HIERARCHY_STEP_ALTS[index]}, Step ${index + 1} of ${PROTEIN_HIERARCHY_STEP_COUNT}`}
      data-step={index}
      style={{ display: 'block', width: '100%', height: 'auto' }}
    >
      <View />
    </svg>
  )
}
