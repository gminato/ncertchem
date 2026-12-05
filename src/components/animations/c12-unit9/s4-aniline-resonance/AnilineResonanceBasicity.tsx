'use client'

import {
  ANILINE_COMPARISON_DATA,
  getAnilineResonanceStep,
} from './aniline-resonance-steps'
import stageStyles from '@/components/animations/c12-stage.module.css'

export interface AnilineResonanceBasicityProps {
  step: number
  reducedMotion: boolean
}

const W = 600
const H = 500
const FONT = 'var(--font-sans)'
const MONO = 'var(--font-mono)'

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
        x={136}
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

/** Regular hexagon vertices around (cx, cy) with radius r. Pointy-top puts C-1 at top; flat-top puts vertices at left/right. */
function hexPts(
  cx: number,
  cy: number,
  r: number,
  orientation: 'pointy' | 'flat' = 'pointy',
): [number, number][] {
  const pts: [number, number][] = []
  const offset = orientation === 'pointy' ? -90 : 0
  for (let i = 0; i < 6; i++) {
    const a = ((i * 60 + offset) * Math.PI) / 180
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
  }
  return pts
}

function MiniBenzene({
  cx,
  cy,
  r,
  doubleEdges,
  circle = false,
  orientation = 'pointy',
}: {
  cx: number
  cy: number
  r: number
  doubleEdges?: readonly number[]
  circle?: boolean
  orientation?: 'pointy' | 'flat'
}) {
  const pts = hexPts(cx, cy, r, orientation)
  const poly = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  return (
    <g>
      <polygon
        points={poly}
        fill="none"
        stroke="var(--fg)"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      {circle && (
        <circle
          cx={cx}
          cy={cy}
          r={r * 0.62}
          fill="none"
          stroke="var(--pi-lobe)"
          strokeWidth={1.8}
          strokeDasharray="4 3"
        />
      )}
      {doubleEdges?.map((edgeIdx) => {
        const [x1, y1] = pts[edgeIdx]
        const [x2, y2] = pts[(edgeIdx + 1) % 6]
        const mx = (x1 + x2) / 2
        const my = (y1 + y2) / 2
        const dx = cx - mx
        const dy = cy - my
        const len = Math.hypot(dx, dy)
        const off = r * 0.18
        const ix = (dx / len) * off
        const iy = (dy / len) * off
        const sx1 = x1 + (x2 - x1) * 0.16 + ix
        const sy1 = y1 + (y2 - y1) * 0.16 + iy
        const sx2 = x2 - (x2 - x1) * 0.16 + ix
        const sy2 = y2 - (y2 - y1) * 0.16 + iy
        return (
          <line
            key={edgeIdx}
            x1={sx1}
            y1={sy1}
            x2={sx2}
            y2={sy2}
            stroke="var(--fg)"
            strokeWidth={2}
            strokeLinecap="round"
          />
        )
      })}
    </g>
  )
}

function StepLocalisedVsConjugated() {
  return (
    <g>
      {/* Left panel: Ammonia */}
      <rect x={22} y={72} width={264} height={362} rx={12} fill="var(--surface)" stroke="var(--fwd)" strokeWidth={1.6} />
      <text x={154} y={102} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        Ammonia (NH₃)
      </text>
      <text x={154} y={124} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={MONO} fill="var(--fg-muted)">
        pKb = {ANILINE_COMPARISON_DATA.ammonia.printed}
      </text>

      {/* Incoming H+ */}
      <circle cx={154} cy={162} r={16} fill="var(--success-soft)" stroke="var(--fwd)" strokeWidth={1.5} />
      <text x={154} y={162} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        H⁺
      </text>

      {/* sp3 lone pair pointing straight up at H+ */}
      <path
        d="M 154 246 C 128 192, 180 192, 154 246 Z"
        fill="var(--lone-pair)"
        fillOpacity={0.34}
        stroke="var(--lone-pair-edge)"
        strokeWidth={1.8}
      />
      <circle cx={148} cy={218} r={3.2} fill="var(--lone-pair-edge)" />
      <circle cx={160} cy={218} r={3.2} fill="var(--lone-pair-edge)" />

      {/* N and 3 H bonds */}
      <line x1={138} y1={264} x2={106} y2={290} stroke="var(--bond)" strokeWidth={2.6} />
      <line x1={154} y1={270} x2={154} y2={304} stroke="var(--bond)" strokeWidth={2.6} />
      <line x1={170} y1={264} x2={202} y2={290} stroke="var(--bond)" strokeWidth={2.6} />
      <text x={154} y={260} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        N
      </text>
      <text x={96} y={298} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        H
      </text>
      <text x={154} y={318} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        H
      </text>
      <text x={212} y={298} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        H
      </text>

      <rect x={38} y={352} width={232} height={64} rx={8} fill="var(--success-soft)" />
      <text x={154} y={378} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        Localised sp³ lone pair
      </text>
      <text x={154} y={402} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg)">
        Readily accepts a proton
      </text>

      {/* Right panel: Aniline */}
      <rect x={314} y={72} width={264} height={362} rx={12} fill="var(--surface)" stroke="var(--rev)" strokeWidth={1.6} />
      <text x={446} y={102} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--rev)">
        Aniline (C₆H₅NH₂)
      </text>
      <text x={446} y={124} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={MONO} fill="var(--fg-muted)">
        pKb = {ANILINE_COMPARISON_DATA.aniline.printed}
      </text>

      {/* Benzene ring + NH2 */}
      <MiniBenzene cx={446} cy={272} r={54} circle />
      <line x1={446} y1={218} x2={446} y2={186} stroke="var(--fg)" strokeWidth={2.4} />
      <text x={446} y={170} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        NH₂
      </text>
      {/* Lone pair dots being pulled into ring */}
      <circle cx={439} cy={150} r={3} fill="var(--e-arrow)" />
      <circle cx={453} cy={150} r={3} fill="var(--e-arrow)" />

      {/* Curved delocalisation arrow from N lone pair down into benzene pi ring */}
      <path
        d="M 464 156 Q 494 188 474 244"
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2.4}
        strokeDasharray="5 3"
        markerEnd="url(#an-arrow-e)"
      />
      <text x={534} y={200} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--e-arrow)">
        π overlap
      </text>

      <rect x={330} y={352} width={232} height={64} rx={8} fill="var(--surface-raised)" stroke="var(--rev)" strokeWidth={1} />
      <text x={446} y={378} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--rev)">
        Delocalised into ring
      </text>
      <text x={446} y={402} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg)">
        Protonation suppressed
      </text>
    </g>
  )
}

function ResonanceRing({
  cx,
  cy,
  roman,
  doubleEdges,
  nDouble,
  minusPos,
}: {
  cx: number
  cy: number
  roman: string
  doubleEdges: readonly number[]
  nDouble: boolean
  minusPos?: 'ortho-r' | 'para' | 'ortho-l'
}) {
  const r = 34
  const pts = hexPts(cx, cy, r)
  return (
    <g>
      <MiniBenzene cx={cx} cy={cy} r={r} doubleEdges={doubleEdges} />
      {/* C1-N bond (single or double) */}
      {nDouble ? (
        <g>
          <line x1={cx - 3.5} y1={cy - r} x2={cx - 3.5} y2={cy - r - 22} stroke="var(--fg)" strokeWidth={2} />
          <line x1={cx + 3.5} y1={cy - r} x2={cx + 3.5} y2={cy - r - 22} stroke="var(--fg)" strokeWidth={2} />
        </g>
      ) : (
        <line x1={cx} y1={cy - r} x2={cx} y2={cy - r - 22} stroke="var(--fg)" strokeWidth={2.2} />
      )}
      <text
        x={cx}
        y={cy - r - 34}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily={FONT}
        fill={nDouble ? 'var(--rev)' : 'var(--atom-n)'}
      >
        {nDouble ? '⁺NH₂' : 'NH₂'}
      </text>

      {/* Negative charge badge at ortho/para */}
      {minusPos === 'ortho-r' && (
        <text
          x={pts[1][0] + 14}
          y={pts[1][1] - 2}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={700}
          fontFamily={FONT}
          fill="var(--delta-minus)"
        >
          :⁻
        </text>
      )}
      {minusPos === 'para' && (
        <text
          x={pts[3][0]}
          y={pts[3][1] + 13}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={700}
          fontFamily={FONT}
          fill="var(--delta-minus)"
        >
          :⁻
        </text>
      )}
      {minusPos === 'ortho-l' && (
        <text
          x={pts[5][0] - 14}
          y={pts[5][1] - 2}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={700}
          fontFamily={FONT}
          fill="var(--delta-minus)"
        >
          :⁻
        </text>
      )}

      {/* Roman numeral label */}
      <text
        x={cx}
        y={cy + r + 42}
        textAnchor="middle"
        fontSize={15}
        fontWeight={700}
        fontFamily={FONT}
        fill="var(--fg-muted)"
      >
        {roman}
      </text>
    </g>
  )
}

function StepFiveResonanceForms() {
  return (
    <g>
      {/* Top row: I, II, III */}
      <ResonanceRing cx={106} cy={176} roman="(I)" doubleEdges={[0, 2, 4]} nDouble={false} />
      <text x={202} y={176} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        ↔
      </text>
      <ResonanceRing cx={300} cy={176} roman="(II) ortho" doubleEdges={[2, 4]} nDouble minusPos="ortho-r" />
      <text x={398} y={176} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        ↔
      </text>
      <ResonanceRing cx={494} cy={176} roman="(III) para" doubleEdges={[1, 4]} nDouble minusPos="para" />

      {/* Bottom row: IV, V + Summary pill */}
      <ResonanceRing cx={158} cy={354} roman="(IV) ortho" doubleEdges={[1, 3]} nDouble minusPos="ortho-l" />
      <text x={256} y={354} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        ↔
      </text>
      <ResonanceRing cx={354} cy={354} roman="(V)" doubleEdges={[1, 3, 5]} nDouble={false} />

      {/* Callout card bottom right */}
      <rect x={426} y={306} width={154} height={96} rx={10} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.4} />
      <text x={503} y={336} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        5 forms
      </text>
      <text x={503} y={362} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg)">
        e⁻ density drops
      </text>
      <text x={503} y={384} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg)">
        on nitrogen
      </text>
    </g>
  )
}

function StepAniliniumCollapse() {
  return (
    <g>
      {/* Top section: Neutral aniline (5) -> Anilinium (2 Kekule) */}
      <rect x={22} y={72} width={164} height={198} rx={12} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={104} y={98} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Aniline (5 forms)
      </text>
      <MiniBenzene cx={104} cy={196} r={40} circle />
      <line x1={104} y1={156} x2={104} y2={132} stroke="var(--fg)" strokeWidth={2.2} />
      <text x={104} y={120} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        N̈H₂
      </text>

      {/* + H+ arrow */}
      <text x={242} y={148} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        + H⁺
      </text>
      <g stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" fill="none">
        <path d="M 210 172 L 274 172 L 266 166" />
        <path d="M 274 182 L 210 182 L 218 188" />
      </g>
      <text x={242} y={210} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--rev)">
        resisted
      </text>

      {/* Right box: Anilinium ion (only 2 Kekule forms) */}
      <rect x={298} y={72} width={280} height={198} rx={12} fill="var(--surface)" stroke="var(--rev)" strokeWidth={1.6} />
      <text x={438} y={98} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--rev)">
        Anilinium ion (only 2 Kekulé)
      </text>

      {/* Kekule 1 */}
      <MiniBenzene cx={364} cy={196} r={35} doubleEdges={[0, 2, 4]} />
      <line x1={364} y1={161} x2={364} y2={137} stroke="var(--fg)" strokeWidth={2.2} />
      <text x={364} y={123} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--rev)">
        ⁺NH₃
      </text>

      <text x={438} y={196} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        ↔
      </text>

      {/* Kekule 2 */}
      <MiniBenzene cx={512} cy={196} r={35} doubleEdges={[1, 3, 5]} />
      <line x1={512} y1={161} x2={512} y2={137} stroke="var(--fg)" strokeWidth={2.2} />
      <text x={512} y={123} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--rev)">
        ⁺NH₃
      </text>

      {/* Bottom stability comparison bar */}
      <rect x={22} y={292} width={556} height={142} rx={12} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4} />
      <text x={40} y={320} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Resonance stabilisation lost on protonation
      </text>

      {/* Bar 1: Aniline (5 forms) */}
      <text x={40} y={358} fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--accent)">
        C₆H₅NH₂
      </text>
      <rect x={156} y={340} width={340} height={24} rx={6} fill="var(--accent)" fillOpacity={0.85} />
      <text x={508} y={358} fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        5 forms
      </text>

      {/* Bar 2: Anilinium (2 forms) */}
      <text x={40} y={404} fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--rev)">
        C₆H₅NH₃⁺
      </text>
      <rect x={156} y={386} width={136} height={24} rx={6} fill="var(--rev)" fillOpacity={0.8} />
      <text x={304} y={404} fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--rev)">
        2 Kekulé forms (−3 lost)
      </text>
    </g>
  )
}

function StepSpacerAndSubstituents() {
  return (
    <g>
      {/* Top panel: Phenylmethanamine (-CH2- spacer) */}
      <rect x={22} y={68} width={556} height={148} rx={12} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={40} y={96} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Phenylmethanamine (pKb = {ANILINE_COMPARISON_DATA.phenylmethanamine.printed}) vs NH₃ ({ANILINE_COMPARISON_DATA.ammonia.printed})
      </text>

      {/* Ring - CH2 - NH2 (flat-top hexagon so bond meets right ring vertex at cx + r) */}
      <MiniBenzene cx={86} cy={156} r={34} circle orientation="flat" />
      <line x1={120} y1={156} x2={154} y2={156} stroke="var(--fg)" strokeWidth={2.4} />

      {/* Highlighted -CH2- conjugation wall */}
      <rect x={154} y={134} width={76} height={44} rx={8} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.6} />
      <text x={192} y={156} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
        −CH₂−
      </text>

      <line x1={232} y1={156} x2={266} y2={156} stroke="var(--fg)" strokeWidth={2.4} />
      <text x={294} y={156} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        N̈H₂
      </text>

      <text x={352} y={146} fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        sp³ blocks π overlap
      </text>
      <text x={352} y={172} fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Lone pair stays on N
      </text>

      {/* Bottom split: Electron-releasing vs Electron-withdrawing substituents */}
      <rect x={22} y={232} width={268} height={204} rx={12} fill="var(--surface)" stroke="var(--fwd)" strokeWidth={1.6} />
      <text x={156} y={260} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        Electron-releasing groups
      </text>
      <text x={156} y={288} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={MONO} fill="var(--fg)">
        −OCH₃ , −CH₃
      </text>

      {/* Mini push arrow into ring -> N */}
      <line x1={62} y1={336} x2={240} y2={336} stroke="var(--fwd)" strokeWidth={2.6} markerEnd="url(#an-arrow-fwd)" />
      <text x={156} y={322} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fwd)">
        push e⁻ toward −NH₂
      </text>

      <rect x={38} y={362} width={236} height={58} rx={8} fill="var(--success-soft)" />
      <text x={156} y={386} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        Basicity increases
      </text>
      <text x={156} y={408} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg)">
        Lower pKb than aniline
      </text>

      {/* Right box: Electron-withdrawing */}
      <rect x={310} y={232} width={268} height={204} rx={12} fill="var(--surface)" stroke="var(--rev)" strokeWidth={1.6} />
      <text x={444} y={260} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--rev)">
        Electron-withdrawing groups
      </text>
      <text x={444} y={288} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={MONO} fill="var(--fg)">
        −NO₂, −SO₃H, −COOH, −X
      </text>

      {/* Mini pull arrow away from N */}
      <line x1={536} y1={336} x2={358} y2={336} stroke="var(--rev)" strokeWidth={2.6} markerEnd="url(#an-arrow-rev)" />
      <text x={444} y={322} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--rev)">
        pull e⁻ away from −NH₂
      </text>

      <rect x={326} y={362} width={236} height={58} rx={8} fill="var(--surface-raised)" stroke="var(--rev)" strokeWidth={1} />
      <text x={444} y={386} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--rev)">
        Basicity decreases
      </text>
      <text x={444} y={408} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg)">
        Higher pKb than aniline
      </text>
    </g>
  )
}

export function AnilineResonanceBasicity({ step }: AnilineResonanceBasicityProps) {
  const active = getAnilineResonanceStep(step)

  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={active.alt}
    >
      <defs>
        <marker
          id="an-arrow-e"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--e-arrow)" />
        </marker>
        <marker
          id="an-arrow-fwd"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--fwd)" />
        </marker>
        <marker
          id="an-arrow-rev"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--rev)" />
        </marker>
      </defs>

      <StepFrame badge={active.badge} title={active.title} footer={active.footer} />

      {active.index === 0 && <StepLocalisedVsConjugated />}
      {active.index === 1 && <StepFiveResonanceForms />}
      {active.index === 2 && <StepAniliniumCollapse />}
      {active.index === 3 && <StepSpacerAndSubstituents />}
    </svg>
  )
}
