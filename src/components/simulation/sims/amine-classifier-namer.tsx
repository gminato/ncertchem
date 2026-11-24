'use client'

import { useState } from 'react'
import { Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import { stereoPath } from '@/components/organic'
import {
  AMINE_PRESETS,
  SUBSTITUENT_META,
  SUBSTITUENT_ORDER,
  analyzePreset,
  analyzeSlots,
  type AmineAnalysis,
  type NameToken,
  type PresetId,
  type SubstituentId,
} from '@/lib/chem/c12-u9-s1-amines'
import styles from './amine-classifier-namer.module.css'

const W = 600
const H = 390

const FG = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const SURFACE = 'var(--surface)'
const SURFACE_RAISED = 'var(--surface-raised)'
const BORDER = 'var(--border)'
const ACCENT = 'var(--accent)'
const ACCENT_SOFT = 'var(--accent-soft)'
const ATOM_N = 'var(--atom-n)'
const LONE_PAIR = 'var(--lone-pair)'
const LONE_PAIR_EDGE = 'var(--lone-pair-edge)'
const OX = 'var(--ox)'
const SUCCESS = 'var(--success)'
const FONT = 'var(--font-sans)'

function tokenClass(tok: NameToken): string {
  switch (tok.kind) {
    case 'locant':
      // Per IUPAC convention, only letter locants (N, N,N) are italicised; numeric locants stay upright.
      return /[A-Za-z]/.test(tok.text) ? styles.tokLocant : styles.tokNumericLocant
    case 'substituent':
      return styles.tokSubstituent
    case 'parent':
      return styles.tokParent
    case 'suffix':
      return styles.tokSuffix
    case 'retained-e':
      return styles.tokRetainedE
    default:
      return styles.tokPunct
  }
}

/** Smooth teardrop sp3 lone-pair orbital lobe pointing upward from (cx, cy). */
function LonePairOrbital({ cx, cy, height = 68, width = 34 }: { cx: number; cy: number; height?: number; width?: number }) {
  const topY = cy - height
  const ctrlY = cy - height * 0.78
  const d = [
    `M ${cx} ${cy - 14}`,
    `C ${cx - width} ${ctrlY}, ${cx - width * 0.76} ${topY}, ${cx} ${topY}`,
    `C ${cx + width * 0.76} ${topY}, ${cx + width} ${ctrlY}, ${cx} ${cy - 14}`,
    'Z',
  ].join(' ')
  return (
    <g>
      <path d={d} fill={LONE_PAIR} fillOpacity={0.25} stroke={LONE_PAIR_EDGE} strokeWidth={1.8} />
      <circle cx={cx - 6} cy={topY + height * 0.34} r={3.2} fill={LONE_PAIR_EDGE} />
      <circle cx={cx + 6} cy={topY + height * 0.34} r={3.2} fill={LONE_PAIR_EDGE} />
    </g>
  )
}

/** Small circular locant badge inside SVG. */
function LocantDot({
  cx,
  cy,
  label,
  color = ACCENT,
  italic = false,
}: {
  cx: number
  cy: number
  label: string
  color?: string
  italic?: boolean
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={12} fill={SURFACE} stroke={color} strokeWidth={1.6} />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontStyle={italic ? 'italic' : 'normal'}
        fontFamily={FONT}
        fill={color}
      >
        {label}
      </text>
    </g>
  )
}

/** Draws a substituent label or benzene ring cleanly at the end of a bond arm. */
function ArmGroup({
  sub,
  x,
  y,
  align,
  color,
  isParent,
  showIupac,
}: {
  sub: SubstituentId
  x: number
  y: number
  align: 'left' | 'bottom' | 'right'
  color: string
  isParent: boolean
  showIupac: boolean
}) {
  if (sub === 'phenyl') {
    const r = 26
    const cx = align === 'left' ? x - r - 5 : align === 'right' ? x + r + 5 : x
    const cy = align === 'bottom' ? y + r + 8 : y
    const angleOffset = align === 'bottom' ? -Math.PI / 2 : 0
    const verts = Array.from({ length: 6 }, (_, i) => {
      const a = angleOffset + (Math.PI / 3) * i
      return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
    })
    return (
      <g>
        <polygon
          points={verts.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ')}
          fill={isParent && showIupac ? ACCENT_SOFT : 'none'}
          stroke={color}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <circle cx={cx} cy={cy} r={r * 0.56} fill="none" stroke={color} strokeWidth={1.7} />
        {showIupac && isParent && (
          <LocantDot cx={cx} cy={cy} label="1" color={ACCENT} />
        )}
      </g>
    )
  }

  const text =
    sub === 'H'
      ? 'H'
      : sub === 'methyl'
        ? 'CH₃'
        : sub === 'ethyl'
          ? 'CH₂-CH₃'
          : sub === 'propyl'
            ? 'CH₂-CH₂-CH₃'
            : sub === 'isopropyl'
              ? 'CH(CH₃)₂'
              : sub === 'butyl'
                ? 'CH₂-(CH₂)₂-CH₃'
                : 'CH₂-CH=CH₂'

  const anchor = align === 'left' ? 'end' : align === 'right' ? 'start' : 'middle'
  const tx = align === 'left' ? x - 8 : align === 'right' ? x + 8 : x
  const ty = align === 'bottom' ? y + 18 : y

  return (
    <g>
      <text
        x={tx}
        y={ty}
        textAnchor={anchor}
        dominantBaseline="central"
        fontSize={17}
        fontWeight={sub === 'H' ? 600 : 700}
        fontFamily={FONT}
        fill={color}
      >
        {text}
      </text>
      {showIupac && isParent && sub !== 'H' && (
        <text
          x={tx}
          y={ty + 22}
          textAnchor={anchor}
          dominantBaseline="central"
          fontSize={16}
          fontWeight={600}
          fontFamily={FONT}
          fill={ACCENT}
        >
          Parent ({SUBSTITUENT_META[sub].chainLength}C)
        </text>
      )}
    </g>
  )
}

/** 3-slot pyramidal nitrogen SVG view. */
function PyramidalSlotsStage({
  analysis,
  showGeometry,
  showIupac,
}: {
  analysis: AmineAnalysis
  showGeometry: boolean
  showIupac: boolean
}) {
  const slots = analysis.slots ?? ['H', 'H', 'H']
  const nx = 300
  const ny = 170

  const leftStart = { x: nx - 16, y: ny + 6 }
  const leftEnd = { x: nx - 104, y: ny + 34 }

  const frontStart = { x: nx - 4, y: ny + 18 }
  const frontEnd = { x: nx - 16, y: ny + 92 }

  const rightStart = { x: nx + 16, y: ny + 6 }
  const rightEnd = { x: nx + 104, y: ny + 34 }

  const colorForSlot = (idx: 0 | 1 | 2): string => {
    const sub = slots[idx]
    if (sub === 'H') return MUTED
    if (!showIupac) return FG
    if (analysis.parentSlotIndex === idx) return ACCENT
    return OX
  }

  const c0 = colorForSlot(0)
  const c1 = colorForSlot(1)
  const c2 = colorForSlot(2)

  return (
    <g>
      {/* Subtle pyramidal base triangle */}
      {showGeometry && (
        <polygon
          points={`${leftEnd.x},${leftEnd.y} ${frontEnd.x},${frontEnd.y} ${rightEnd.x},${rightEnd.y}`}
          fill={ACCENT_SOFT}
          stroke={BORDER}
          strokeWidth={1.3}
          strokeDasharray="4 4"
        />
      )}

      {/* Apex sp3 lone pair */}
      {showGeometry && (
        <g>
          <LonePairOrbital cx={nx} cy={ny} height={74} width={36} />
          <text x={nx + 52} y={ny - 48} textAnchor="start" fontSize={16} fontWeight={600} fontFamily={FONT} fill={LONE_PAIR_EDGE}>
            sp³ lone pair
          </text>
        </g>
      )}

      {/* Bond 1: left in-plane */}
      <line x1={leftStart.x} y1={leftStart.y} x2={leftEnd.x} y2={leftEnd.y} stroke={c0} strokeWidth={3} strokeLinecap="round" />

      {/* Bond 2: front solid wedge */}
      <path d={stereoPath(frontStart, frontEnd, 'wedge', 8)} fill={c1} stroke={c1} strokeWidth={0.8} strokeLinejoin="round" />

      {/* Bond 3: right-back hashed wedge */}
      <path d={stereoPath(rightStart, rightEnd, 'dash', 7.5)} fill="none" stroke={c2} strokeWidth={2.2} strokeLinecap="round" />

      {/* Angle comparison arcs */}
      {showGeometry && (
        <g>
          {/* Dashed 109.5° reference arc */}
          <path d="M 308 234 A 88 88 0 0 0 392 199" fill="none" stroke={MUTED} strokeWidth={1.7} strokeDasharray="4 4" />
          {/* Inner compressed angle arc */}
          <path d="M 304 222 A 64 64 0 0 0 368 194" fill="none" stroke={ACCENT} strokeWidth={2.4} />
          <rect x={304} y={236} width={96} height={28} rx={14} fill={SURFACE} stroke={ACCENT} strokeWidth={1.5} />
          <text x={352} y={250} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
            {analysis.isTrimethylamine ? '108°' : '< 109.5°'}
          </text>
        </g>
      )}

      {/* N-locant tags on N-substituent arms */}
      {showIupac && analysis.nSubSlotIndices.includes(0) && <LocantDot cx={nx - 58} cy={ny - 2} label="N" color={OX} italic />}
      {showIupac && analysis.nSubSlotIndices.includes(1) && <LocantDot cx={nx - 38} cy={ny + 60} label="N" color={OX} italic />}
      {showIupac && analysis.nSubSlotIndices.includes(2) && <LocantDot cx={nx + 58} cy={ny - 2} label="N" color={OX} italic />}

      {/* Central N atom */}
      <circle cx={nx} cy={ny} r={17} fill={SURFACE} stroke={ATOM_N} strokeWidth={2.4} />
      <text x={nx} y={ny} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        N
      </text>

      {/* Three substituent groups */}
      <ArmGroup
        sub={slots[0]}
        x={leftEnd.x}
        y={leftEnd.y}
        align="left"
        color={c0}
        isParent={analysis.parentSlotIndex === 0}
        showIupac={showIupac}
      />
      <ArmGroup
        sub={slots[1]}
        x={frontEnd.x}
        y={frontEnd.y}
        align="bottom"
        color={c1}
        isParent={analysis.parentSlotIndex === 1}
        showIupac={showIupac}
      />
      <ArmGroup
        sub={slots[2]}
        x={rightEnd.x}
        y={rightEnd.y}
        align="right"
        color={c2}
        isParent={analysis.parentSlotIndex === 2}
        showIupac={showIupac}
      />
    </g>
  )
}

/** Special presets stage: diamines and ring-substituted arylamines. */
function SpecialPresetStage({
  analysis,
  showGeometry,
  showIupac,
}: {
  analysis: AmineAnalysis
  showGeometry: boolean
  showIupac: boolean
}) {
  if (analysis.specialId === 'ethane-1,2-diamine') {
    return (
      <g>
        {showGeometry && (
          <>
            <LonePairOrbital cx={142} cy={196} height={54} width={26} />
            <LonePairOrbital cx={458} cy={196} height={54} width={26} />
          </>
        )}
        <text x={142} y={196} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
          H₂N
        </text>
        <line x1={168} y1={196} x2={224} y2={196} stroke={ATOM_N} strokeWidth={2.8} />
        <text x={256} y={196} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill={showIupac ? ACCENT : FG}>
          CH₂
        </text>
        <line x1={288} y1={196} x2={312} y2={196} stroke={showIupac ? ACCENT : FG} strokeWidth={2.8} />
        <text x={344} y={196} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill={showIupac ? ACCENT : FG}>
          CH₂
        </text>
        <line x1={376} y1={196} x2={432} y2={196} stroke={ATOM_N} strokeWidth={2.8} />
        <text x={458} y={196} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
          NH₂
        </text>
        {showIupac && (
          <>
            <LocantDot cx={256} cy={156} label="1" />
            <LocantDot cx={344} cy={156} label="2" />
            <text x={300} y={266} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill={ACCENT}>
              Retains final &quot;-e&quot; before consonant &quot;d&quot; in -diamine
            </text>
          </>
        )}
      </g>
    )
  }

  if (analysis.specialId === 'hexane-1,6-diamine') {
    const pts = [
      [136, 206],
      [200, 174],
      [264, 206],
      [328, 174],
      [392, 206],
      [456, 174],
    ]
    return (
      <g>
        {showGeometry && (
          <>
            <LonePairOrbital cx={74} cy={206} height={52} width={24} />
            <LonePairOrbital cx={526} cy={174} height={52} width={24} />
          </>
        )}
        <text x={74} y={206} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
          H₂N
        </text>
        <line x1={98} y1={206} x2={pts[0][0]} y2={pts[0][1]} stroke={ATOM_N} strokeWidth={2.8} />
        <polyline
          points={pts.map((p) => p.join(',')).join(' ')}
          fill="none"
          stroke={showIupac ? ACCENT : FG}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <line x1={pts[5][0]} y1={pts[5][1]} x2={502} y2={174} stroke={ATOM_N} strokeWidth={2.8} />
        <text x={526} y={174} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
          NH₂
        </text>
        {showIupac &&
          pts.map((p, idx) => (
            <LocantDot
              key={idx}
              cx={p[0]}
              cy={idx % 2 === 0 ? p[1] + 28 : p[1] - 28}
              label={String(idx + 1)}
            />
          ))}
        {showIupac && (
          <text x={300} y={292} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill={ACCENT}>
            6-carbon parent chain + retained &quot;-e&quot; → Hexane-1,6-diamine
          </text>
        )}
      </g>
    )
  }

  // Ring-substituted arylamines: 2-methylaniline or 4-bromobenzenamine
  const isOrthoMethyl = analysis.specialId === '2-methylaniline'
  const cx = 300
  const cy = 204
  const r = 64
  const verts = Array.from({ length: 6 }, (_, i) => {
    const a = -Math.PI / 2 + (Math.PI / 3) * i
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
  })
  const v1 = verts[0]
  const v2 = verts[1]
  const v4 = verts[3]

  return (
    <g>
      <polygon
        points={verts.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ')}
        fill={showIupac ? ACCENT_SOFT : 'none'}
        stroke={showIupac ? ACCENT : FG}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      <circle cx={cx} cy={cy} r={r * 0.56} fill="none" stroke={showIupac ? ACCENT : FG} strokeWidth={2} />

      {/* C-1 bond to NH2 */}
      <line x1={v1.x} y1={v1.y} x2={v1.x} y2={v1.y - 34} stroke={ATOM_N} strokeWidth={3} />
      {showGeometry && <LonePairOrbital cx={v1.x} cy={v1.y - 46} height={46} width={22} />}
      <text x={v1.x} y={v1.y - 48} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        NH₂
      </text>
      {showIupac && <LocantDot cx={v1.x - 30} cy={v1.y - 6} label="1" />}

      {isOrthoMethyl ? (
        <g>
          <line x1={v2.x} y1={v2.y} x2={v2.x + 36} y2={v2.y - 20} stroke={OX} strokeWidth={2.8} />
          <text x={v2.x + 42} y={v2.y - 22} textAnchor="start" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={OX}>
            CH₃
          </text>
          {showIupac && <LocantDot cx={v2.x + 24} cy={v2.y + 18} label="2" color={OX} />}
        </g>
      ) : (
        <g>
          <line x1={v4.x} y1={v4.y} x2={v4.x} y2={v4.y + 34} stroke={SUCCESS} strokeWidth={2.8} />
          <text x={v4.x} y={v4.y + 50} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill={SUCCESS}>
            Br
          </text>
          {showIupac && <LocantDot cx={v4.x - 30} cy={v4.y + 6} label="4" color={SUCCESS} />}
        </g>
      )}
    </g>
  )
}

export function AmineClassifierNamer() {
  const [selectedPreset, setSelectedPreset] = useState<PresetId | null>('trimethylamine')
  const [slots, setSlots] = useState<readonly [SubstituentId, SubstituentId, SubstituentId]>([
    'methyl',
    'methyl',
    'methyl',
  ])
  const [showGeometry, setShowGeometry] = useState(true)
  const [showIupac, setShowIupac] = useState(true)

  const analysis = selectedPreset ? analyzePreset(selectedPreset) : analyzeSlots(slots)
  const activeSlots = analysis.slots ?? slots

  const handleSelectPreset = (id: PresetId) => {
    setSelectedPreset(id)
    const found = AMINE_PRESETS.find((p) => p.id === id)
    if (found?.slots) {
      setSlots(found.slots)
    }
  }

  const handleSlotChange = (index: 0 | 1 | 2, value: SubstituentId) => {
    const next: [SubstituentId, SubstituentId, SubstituentId] = [...activeSlots]
    next[index] = value
    setSlots(next)
    setSelectedPreset(null)
  }

  const summary = `${analysis.iupacName}. ${analysis.amineClassLabel}, ${analysis.categoryLabel}. Common name: ${analysis.commonName}. Formula: ${analysis.molecularFormula}. ${analysis.angleReadout}.`

  return (
    <div className={styles.root} data-testid="amine-classifier-namer">
      <div className={styles.layout}>
        <figure className={styles.stage}>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} className={styles.drawing}>
            {/* Top header bar inside SVG */}
            <text x={24} y={30} textAnchor="start" fontSize={18} fontWeight={700} fontFamily={FONT} fill={FG}>
              {analysis.condensedFormula}
            </text>
            <text x={W - 24} y={30} textAnchor="end" fontSize={16} fontWeight={600} fontFamily={FONT} fill={MUTED}>
              {analysis.molecularFormula}
            </text>

            {/* Main molecular stage */}
            {analysis.specialId ? (
              <SpecialPresetStage analysis={analysis} showGeometry={showGeometry} showIupac={showIupac} />
            ) : (
              <PyramidalSlotsStage analysis={analysis} showGeometry={showGeometry} showIupac={showIupac} />
            )}

            {/* Bottom status strip inside SVG */}
            <rect x={20} y={340} width={560} height={34} rx={17} fill={SURFACE_RAISED} stroke={BORDER} strokeWidth={1.3} />
            <text x={300} y={357} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily={FONT} fill={FG}>
              {analysis.amineClassLabel} · {analysis.cNBonds} C-N, {analysis.nHBonds} N-H · {analysis.isTrimethylamine ? '108° C-N-C' : '< 109.5° C-N-E'}
            </text>
          </svg>
        </figure>

        <div className={styles.readoutPanel}>
          <div className={styles.badgeRow}>
            <span className={`${styles.badge} ${styles.badgePrimary}`}>{analysis.amineClassShort}</span>
            <span className={`${styles.badge} ${styles.badgeSuccess}`}>{analysis.categoryLabel}</span>
            <span className={styles.badge}>Type: {analysis.simpleOrMixed}</span>
            <span className={styles.badge}>{analysis.molecularFormula}</span>
          </div>

          <div className={styles.nameBlock}>
            <span className={styles.fieldLabel}>IUPAC Name</span>
            <div className={styles.iupacName}>
              {analysis.iupacTokens.map((tok, idx) => (
                <span key={idx} className={tokenClass(tok)}>
                  {tok.text}
                </span>
              ))}
            </div>
            {analysis.iupacAlt && (
              <div className={styles.metaRow}>Accepted IUPAC alternative: {analysis.iupacAlt}</div>
            )}
            <div className={styles.commonRow}>
              <strong>Common name:</strong> {analysis.commonName}
            </div>
            <div className={styles.metaRow}>
              <strong>Geometry:</strong> {analysis.hybridisationLabel} · {analysis.angleReadout}
            </div>
          </div>

          <ol className={styles.stepsList}>
            {analysis.derivationSteps.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ol>
        </div>
      </div>

      <SimulationControls>
        <div className={styles.controlsWrap}>
          <div className={styles.presetSection}>
            <p className={styles.sectionHeading}>NCERT Table 9.1 and Section 9.3 Presets</p>
            <div className={styles.presetGrid} role="group" aria-label="NCERT amine presets">
              {AMINE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={styles.presetBtn}
                  aria-pressed={analysis.presetId === preset.id}
                  onClick={() => handleSelectPreset(preset.id)}
                >
                  {preset.buttonLabel}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.presetSection}>
            <p className={styles.sectionHeading}>Custom Nitrogen Substituents (3-Bond Builder)</p>
            <div className={styles.slotGrid}>
              {([0, 1, 2] as const).map((idx) => (
                <div key={idx} className={styles.slotField}>
                  <label className={styles.slotLabel} htmlFor={`amine-bond-${idx + 1}`}>
                    Bond {idx + 1} on N
                  </label>
                  <select
                    id={`amine-bond-${idx + 1}`}
                    className={styles.slotSelect}
                    value={activeSlots[idx]}
                    onChange={(e) => handleSlotChange(idx, e.target.value as SubstituentId)}
                  >
                    {SUBSTITUENT_ORDER.map((subId) => (
                      <option key={subId} value={subId}>
                        {SUBSTITUENT_META[subId].label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.toggleRow}>
            <Toggle
              label="Show sp³ lone pair & 108°/109.5° geometry"
              checked={showGeometry}
              onChange={setShowGeometry}
            />
            <Toggle
              label="Show IUPAC parent & N-locants"
              checked={showIupac}
              onChange={setShowIupac}
            />
          </div>
        </div>
      </SimulationControls>

      <p className={styles.srSummary} aria-live="polite">
        {summary}
      </p>
    </div>
  )
}
