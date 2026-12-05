'use client'

import {
  BIO_COLORS,
  BIO_FONT,
  BioHeader,
  BioPill,
  FuranParentRing,
  HaworthFructofuranose,
  HaworthGlucopyranose,
  LabTestTube,
  PyranParentRing,
} from '../s1-shared/CarbohydratePrimitives'
import {
  CYCLIC_RINGS_DATA,
  CYCLIC_RINGS_STEP_ALTS,
  CYCLIC_RINGS_STEP_COUNT,
  clampCyclicRingsStep,
} from './cyclic-rings-steps'
import stageStyles from '@/components/animations/c12-stage.module.css'

const W = 600
const H = 450

function Step0Anomalies() {
  return (
    <g>
      <BioHeader title="Three Clues Against a Permanent Open Chain" badge="Sec. 10.1.2.1" width={W} />

      {/* Card 1: Schiff's & NaHSO3 negative */}
      <rect x={18} y={64} width={178} height={272} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.caution} strokeWidth={1.6} />
      <text x={107} y={90} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.caution}>
        1. Missing Tests
      </text>
      <LabTestTube
        cx={72}
        topY={110}
        height={110}
        width={42}
        liquidFill={BIO_COLORS.cautionSoft}
        liquidEdge={BIO_COLORS.caution}
        liquidHeight={56}
        variant="negative-cross"
      />
      <LabTestTube
        cx={142}
        topY={110}
        height={110}
        width={42}
        liquidFill={BIO_COLORS.glassFill}
        liquidEdge={BIO_COLORS.muted}
        liquidHeight={56}
        variant="negative-cross"
      />
      <text x={72} y={244} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Schiff&apos;s
      </text>
      <text x={142} y={244} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        NaHSO₃
      </text>
      <BioPill
        x={30}
        y={278}
        w={154}
        h={38}
        text="Both Negative"
        fill={BIO_COLORS.cautionSoft}
        stroke={BIO_COLORS.caution}
        color={BIO_COLORS.caution}
        fontSize={15}
      />

      {/* Card 2: Pentaacetate fails NH2OH */}
      <rect x={211} y={64} width={178} height={272} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} strokeWidth={1.6} />
      <text x={300} y={90} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        2. Pentaacetate
      </text>
      <rect x={228} y={114} width={144} height={54} rx={10} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} />
      <text x={300} y={136} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Ring locked
      </text>
      <text x={300} y={158} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        5 × (-OCOCH₃)
      </text>
      <text x={300} y={200} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        + NH₂OH
      </text>
      <text x={300} y={232} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.caution}>
        No Oxime Formed
      </text>
      <BioPill
        x={223}
        y={278}
        w={154}
        h={38}
        text="No Free -CHO"
        fill={BIO_COLORS.cautionSoft}
        stroke={BIO_COLORS.caution}
        color={BIO_COLORS.caution}
        fontSize={15}
      />

      {/* Card 3: Two crystalline forms alpha vs beta */}
      <rect x={404} y={64} width={178} height={272} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.accent} strokeWidth={1.6} />
      <text x={493} y={90} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        3. Two Crystals
      </text>

      <rect x={418} y={108} width={150} height={96} rx={10} fill={BIO_COLORS.accentSoft} stroke={BIO_COLORS.accent} strokeWidth={1.3} />
      <text x={493} y={132} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        {`${CYCLIC_RINGS_DATA.alphaGlucose.symbol}-D-(+)-Glucose`}
      </text>
      <text x={493} y={158} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {`m.p. ${CYCLIC_RINGS_DATA.alphaGlucose.meltingPointK} K`}
      </text>
      <text x={493} y={184} textAnchor="middle" fontSize={15} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        {`at ${CYCLIC_RINGS_DATA.alphaGlucose.crystallisationTempK} K conc.`}
      </text>

      <rect x={418} y={220} width={150} height={96} rx={10} fill={BIO_COLORS.successSoft} stroke={BIO_COLORS.success} strokeWidth={1.3} />
      <text x={493} y={244} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        {`${CYCLIC_RINGS_DATA.betaGlucose.symbol}-D-(+)-Glucose`}
      </text>
      <text x={493} y={270} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {`m.p. ${CYCLIC_RINGS_DATA.betaGlucose.meltingPointK} K`}
      </text>
      <text x={493} y={296} textAnchor="middle" fontSize={15} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        {`at ${CYCLIC_RINGS_DATA.betaGlucose.crystallisationTempK} K hot sat.`}
      </text>

      {/* Bottom conclusion */}
      <rect x={18} y={352} width={564} height={80} rx={12} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} strokeWidth={1.4} />
      <text x={300} y={382} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Open-chain C-1 aldehyde is masked inside a ring
      </text>
      <text x={300} y={410} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        C-5 -OH adds to C-1 -CHO forming a 6-membered hemiacetal
      </text>
    </g>
  )
}

function Step1RingClosure() {
  const cx = 136
  const yStart = 148
  const dy = 38
  const rows = [
    { c: '2', left: 'H', right: 'OH' },
    { c: '3', left: 'HO', right: 'H' },
    { c: '4', left: 'H', right: 'OH' },
    { c: '5', left: 'H', right: 'OH' },
  ]

  return (
    <g>
      <BioHeader title="Intramolecular Hemiacetal Closure" badge="C-5 → C-1" width={W} />

      {/* Left: Open chain with C-5 OH -> C-1 CHO attack arrow */}
      <rect x={18} y={62} width={286} height={286} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} strokeWidth={1.5} />
      <text x={161} y={86} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Open-Chain D-(+)-Glucose
      </text>

      {/* C1 aldehyde top */}
      <text x={52} y={114} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        C1
      </text>
      <text x={136} y={114} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        H–C=O
      </text>
      <line x1={cx} y1={128} x2={cx} y2={yStart + 3 * dy + 20} stroke={BIO_COLORS.fg} strokeWidth={2} />

      {rows.map((r, i) => {
        const y = yStart + i * dy
        const isC5 = r.c === '5'
        return (
          <g key={r.c}>
            <line x1={cx - 22} y1={y} x2={cx + 22} y2={y} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
            <text x={52} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={isC5 ? BIO_COLORS.success : BIO_COLORS.locant}>
              {`C${r.c}`}
            </text>
            <text x={cx - 28} y={y} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
              {r.left}
            </text>
            <text
              x={cx + 28}
              y={y}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={15.5}
              fontWeight={700}
              fontFamily={BIO_FONT}
              fill={isC5 ? BIO_COLORS.success : BIO_COLORS.fg}
            >
              {r.right}
            </text>
          </g>
        )
      })}

      {/* C6 bottom */}
      <text x={52} y={304} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.locant}>
        C6
      </text>
      <text x={cx} y={304} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH₂OH
      </text>

      {/* Curved electron-pushing arrow from C5-OH up to C1 */}
      <path
        d="M 196 262 C 266 244, 266 130, 178 116"
        fill="none"
        stroke={BIO_COLORS.eArrow}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      <polygon points="168,115 182,110 180,122" fill={BIO_COLORS.eArrow} />
      <text x={252} y={190} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.eArrow}>
        Attack
      </text>

      {/* Right: Closed 6-membered hemiacetal */}
      <rect x={320} y={62} width={262} height={286} rx={12} fill={BIO_COLORS.accentSoft} stroke={BIO_COLORS.accent} strokeWidth={1.6} />
      <text x={451} y={86} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        6-Membered Hemiacetal
      </text>

      <HaworthGlucopyranose cx={451} cy={210} anomer="alpha" rx={62} ry={44} showNumbers={false} highlightAnomer />

      <text x={451} y={332} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        C1–O–C5 ring closed
      </text>

      {/* Bottom explanation */}
      <rect x={18} y={362} width={564} height={70} rx={12} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} strokeWidth={1.3} />
      <text x={300} y={389} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Cyclic α and β rings stay in equilibrium with a tiny trace of open chain
      </text>
      <text x={300} y={415} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        Strong irreversible reagents (NH₂OH, HCN, Br₂) pull it open; Schiff&apos;s fails
      </text>
    </g>
  )
}

function CyclicFischerCard({
  x0,
  anomer,
}: {
  x0: number
  anomer: 'alpha' | 'beta'
}) {
  const cx = x0 + 90
  const c1y = 122
  const rows = [
    { c: '2', left: 'H', right: 'OH' },
    { c: '3', left: 'HO', right: 'H' },
    { c: '4', left: 'H', right: 'OH' },
  ]
  const c5y = 274
  const dy = 38
  const bridgeX = cx + 74
  const isAlpha = anomer === 'alpha'
  const badgeColor = isAlpha ? BIO_COLORS.accent : BIO_COLORS.success
  const badgeSoft = isAlpha ? BIO_COLORS.accentSoft : BIO_COLORS.successSoft

  return (
    <g>
      <rect x={x0} y={62} width={236} height={284} rx={12} fill={BIO_COLORS.surface} stroke={badgeColor} strokeWidth={1.7} />
      <text x={x0 + 118} y={84} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={badgeColor}>
        {isAlpha ? 'α-D-(+)-Glucose' : 'β-D-(+)-Glucose'}
      </text>

      {/* Hemiacetal ring oxygen bridge from C1 to C5 */}
      <path
        d={`M ${cx} ${c1y - 8} L ${cx} ${c1y - 20} L ${bridgeX} ${c1y - 20} L ${bridgeX} ${c5y} L ${cx + 12} ${c5y}`}
        fill="none"
        stroke={BIO_COLORS.atomO}
        strokeWidth={2.2}
      />
      <circle cx={bridgeX} cy={(c1y - 20 + c5y) / 2} r={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.atomO} strokeWidth={1.4} />
      <text
        x={bridgeX}
        y={(c1y - 20 + c5y) / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15.5}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.atomO}
      >
        O
      </text>

      {/* Vertical C1-C6 spine */}
      <line x1={cx} y1={c1y} x2={cx} y2={c5y + 22} stroke={BIO_COLORS.fg} strokeWidth={2} />

      {/* C1 anomeric centre */}
      <rect
        x={isAlpha ? cx + 16 : cx - 64}
        y={c1y - 14}
        width={44}
        height={28}
        rx={8}
        fill={badgeSoft}
        stroke={badgeColor}
        strokeWidth={1.5}
      />
      <line x1={cx - 18} y1={c1y} x2={cx + 18} y2={c1y} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
      <text
        x={cx - 24}
        y={c1y}
        textAnchor="end"
        dominantBaseline="central"
        fontSize={15.5}
        fontWeight={isAlpha ? 600 : 700}
        fontFamily={BIO_FONT}
        fill={isAlpha ? BIO_COLORS.muted : badgeColor}
      >
        {isAlpha ? 'H' : 'HO'}
      </text>
      <text
        x={cx + 24}
        y={c1y}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={15.5}
        fontWeight={isAlpha ? 700 : 600}
        fontFamily={BIO_FONT}
        fill={isAlpha ? badgeColor : BIO_COLORS.muted}
      >
        {isAlpha ? 'OH' : 'H'}
      </text>

      {/* C2, C3, C4 */}
      {rows.map((r, i) => {
        const y = c1y + (i + 1) * dy
        return (
          <g key={r.c}>
            <line x1={cx - 18} y1={y} x2={cx + 18} y2={y} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
            <text x={cx - 24} y={y} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
              {r.left}
            </text>
            <text x={cx + 24} y={y} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
              {r.right}
            </text>
          </g>
        )
      })}

      {/* C5 */}
      <line x1={cx - 18} y1={c5y} x2={cx + 14} y2={c5y} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
      <text x={cx - 24} y={c5y} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        H
      </text>

      {/* C6 */}
      <text x={cx} y={c5y + 36} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH₂OH
      </text>
    </g>
  )
}

function Step2CyclicFischerAnomers() {
  return (
    <g>
      <BioHeader title="Anomeric Carbon C-1 in Cyclic Fischer" badge="α vs β" width={W} />

      <CyclicFischerCard x0={18} anomer="alpha" />

      {/* Center equilibrium sign */}
      <text x={300} y={190} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        ⇌
      </text>
      <text x={300} y={220} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        Open
      </text>
      <text x={300} y={244} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        trace
      </text>

      <CyclicFischerCard x0={346} anomer="beta" />

      {/* Bottom explanation */}
      <rect x={18} y={362} width={564} height={70} rx={12} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} strokeWidth={1.3} />
      <text x={300} y={389} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        C-1 becomes a new asymmetric centre called the anomeric carbon
      </text>
      <text x={300} y={415} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        α-anomer: C-1 -OH on Right · β-anomer: C-1 -OH on Left
      </text>
    </g>
  )
}

function Step3HaworthPyranose() {
  return (
    <g>
      <BioHeader title="Haworth Glucopyranose Rings (Pyran Analogy)" badge="5 C + 1 O" width={W} />

      {/* Left inset: Parent Pyran + Mapping rule */}
      <rect x={18} y={64} width={132} height={142} rx={12} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} />
      <PyranParentRing cx={84} cy={126} r={32} label="Pyran (5C+1O)" />

      <rect x={18} y={216} width={132} height={138} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} />
      <text x={84} y={244} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Fischer Rule
      </text>
      <text x={84} y={274} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        Right → Down
      </text>
      <text x={84} y={302} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        Left → Up
      </text>
      <text x={84} y={330} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        C-6 always Up
      </text>

      {/* Center: alpha-D-(+)-Glucopyranose */}
      <rect x={164} y={64} width={202} height={290} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.accent} strokeWidth={1.6} />
      <HaworthGlucopyranose cx={265} cy={208} anomer="alpha" rx={66} ry={46} showNumbers highlightAnomer />
      <text x={265} y={334} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        α-D-(+)-Glucopyranose
      </text>

      {/* Right: beta-D-(+)-Glucopyranose */}
      <rect x={380} y={64} width={202} height={290} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.success} strokeWidth={1.6} />
      <HaworthGlucopyranose cx={481} cy={208} anomer="beta" rx={66} ry={46} showNumbers highlightAnomer />
      <text x={481} y={334} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        β-D-(+)-Glucopyranose
      </text>

      {/* Bottom strip */}
      <BioPill
        x={18}
        y={374}
        w={274}
        h={50}
        text="α: C-1 -OH DOWN (m.p. 419 K)"
        fill={BIO_COLORS.accentSoft}
        stroke={BIO_COLORS.accent}
        color={BIO_COLORS.accent}
        fontSize={15}
      />
      <BioPill
        x={308}
        y={374}
        w={274}
        h={50}
        text="β: C-1 -OH UP (m.p. 423 K)"
        fill={BIO_COLORS.successSoft}
        stroke={BIO_COLORS.success}
        color={BIO_COLORS.success}
        fontSize={15}
      />
    </g>
  )
}

function Step4FructoseFuranose() {
  return (
    <g>
      <BioHeader title="Fructose Folds Into 5-Membered Furanose Rings" badge="4 C + 1 O" width={W} />

      {/* Left inset: Parent Furan + Ketohexose note */}
      <rect x={18} y={64} width={122} height={142} rx={12} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} />
      <FuranParentRing cx={79} cy={126} r={32} label="Furan (4C+1O)" />

      <rect x={18} y={216} width={122} height={138} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} />
      <text x={79} y={244} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Ketohexose
      </text>
      <text x={79} y={274} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        C-5 → C-2
      </text>
      <text x={79} y={302} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        Hemiketal ring
      </text>
      <text x={79} y={330} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Anomer = C-2
      </text>

      {/* Center: alpha-D-(-)-Fructofuranose */}
      <rect x={150} y={64} width={211} height={290} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.accent} strokeWidth={1.6} />
      <HaworthFructofuranose cx={253} cy={208} anomer="alpha" rx={52} ry={44} showNumbers highlightAnomer />
      <text x={255.5} y={334} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        α-D-(−)-Fructofuranose
      </text>

      {/* Right: beta-D-(-)-Fructofuranose */}
      <rect x={371} y={64} width={211} height={290} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.success} strokeWidth={1.6} />
      <HaworthFructofuranose cx={474} cy={208} anomer="beta" rx={52} ry={44} showNumbers highlightAnomer />
      <text x={476.5} y={334} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        β-D-(−)-Fructofuranose
      </text>

      {/* Bottom strip */}
      <BioPill
        x={18}
        y={374}
        w={274}
        h={50}
        text="α-C-2: -OH DOWN · CH₂OH UP"
        fill={BIO_COLORS.accentSoft}
        stroke={BIO_COLORS.accent}
        color={BIO_COLORS.accent}
        fontSize={15}
      />
      <BioPill
        x={308}
        y={374}
        w={274}
        h={50}
        text="β-C-2: -OH UP · CH₂OH DOWN"
        fill={BIO_COLORS.successSoft}
        stroke={BIO_COLORS.success}
        color={BIO_COLORS.success}
        fontSize={15}
      />
    </g>
  )
}

const VIEWS = [
  Step0Anomalies,
  Step1RingClosure,
  Step2CyclicFischerAnomers,
  Step3HaworthPyranose,
  Step4FructoseFuranose,
] as const

export function CyclicPyranoseAndFuranose({
  step,
}: {
  step: number
  reducedMotion?: boolean
}) {
  const index = clampCyclicRingsStep(step)
  const View = VIEWS[index]
  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${CYCLIC_RINGS_STEP_ALTS[index]}, Step ${index + 1} of ${CYCLIC_RINGS_STEP_COUNT}`}
      data-step={index}
      style={{ fontFamily: BIO_FONT }}
    >
      <rect x={0} y={0} width={W} height={H} rx={14} fill={BIO_COLORS.surface} />
      <View />
    </svg>
  )
}
