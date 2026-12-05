'use client'

import {
  PROTEIN_DENATURATION_STEP_ALTS,
  PROTEIN_DENATURATION_STEP_COUNT,
} from './protein-denaturation-steps'
import stageStyles from '@/components/animations/c12-stage.module.css'

const W = 600
const H = 448

const FONT = 'var(--font-sans)'
const MONO = 'var(--font-mono)'

/** Constant bottom ribbon showing that covalent -CO-NH- peptide links never break during denaturation. */
function IntactPrimaryStrip() {
  const residues = ['Gly', 'Ala', 'Cys', 'Glu', 'Lys']
  const xs = [74, 187, 300, 413, 526]
  return (
    <g>
      <rect x={16} y={344} width={568} height={92} rx={12} fill="var(--surface)" stroke="var(--success)" strokeWidth={1.8} />
      <text x={30} y={368} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--success)">
        1° Primary Sequence: 100% Intact (−CO−NH− unbroken)
      </text>

      {residues.slice(0, -1).map((_, idx) => {
        const midX = (xs[idx] + xs[idx + 1]) / 2
        return (
          <g key={`c-${idx}`}>
            <line x1={xs[idx] + 22} y1={408} x2={xs[idx + 1] - 22} y2={408} stroke="var(--success)" strokeWidth={3.6} />
            <rect x={midX - 28} y={395} width={56} height={26} rx={8} fill="var(--surface-raised)" stroke="var(--border)" />
            <text
              x={midX}
              y={408}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15.5}
              fontWeight={700}
              fontFamily={MONO}
              fill="var(--fg-muted)"
            >
              CO-NH
            </text>
          </g>
        )
      })}

      {residues.map((aa, idx) => (
        <g key={aa}>
          <rect x={xs[idx] - 22} y={392} width={44} height={32} rx={10} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.6} />
          <text x={xs[idx]} y={408} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={MONO} fill="var(--success)">
            {aa}
          </text>
        </g>
      ))}
    </g>
  )
}

function StatusCard({
  x,
  y,
  w = 172,
  h = 84,
  title,
  value,
  tone,
  bg,
}: {
  x: number
  y: number
  w?: number
  h?: number
  title: string
  value: string
  tone: string
  bg: string
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} fill={bg} stroke={tone} strokeWidth={1.6} />
      <text x={x + 12} y={y + 28} fontSize={15.5} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        {title}
      </text>
      <text x={x + 12} y={y + 60} fontSize={17} fontWeight={700} fontFamily={FONT} fill={tone}>
        {value}
      </text>
    </g>
  )
}

/** Step 0: Native protein at 310 K, pH 7.0. */
function Step0() {
  return (
    <g>
      <text x={W / 2} y={28} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Native Globular Protein (310 K, pH 7.0)
      </text>

      {/* Aqueous cell container */}
      <rect x={16} y={48} width={382} height={284} rx={14} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.6} />
      <rect x={24} y={56} width={366} height={268} rx={10} fill="var(--liquid)" fillOpacity={0.35} />

      {/* Thermometer & pH top pills */}
      <rect x={32} y={66} width={104} height={32} rx={16} fill="var(--surface)" stroke="var(--fwd)" strokeWidth={1.4} />
      <text x={84} y={82} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={MONO} fill="var(--fwd)">
        T = 310 K
      </text>
      <rect x={148} y={66} width={96} height={32} rx={16} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.4} />
      <text x={196} y={82} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={MONO} fill="var(--accent)">
        pH 7.0
      </text>

      {/* Compact folded globular ribbon */}
      <path
        d="M 86 206 C 80 132, 176 118, 198 176 C 218 228, 256 122, 316 154 C 362 178, 352 276, 286 286 C 220 296, 186 238, 134 268 C 98 288, 90 248, 86 206"
        fill="var(--accent-soft)"
        fillOpacity={0.55}
        stroke="var(--accent)"
        strokeWidth={8}
        strokeLinecap="round"
      />

      {/* Intact dashed H-bonds */}
      <line x1={144} y1={174} x2={224} y2={174} stroke="var(--fwd)" strokeWidth={3} strokeDasharray="5 4" />
      <line x1={182} y1={222} x2={268} y2={222} stroke="var(--fwd)" strokeWidth={3} strokeDasharray="5 4" />
      <rect x={146} y={182} width={88} height={28} rx={14} fill="var(--surface)" stroke="var(--fwd)" strokeWidth={1.3} />
      <text x={190} y={196} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        H-bonds
      </text>

      {/* Active 3D binding pocket */}
      <circle cx={304} cy={222} r={29} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={2.2} />
      <text x={304} y={222} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--success)">
        Active
      </text>

      <text x={207} y={310} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Unique 3D native conformation
      </text>

      {/* Right telemetry cards */}
      <StatusCard x={410} y={48} w={174} title="2° Helices / Sheets" value="Intact" tone="var(--success)" bg="var(--success-soft)" />
      <StatusCard x={410} y={146} w={174} title="3° Globular Fold" value="Intact" tone="var(--success)" bg="var(--success-soft)" />
      <StatusCard x={410} y={244} w={174} title="Biological Activity" value="100% Active" tone="var(--accent)" bg="var(--accent-soft)" />

      <IntactPrimaryStrip />
    </g>
  )
}

/** Step 1: Heat (373 K) or pH drop (lactic acid pH 4.2) snaps H-bonds. */
function Step1() {
  return (
    <g>
      <text x={W / 2} y={28} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Stress Trigger: Heat or pH Breaks Hydrogen Bonds
      </text>

      {/* Left card: Thermal stress */}
      <rect x={16} y={48} width={276} height={134} rx={14} fill="var(--caution-soft)" stroke="var(--heat)" strokeWidth={1.8} />
      <text x={154} y={76} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--heat)">
        Physical: Heating (373 K)
      </text>
      <text x={154} y={108} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        Boiling egg supplies heat energy
      </text>
      <text x={154} y={136} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
        Thermal motion breaks H-bonds
      </text>
      <rect x={74} y={148} width={160} height={26} rx={13} fill="var(--surface)" stroke="var(--heat)" strokeWidth={1.3} />
      <text x={154} y={161} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={MONO} fill="var(--heat)">
        T rises → 373 K
      </text>

      {/* Right card: Chemical pH drop */}
      <rect x={308} y={48} width={276} height={134} rx={14} fill="var(--surface)" stroke="var(--proton)" strokeWidth={1.8} />
      <text x={446} y={76} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
        Chemical: pH Drop (pH 4.2)
      </text>
      <text x={446} y={108} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        Lactic acid from milk bacteria
      </text>
      <text x={446} y={136} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
        Excess H⁺ disrupts H-bonds
      </text>
      <rect x={366} y={148} width={160} height={26} rx={13} fill="var(--surface-raised)" stroke="var(--proton)" strokeWidth={1.3} />
      <text x={446} y={161} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={MONO} fill="var(--proton)">
        pH drops → 4.2
      </text>

      {/* Middle bond-snapping zone */}
      <rect x={16} y={194} width={568} height={140} rx={14} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.5} />
      <text x={300} y={220} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
        Internal Non-Covalent Braces Snap
      </text>

      {/* Separating chain segments with snapped H-bonds */}
      <path d="M 52 260 Q 140 226 230 264" fill="none" stroke="var(--accent)" strokeWidth={7} strokeLinecap="round" />
      <path d="M 370 260 Q 460 226 548 264" fill="none" stroke="var(--accent)" strokeWidth={7} strokeLinecap="round" />

      {/* Snapped bond icon in center */}
      <line x1={238} y1={264} x2={278} y2={264} stroke="var(--proton)" strokeWidth={3} strokeDasharray="4 4" />
      <line x1={322} y1={264} x2={362} y2={264} stroke="var(--proton)" strokeWidth={3} strokeDasharray="4 4" />
      <circle cx={300} cy={264} r={16} fill="var(--caution-soft)" stroke="var(--proton)" strokeWidth={2} />
      <text x={300} y={264} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
        ×
      </text>

      <text x={300} y={314} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Broken H-bonds trigger helices to uncoil and globules to open
      </text>

      <IntactPrimaryStrip />
    </g>
  )
}

/** Step 2: Unfolding collapse — 2° and 3° destroyed, 0% biological activity. */
function Step2() {
  return (
    <g>
      <text x={W / 2} y={28} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Denaturation: Helices Uncoil & Globules Unfold
      </text>

      {/* Unfolded chamber */}
      <rect x={16} y={48} width={382} height={284} rx={14} fill="var(--surface)" stroke="var(--proton)" strokeWidth={1.6} />
      <rect x={24} y={56} width={366} height={268} rx={10} fill="var(--caution-soft)" fillOpacity={0.35} />

      {/* Unravelled extended serpentine random coil */}
      <path
        d="M 48 162 C 88 104, 140 248, 198 148 C 244 76, 294 274, 366 158"
        fill="none"
        stroke="var(--accent)"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <path
        d="M 64 252 C 122 214, 188 292, 248 232 C 294 188, 336 266, 372 240"
        fill="none"
        stroke="var(--ox)"
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray="6 6"
        strokeOpacity={0.65}
      />

      {/* Lost active pocket marker */}
      <circle cx={292} cy={148} r={24} fill="none" stroke="var(--proton)" strokeWidth={2.2} strokeDasharray="4 4" />
      <text x={292} y={148} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
        Lost
      </text>

      <rect x={54} y={284} width={306} height={32} rx={16} fill="var(--surface)" stroke="var(--proton)" strokeWidth={1.3} />
      <text x={207} y={300} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
        Disordered random-coil strands
      </text>

      {/* Right telemetry cards */}
      <StatusCard x={410} y={48} w={174} title="2° Helices / Sheets" value="Destroyed" tone="var(--proton)" bg="var(--surface)" />
      <StatusCard x={410} y={146} w={174} title="3° Globular Fold" value="Destroyed" tone="var(--proton)" bg="var(--surface)" />
      <StatusCard x={410} y={244} w={174} title="Biological Activity" value="0% (Lost)" tone="var(--proton)" bg="var(--caution-soft)" />

      <IntactPrimaryStrip />
    </g>
  )
}

/** Step 3: Magnified intact covalent backbone + coagulated egg-white / curdled milk aggregates. */
function Step3() {
  return (
    <g>
      <text x={W / 2} y={28} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Primary Sequence Intact; Unfolded Chains Coagulate
      </text>

      {/* Top aggregate coagulation chamber */}
      <rect x={16} y={48} width={568} height={284} rx={14} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.5} />

      {/* Left: Tangled coagulated network */}
      <rect x={28} y={62} width={258} height={256} rx={12} fill="var(--precipitate)" fillOpacity={0.35} stroke="var(--caution)" strokeWidth={1.5} />
      <text x={157} y={88} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Coagulated / Curdled Clot
      </text>

      {/* Three entangled unfolded polypeptide strands */}
      <path
        d="M 46 144 C 94 104, 140 204, 196 134 C 224 98, 250 166, 270 140"
        fill="none"
        stroke="var(--accent)"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path
        d="M 48 196 C 100 242, 152 134, 206 206 C 234 242, 256 184, 272 210"
        fill="none"
        stroke="var(--ox)"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path
        d="M 46 250 C 90 206, 152 286, 210 242 C 238 220, 254 274, 272 256"
        fill="none"
        stroke="var(--work)"
        strokeWidth={6}
        strokeLinecap="round"
      />

      <text x={157} y={300} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--caution)">
        Insoluble entangled chains
      </text>

      {/* Right: Everyday NCERT examples */}
      <rect x={300} y={62} width={272} height={120} rx={12} fill="var(--surface-raised)" stroke="var(--heat)" strokeWidth={1.6} />
      <text x={314} y={90} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--heat)">
        1. Boiled Egg White
      </text>
      <text x={314} y={118} fontSize={16} fontFamily={FONT} fill="var(--fg)">
        Albumins unfold &amp; trap water
      </text>
      <text x={314} y={146} fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Opaque white solid clot
      </text>

      <rect x={300} y={196} width={272} height={122} rx={12} fill="var(--surface-raised)" stroke="var(--proton)" strokeWidth={1.6} />
      <text x={314} y={224} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
        2. Curdling of Milk
      </text>
      <text x={314} y={252} fontSize={16} fontFamily={FONT} fill="var(--fg)">
        Bacterial lactic acid lowers pH
      </text>
      <text x={314} y={280} fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Separates as solid milk curds
      </text>

      <IntactPrimaryStrip />
    </g>
  )
}

const VIEWS = [Step0, Step1, Step2, Step3] as const

export function ProteinDenaturationUnfolding({
  step,
}: {
  step: number
  reducedMotion: boolean
}) {
  const index = Math.min(PROTEIN_DENATURATION_STEP_COUNT - 1, Math.max(0, Math.round(step)))
  const View = VIEWS[index]
  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${PROTEIN_DENATURATION_STEP_ALTS[index]}, Step ${index + 1} of ${PROTEIN_DENATURATION_STEP_COUNT}`}
      data-step={index}
    >
      <View />
    </svg>
  )
}
