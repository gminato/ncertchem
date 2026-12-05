'use client'

import type { ReactNode } from 'react'
import {
  AMINE_HBOND_STEP_COUNT,
  AMINE_HBOND_STEP_TITLES,
  HBOND_EN_NITROGEN,
  HBOND_EN_OXYGEN,
  HBOND_GAPS,
  HBOND_PRIMARY_AMINE,
  HBOND_SECONDARY_AMINE,
  HBOND_TERTIARY_AMINE,
} from './amine-hbond-steps'
import stageStyles from '@/components/animations/c12-stage.module.css'

export interface AmineHBondNetworkProps {
  step: number
  reducedMotion: boolean
}

const W = 560
const H = 448

function LonePairLobe({
  cx,
  cy,
  angleDeg = 0,
}: {
  cx: number
  cy: number
  angleDeg?: number
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${angleDeg})`}>
      <ellipse
        cx={0}
        cy={0}
        rx={8}
        ry={13}
        fill="var(--lone-pair)"
        fillOpacity={0.22}
        stroke="var(--lone-pair-edge)"
        strokeWidth={1.3}
      />
      <circle cx={-2.8} cy={-2} r={2.2} fill="var(--lone-pair-edge)" />
      <circle cx={2.8} cy={-2} r={2.2} fill="var(--lone-pair-edge)" />
    </g>
  )
}

function LonePairDots({ cx, cy, vertical = false }: { cx: number; cy: number; vertical?: boolean }) {
  const dx = vertical ? 0 : 4
  const dy = vertical ? 4 : 0
  return (
    <g>
      <circle cx={cx - dx} cy={cy - dy} r={2.5} fill="var(--lone-pair-edge)" />
      <circle cx={cx + dx} cy={cy + dy} r={2.5} fill="var(--lone-pair-edge)" />
    </g>
  )
}

/** Step 1: N-H (EN 3.0) vs O-H (EN 3.5) bond polarity comparison. */
function BondPolarityComparison({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <g>
      <text x={W / 2} y={26} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--fg)">
        Bond polarity: N-H (EN 3.0) vs O-H (EN 3.5)
      </text>

      {/* Left card: Primary amine R-NH2 */}
      <rect x={14} y={42} width={258} height={268} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={28} y={68} fontSize={15} fontWeight={700} fill="var(--fg)">
        1° Amine (R-NH₂)
      </text>
      <rect x={170} y={49} width={90} height={26} rx={7} fill="var(--accent-soft)" stroke="var(--atom-n)" strokeWidth={1.1} />
      <text x={215} y={67} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--atom-n)">
        EN = {HBOND_EN_NITROGEN.toFixed(1)}
      </text>

      <text x={52} y={176} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--fg)">
        R
      </text>
      <line x1={66} y1={170} x2={114} y2={170} stroke="var(--fg)" strokeWidth={2.4} strokeLinecap="round" />

      <LonePairLobe cx={130} cy={128} />
      <text x={130} y={176} textAnchor="middle" fontSize={19} fontWeight={700} fill="var(--atom-n)">
        N
      </text>
      <text x={156} y={142} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--delta-minus)">
        δ⁻
      </text>

      {/* N-H right */}
      <line x1={146} y1={170} x2={198} y2={170} stroke="var(--fg)" strokeWidth={2.4} strokeLinecap="round" />
      <text x={214} y={176} textAnchor="middle" fontSize={17} fontWeight={700} fill="var(--fg)">
        H
      </text>
      <text x={214} y={144} textAnchor="middle" fontSize={15} fontWeight={600} fill="var(--delta-plus)">
        δ⁺
      </text>

      {/* N-H down */}
      <line x1={130} y1={186} x2={130} y2={228} stroke="var(--fg)" strokeWidth={2.4} strokeLinecap="round" />
      <text x={130} y={248} textAnchor="middle" fontSize={17} fontWeight={700} fill="var(--fg)">
        H
      </text>
      <text x={156} y={248} textAnchor="middle" fontSize={15} fontWeight={600} fill="var(--delta-plus)">
        δ⁺
      </text>

      <text x={143} y={292} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        Moderate N-H polarity
      </text>

      {/* Right card: Alcohol R-OH */}
      <rect x={288} y={42} width={258} height={268} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={302} y={68} fontSize={15} fontWeight={700} fill="var(--fg)">
        Alcohol (R-OH)
      </text>
      <rect x={444} y={49} width={90} height={26} rx={7} fill="var(--caution-soft)" stroke="var(--atom-o)" strokeWidth={1.1} />
      <text x={489} y={67} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        EN = {HBOND_EN_OXYGEN.toFixed(1)}
      </text>

      <text x={326} y={176} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--fg)">
        R
      </text>
      <line x1={340} y1={170} x2={394} y2={170} stroke="var(--fg)" strokeWidth={2.4} strokeLinecap="round" />

      <LonePairLobe cx={412} cy={128} />
      <LonePairLobe cx={412} cy={214} angleDeg={180} />
      <text x={412} y={176} textAnchor="middle" fontSize={19} fontWeight={700} fill="var(--atom-o)">
        O
      </text>
      <text x={442} y={142} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--delta-minus)">
        δ⁻
      </text>

      {/* Stronger polarised O-H bond */}
      <line x1={428} y1={170} x2={486} y2={170} stroke="var(--atom-o)" strokeWidth={3} strokeLinecap="round" />
      <polygon points="442,165 432,170 442,175" fill="var(--atom-o)" />
      <text x={502} y={176} textAnchor="middle" fontSize={17} fontWeight={700} fill="var(--fg)">
        H
      </text>
      <text x={502} y={144} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--delta-plus)">
        δ⁺
      </text>

      <text x={417} y={292} textAnchor="middle" fontSize={15} fontWeight={600} fill="var(--atom-o)">
        Stronger δ⁺ / δ⁻ pull
      </text>

      {/* Bottom meter comparing EN and H-bond pull */}
      <rect x={14} y={322} width={532} height={88} rx={10} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={28} y={352} fontSize={15} fontWeight={600} fill="var(--fg)">
        N (3.0)
      </text>
      <rect x={102} y={336} width={220} height={22} rx={6} fill="var(--accent-soft)" stroke="var(--atom-n)" strokeWidth={1.6} />
      <text x={334} y={352} fontSize={15} fill="var(--fg-muted)">
        Weaker N-H···N H-bonds
      </text>

      <text x={28} y={390} fontSize={15} fontWeight={600} fill="var(--fg)">
        O (3.5)
      </text>
      <rect x={102} y={374} width={286} height={22} rx={6} fill="var(--caution-soft)" stroke="var(--atom-o)" strokeWidth={1.6} />
      <text x={400} y={390} fontSize={15} fontWeight={600} fill="var(--atom-o)">
        Stronger O-H···O
      </text>

      {!reducedMotion ? (
        <circle cx={489} cy={170} r={16} fill="none" stroke="var(--delta-plus)" strokeOpacity={0.35} strokeWidth={1.5} />
      ) : null}

      <text x={W / 2} y={434} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        Greater heteroatom electronegativity drives tighter intermolecular H-bonds.
      </text>
    </g>
  )
}

/** Step 2: Primary amines (R-NH2) build a 2D branching N-H···N network (Fig. 9.2). */
function PrimaryAmineNetwork({ reducedMotion }: { reducedMotion: boolean }) {
  const dashStyle = reducedMotion ? undefined : { strokeDashoffset: 0 }

  return (
    <g>
      <text x={W / 2} y={24} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--fg)">
        Primary amines (R-NH₂): 2D H-bond network
      </text>

      <rect x={14} y={36} width={532} height={34} rx={8} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={28} y={58} fontSize={15} fontWeight={600} fill="var(--atom-n)">
        2 N-H donors + 1 N lone pair
      </text>
      <text x={532} y={58} textAnchor="end" fontSize={15} fontWeight={700} fill="var(--fg)">
        {HBOND_PRIMARY_AMINE.name}: {HBOND_PRIMARY_AMINE.printedBp} K
      </text>

      <rect x={14} y={78} width={532} height={314} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />

      {/* Dashed N-H···N intermolecular bridges */}
      <g stroke="var(--accent)" strokeWidth={2.8} strokeDasharray="5 4" strokeLinecap="round" style={dashStyle}>
        {/* Left outer continuation into Mol A top H */}
        <line x1={68} y1={116} x2={118} y2={116} />
        {/* Mol A H(right) -> Mol B N lone pair */}
        <line x1={212} y1={174} x2={258} y2={174} />
        {/* Mol B H(right) -> Mol C N lone pair */}
        <line x1={362} y1={174} x2={408} y2={174} />
        {/* Mol C H(top) and H(bottom) continuing right */}
        <line x1={448} y1={116} x2={504} y2={116} />
        <line x1={448} y1={232} x2={504} y2={232} />
        {/* Vertical branch: Mol B H(down) -> Mol D N lone pair */}
        <line x1={284} y1={244} x2={284} y2={284} />
        {/* Mol D H(left) continuing left and H(down) continuing right */}
        <line x1={154} y1={310} x2={208} y2={310} />
        <line x1={298} y1={364} x2={358} y2={364} />
      </g>

      {/* Molecule A (left): R-N(H)2 */}
      <g>
        <text x={64} y={180} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
          R
        </text>
        <line x1={78} y1={174} x2={118} y2={174} stroke="var(--fg)" strokeWidth={2.3} />
        <text x={134} y={180} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--atom-n)">
          N
        </text>
        <LonePairDots cx={134} cy={198} />
        <line x1={134} y1={158} x2={134} y2={130} stroke="var(--fg)" strokeWidth={2.3} />
        <text x={134} y={122} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
          H
        </text>
        <line x1={150} y1={174} x2={182} y2={174} stroke="var(--fg)" strokeWidth={2.3} />
        <text x={198} y={180} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
          H
        </text>
      </g>

      {/* Molecule B (center): R above N, H right, H down */}
      <g>
        <text x={284} y={122} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
          R
        </text>
        <line x1={284} y1={130} x2={284} y2={158} stroke="var(--fg)" strokeWidth={2.3} />
        <LonePairDots cx={266} cy={174} vertical />
        <text x={284} y={180} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--atom-n)">
          N
        </text>
        <line x1={300} y1={174} x2={332} y2={174} stroke="var(--fg)" strokeWidth={2.3} />
        <text x={348} y={180} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
          H
        </text>
        <line x1={284} y1={190} x2={284} y2={216} stroke="var(--fg)" strokeWidth={2.3} />
        <text x={284} y={234} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
          H
        </text>
      </g>

      {/* Molecule C (right): N-R right, H up, H down */}
      <g>
        <LonePairDots cx={416} cy={174} vertical />
        <text x={434} y={180} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--atom-n)">
          N
        </text>
        <line x1={450} y1={174} x2={488} y2={174} stroke="var(--fg)" strokeWidth={2.3} />
        <text x={504} y={180} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
          R
        </text>
        <line x1={434} y1={158} x2={434} y2={130} stroke="var(--fg)" strokeWidth={2.3} />
        <text x={434} y={122} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
          H
        </text>
        <line x1={434} y1={190} x2={434} y2={216} stroke="var(--fg)" strokeWidth={2.3} />
        <text x={434} y={234} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
          H
        </text>
      </g>

      {/* Molecule D (bottom center): H-N(R)-H */}
      <g>
        <LonePairDots cx={284} cy={292} />
        <text x={284} y={316} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--atom-n)">
          N
        </text>
        <line x1={268} y1={310} x2={236} y2={310} stroke="var(--fg)" strokeWidth={2.3} />
        <text x={222} y={316} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
          H
        </text>
        <line x1={300} y1={310} x2={336} y2={310} stroke="var(--fg)" strokeWidth={2.3} />
        <text x={352} y={316} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
          R
        </text>
        <line x1={284} y1={326} x2={284} y2={346} stroke="var(--fg)" strokeWidth={2.3} />
        <text x={284} y={368} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
          H
        </text>
      </g>

      <text x={118} y={368} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        Fig. 9.2 web
      </text>
      <text x={456} y={368} textAnchor="middle" fontSize={15} fontWeight={600} fill="var(--accent)">
        Highest amine b.p.
      </text>

      {/* Legend */}
      <line x1={34} y1={420} x2={68} y2={420} stroke="var(--fg)" strokeWidth={2.4} strokeLinecap="round" />
      <text x={76} y={425} fontSize={15} fill="var(--fg-muted)">
        Covalent bond
      </text>
      <line x1={202} y1={420} x2={240} y2={420} stroke="var(--accent)" strokeWidth={2.8} strokeDasharray="5 4" />
      <text x={248} y={425} fontSize={15} fontWeight={600} fill="var(--fg)">
        N-H···N H-bond
      </text>
      <LonePairDots cx={408} cy={420} />
      <text x={422} y={425} fontSize={15} fill="var(--fg-muted)">
        N lone pair
      </text>
    </g>
  )
}

/** Step 3: Secondary amines (R2NH) have only 1 N-H donor -> sparser association chain. */
function SecondaryAmineChain() {
  const centers = [104, 274, 444]
  const cy = 224

  return (
    <g>
      <text x={W / 2} y={24} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--fg)">
        Secondary amines (R₂NH): sparser H-bond chains
      </text>

      <rect x={14} y={36} width={532} height={34} rx={8} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={28} y={58} fontSize={15} fontWeight={600} fill="var(--atom-n)">
        1 N-H donor + 1 N lone pair
      </text>
      <text x={532} y={58} textAnchor="end" fontSize={15} fontWeight={700} fill="var(--fg)">
        {HBOND_SECONDARY_AMINE.formulaUnicode}: {HBOND_SECONDARY_AMINE.printedBp} K (−{HBOND_GAPS.primaryVsSecondaryK} K)
      </text>

      <rect x={14} y={78} width={532} height={314} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />

      {/* Top badge */}
      <rect x={134} y={92} width={292} height={28} rx={8} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.1} />
      <text x={280} y={111} textAnchor="middle" fontSize={15} fontWeight={600} fill="var(--caution)">
        2nd alkyl R replaces one N-H donor
      </text>

      {/* Single-file H-bond bridges */}
      <line x1={182} y1={cy} x2={244} y2={cy} stroke="var(--accent)" strokeWidth={2.6} strokeDasharray="5 4" />
      <line x1={352} y1={cy} x2={414} y2={cy} stroke="var(--accent)" strokeWidth={2.6} strokeDasharray="5 4" />

      {centers.map((cx, idx) => (
        <g key={`sec-${idx}`}>
          {/* Top R */}
          <text x={cx} y={cy - 68} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
            R
          </text>
          <line x1={cx} y1={cy - 58} x2={cx} y2={cy - 18} stroke="var(--fg)" strokeWidth={2.3} />

          {/* Bottom R (replacing the 2nd H) */}
          <line x1={cx} y1={cy + 18} x2={cx} y2={cy + 58} stroke="var(--fg)" strokeWidth={2.3} />
          <rect
            x={cx - 18}
            y={cy + 60}
            width={36}
            height={28}
            rx={8}
            fill="var(--caution-soft)"
            stroke="var(--caution)"
            strokeWidth={1.2}
          />
          <text x={cx} y={cy + 80} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--caution)">
            R
          </text>

          <LonePairDots cx={cx - 18} cy={cy} vertical />
          <text x={cx} y={cy + 6} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--atom-n)">
            N
          </text>

          {/* Single remaining N-H right */}
          <line x1={cx + 16} y1={cy} x2={cx + 46} y2={cy} stroke="var(--fg)" strokeWidth={2.3} />
          <text x={cx + 62} y={cy + 6} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--fg)">
            H
          </text>
        </g>
      ))}

      <text x={W / 2} y={366} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        Fewer bridges link neighbouring molecules, lowering vapourisation energy.
      </text>

      {/* Legend */}
      <line x1={34} y1={420} x2={68} y2={420} stroke="var(--fg)" strokeWidth={2.4} strokeLinecap="round" />
      <text x={76} y={425} fontSize={15} fill="var(--fg-muted)">
        Covalent bond
      </text>
      <line x1={202} y1={420} x2={240} y2={420} stroke="var(--accent)" strokeWidth={2.6} strokeDasharray="5 4" />
      <text x={248} y={425} fontSize={15} fontWeight={600} fill="var(--fg)">
        Fewer N-H···N links
      </text>
      <LonePairDots cx={408} cy={420} />
      <text x={422} y={425} fontSize={15} fill="var(--fg-muted)">
        N lone pair
      </text>
    </g>
  )
}

/** Step 4: Tertiary amines (R3N) have zero N-H hydrogens -> zero intermolecular H-bonding. */
function TertiaryAmineDipoles() {
  const nodes = [
    { x: 112, y: 214 },
    { x: 280, y: 266 },
    { x: 448, y: 210 },
  ]

  return (
    <g>
      <text x={W / 2} y={24} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--fg)">
        Tertiary amines (R₃N): zero self H-bonding
      </text>

      <rect x={14} y={36} width={532} height={34} rx={8} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={28} y={58} fontSize={15} fontWeight={600} fill="var(--caution)">
        0 N-H donors (3 C-N bonds)
      </text>
      <text x={532} y={58} textAnchor="end" fontSize={15} fontWeight={700} fill="var(--fg)">
        C₂H₅N(CH₃)₂: {HBOND_TERTIARY_AMINE.printedBp} K
      </text>

      <rect x={14} y={78} width={532} height={314} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />

      <rect x={116} y={92} width={328} height={28} rx={8} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.1} />
      <text x={280} y={111} textAnchor="middle" fontSize={15} fontWeight={600} fill="var(--caution)">
        No N-H hydrogen → N-H···N bridges vanish
      </text>

      {/* Weak dipole/dispersion lines */}
      <line x1={174} y1={226} x2={220} y2={248} stroke="var(--dipole)" strokeWidth={2} strokeDasharray="3 5" />
      <line x1={340} y1={248} x2={386} y2={224} stroke="var(--dipole)" strokeWidth={2} strokeDasharray="3 5" />

      {nodes.map((n, idx) => (
        <g key={`tert-${idx}`}>
          {/* Faint dipole / dispersion halo */}
          <ellipse
            cx={n.x}
            cy={n.y + 4}
            rx={68}
            ry={62}
            fill="var(--surface)"
            fillOpacity={0.55}
            stroke="var(--dipole)"
            strokeWidth={1.5}
            strokeDasharray="4 4"
          />

          <LonePairLobe cx={n.x} cy={n.y - 38} />
          <text x={n.x} y={n.y + 6} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--atom-n)">
            N
          </text>

          {/* Three R groups around N */}
          <line x1={n.x - 16} y1={n.y - 4} x2={n.x - 40} y2={n.y - 18} stroke="var(--fg)" strokeWidth={2.3} />
          <text x={n.x - 48} y={n.y - 20} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--fg)">
            R
          </text>

          <line x1={n.x + 16} y1={n.y - 4} x2={n.x + 40} y2={n.y - 18} stroke="var(--fg)" strokeWidth={2.3} />
          <text x={n.x + 48} y={n.y - 20} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--fg)">
            R
          </text>

          <line x1={n.x} y1={n.y + 16} x2={n.x} y2={n.y + 38} stroke="var(--fg)" strokeWidth={2.3} />
          <text x={n.x} y={n.y + 54} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--fg)">
            R
          </text>
        </g>
      ))}

      <text x={W / 2} y={368} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        Only weaker C-N dipole-dipole and dispersion attractions remain.
      </text>

      {/* Legend */}
      <line x1={34} y1={420} x2={68} y2={420} stroke="var(--fg)" strokeWidth={2.4} strokeLinecap="round" />
      <text x={76} y={425} fontSize={15} fill="var(--fg-muted)">
        C-N bond
      </text>
      <line x1={164} y1={420} x2={202} y2={420} stroke="var(--dipole)" strokeWidth={2.2} strokeDasharray="3 5" />
      <text x={210} y={425} fontSize={15} fontWeight={600} fill="var(--dipole)">
        Weak dipole / dispersion
      </text>
      <LonePairDots cx={410} cy={420} />
      <text x={424} y={425} fontSize={15} fill="var(--fg-muted)">
        N lone pair
      </text>
    </g>
  )
}

export function AmineHBondNetwork({ step, reducedMotion }: AmineHBondNetworkProps) {
  const index = Math.min(Math.max(0, Math.round(step)), AMINE_HBOND_STEP_COUNT - 1)
  let scene: ReactNode
  switch (index) {
    case 0:
      scene = <BondPolarityComparison reducedMotion={reducedMotion} />
      break
    case 1:
      scene = <PrimaryAmineNetwork reducedMotion={reducedMotion} />
      break
    case 2:
      scene = <SecondaryAmineChain />
      break
    default:
      scene = <TertiaryAmineDipoles />
  }

  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      role="img"
      aria-label={AMINE_HBOND_STEP_TITLES[index]}
      data-step={index}
    >
      {scene}
    </svg>
  )
}
