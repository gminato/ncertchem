'use client'

import { useRef, useState, type ReactNode } from 'react'
import { PlotFrame } from '@/components/vocab'
import { SkeletalFormula } from '@/components/organic'
import { HALOGEN_TONE, type Halogen } from '@/components/vocab/organic6'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { useIsActive } from '@/components/simulation/useIsActive'
import { SMath } from '@/lib/stable-math'
import type { AlkylGroup } from '@/lib/chem/ncert-c12-unit6-data'
import {
  ALKYL_ORDER,
  BROMOBUTANES,
  DICHLOROBENZENES,
  FAMILY_LABEL,
  HALIDE_STEP_COUNT,
  LAYERING_LIQUIDS,
  SOLVENT_HALOALKANE,
  alkylBpGroups,
  isGasAtRoomTemperature,
} from './halide-physical-steps'

export interface HalidePhysicalProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 580
const H = 486

/** A plot window in SVG units. Data values map onto it linearly, y up. */
interface Frame {
  x: number
  y: number
  width: number
  height: number
  xMax: number
  yMax: number
}

interface Bar {
  /** Centre of the bar in data x (same units as frame.xMax). */
  cx: number
  bpK: number
  fill: string
  gas: boolean
  dimmed?: boolean
}

const BP_FRAME: Frame = { x: 72, y: 36, width: 480, height: 300, xMax: 480, yMax: 400 }
const BP_STRIP: Frame = { x: 72, y: 236, width: 480, height: 150, xMax: 480, yMax: 440 }
const DCB_FRAME: Frame = { x: 72, y: 236, width: 480, height: 150, xMax: 480, yMax: 540 }
const BAR_WIDTH = 20
const GROUP_WIDTH = 160
const SLOT_WIDTH = 30
const ROOM_TEMP_K = 298

/** Map data x to SVG x inside a frame. */
function sx(f: Frame, v: number): number {
  return f.x + (v / f.xMax) * f.width
}

/** Map data y (K or other units) to SVG y inside a frame. */
function sy(f: Frame, v: number): number {
  return f.y + f.height - (v / f.yMax) * f.height
}

function Text({
  x,
  y,
  anchor = 'middle',
  muted = false,
  opacity,
  children,
}: {
  x: number
  y: number
  anchor?: 'start' | 'middle' | 'end'
  muted?: boolean
  opacity?: number
  children: ReactNode
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={14} fill={muted ? 'var(--fg-muted)' : 'var(--fg)'} opacity={opacity}>
      {children}
    </text>
  )
}

/** Bars inside a PlotFrame. Gas bars are outlined with rising fizz bubbles; liquid and solid bars are filled. */
function Bars({
  frame,
  bars,
  width,
  progress = 1,
  cycle = 0.35,
}: {
  frame: Frame
  bars: readonly Bar[]
  width: number
  progress?: number
  cycle?: number
}) {
  const base = sy(frame, 0)
  const stepSpan = bars.length > 1 ? 0.32 / (bars.length - 1) : 0
  return (
    <g>
      {bars.map((b, i) => {
        const barP = smooth01(segmentProgress(progress, i * stepSpan, 0.62 + i * stepSpan))
        const currentVal = lerp(0, b.bpK, barP)
        const left = sx(frame, b.cx - width / 2)
        const barWidth = (width / frame.xMax) * frame.width
        const top = sy(frame, currentVal)
        const height = Math.max(0, base - top)
        const label = String(b.bpK)
        const labelWidth = label.length * 9 + 6
        const labelX = left + barWidth / 2
        const labelOpacity = segmentProgress(barP, 0.55, 1)
        const groupOpacity = b.dimmed ? 0.3 : 1
        const bubbleOffsets = [
          { off: 0, dx: -0.22 },
          { off: 0.34, dx: 0.04 },
          { off: 0.68, dx: 0.22 },
        ]
        return (
          <g key={i} opacity={groupOpacity}>
            <rect
              x={left}
              y={top}
              width={barWidth}
              height={height}
              fill={b.gas ? 'var(--surface)' : b.fill}
              stroke={b.gas ? b.fill : 'none'}
              strokeWidth={2.4}
            />
            {b.gas && height > 22
              ? bubbleOffsets.map((bo, k) => {
                  const t = (cycle + bo.off + i * 0.13) % 1
                  const cy = lerp(base - 5, top + 6, t)
                  const cx = left + barWidth * (0.5 + bo.dx)
                  const alpha = SMath.sin(t * Math.PI) * 0.78 * barP
                  return (
                    <circle
                      key={k}
                      cx={cx}
                      cy={cy}
                      r={2.4}
                      fill="none"
                      stroke={b.fill}
                      strokeWidth={1.3}
                      opacity={alpha}
                    />
                  )
                })
              : null}
            {/* A background behind the value breaks any guide line that runs through it. */}
            <rect
              x={labelX - labelWidth / 2}
              y={top - 19}
              width={labelWidth}
              height={16}
              rx={3}
              fill="var(--surface)"
              opacity={labelOpacity}
            />
            <text
              x={left + barWidth / 2}
              y={top - 6}
              textAnchor="middle"
              fontSize={14}
              fill="var(--fg)"
              stroke="var(--surface)"
              strokeWidth={4}
              paintOrder="stroke"
              opacity={labelOpacity}
            >
              {b.bpK}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function Chart({
  frame,
  yTicks,
  yTitle,
  children,
}: {
  frame: Frame
  yTicks: number[]
  yTitle: ReactNode
  children: ReactNode
}) {
  return (
    <PlotFrame
      x={frame.x}
      y={frame.y}
      width={frame.width}
      height={frame.height}
      domain={{ xMin: 0, xMax: frame.xMax, yMin: 0, yMax: frame.yMax }}
      xTicks={[]}
      yTicks={yTicks}
      yTitle={yTitle}
      grid={false}
    >
      {children}
    </PlotFrame>
  )
}

/** Step 1: boiling points of the methyl, ethyl and n-propyl halides, with the parent alkanes. */
function ClimbingBars({
  progress,
  cycle,
  selectedFamily,
  onSelectFamily,
  reducedMotion,
}: {
  progress: number
  cycle: number
  selectedFamily: AlkylGroup | null
  onSelectFamily: (g: AlkylGroup | null) => void
  reducedMotion: boolean
}) {
  const groups = alkylBpGroups()
  const bars: Bar[] = []
  const labels: ReactNode[] = []
  const base = sy(BP_FRAME, 0)
  const selectedIdx = selectedFamily ? ALKYL_ORDER.indexOf(selectedFamily) : -1
  const highlightTween = useTween(
    {
      x: BP_FRAME.x + (selectedIdx >= 0 ? selectedIdx : 0) * GROUP_WIDTH + 6,
      alpha: selectedIdx >= 0 ? 1 : 0,
    },
    reducedMotion,
    0.35,
    'power2.out',
  )

  groups.forEach((group, g) => {
    const dimmed = selectedFamily !== null && selectedFamily !== group.alkyl
    const slots = [
      { bpK: group.parent.bpK, fill: 'var(--fg-muted)', gas: true, halogen: null as Halogen | null },
      ...group.halides.map((h) => ({
        bpK: h.bpK,
        fill: HALOGEN_TONE[h.halogen],
        gas: isGasAtRoomTemperature(h.bpK),
        halogen: h.halogen,
      })),
    ]
    slots.forEach((slot, i) => {
      const cx = g * GROUP_WIDTH + 20 + SLOT_WIDTH * i
      bars.push({ cx, bpK: slot.bpK, fill: slot.fill, gas: slot.gas, dimmed })
      if (slot.halogen) {
        labels.push(
          <Text key={`h-${g}-${i}`} x={sx(BP_FRAME, cx)} y={base + 18} opacity={dimmed ? 0.35 : 1}>
            {slot.halogen}
          </Text>,
        )
      }
    })
    const left = BP_FRAME.x + g * GROUP_WIDTH
    labels.push(
      <g
        key={`fam-${g}`}
        className={motionStyles.clickable}
        opacity={dimmed ? 0.4 : 1}
        onClick={() => onSelectFamily(selectedFamily === group.alkyl ? null : group.alkyl)}
      >
        <Text x={left + GROUP_WIDTH / 2} y={base + 44} muted>
          {group.parent.unicode} (parent)
        </Text>
        <Text x={left + GROUP_WIDTH / 2} y={base + 64}>
          {FAMILY_LABEL[group.alkyl]}
        </Text>
      </g>,
    )
  })
  return (
    <g>
      <Text x={W / 2} y={24}>Boiling point / K for each halide and its parent</Text>
      {highlightTween.alpha > 0.02 ? (
        <rect
          x={highlightTween.x}
          y={BP_FRAME.y + 4}
          width={GROUP_WIDTH - 12}
          height={BP_FRAME.height + 68}
          rx={10}
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          strokeWidth={1.5}
          opacity={highlightTween.alpha * 0.45}
        />
      ) : null}
      <Chart frame={BP_FRAME} yTicks={[0, 100, 200, 300, 400]} yTitle="b.p. / K">
        <line
          x1={BP_FRAME.x}
          x2={BP_FRAME.x + BP_FRAME.width}
          y1={sy(BP_FRAME, ROOM_TEMP_K)}
          y2={sy(BP_FRAME, ROOM_TEMP_K)}
          stroke="var(--accent)"
          strokeWidth={2}
          strokeDasharray="6 5"
        />
        <Bars frame={BP_FRAME} bars={bars} width={BAR_WIDTH} progress={progress} cycle={cycle} />
        <text x={BP_FRAME.x + 6} y={sy(BP_FRAME, ROOM_TEMP_K) - 6} fontSize={14} fill="var(--accent)">
          298 K
        </text>
      </Chart>
      {labels}
      <Text x={W / 2} y={428} muted>Outlined bar: gas at 298 K. Filled bar: liquid or solid.</Text>
      <Text x={W / 2} y={450} muted>Grey: parent alkane. Standard data, not NCERT printed values.</Text>
    </g>
  )
}

/** A skeletal formula with its name under it, centred on x. */
function MoleculeCard({
  x,
  graph,
  names,
}: {
  x: number
  graph: Parameters<typeof SkeletalFormula>[0]['graph']
  names: readonly string[]
}) {
  return (
    <g>
      <SkeletalFormula graph={graph} scale={40} x={x} y={110} />
      {names.map((line, i) => (
        <Text key={line} x={x} y={180 + i * 20}>
          {line}
        </Text>
      ))}
    </g>
  )
}

const BROMOBUTANE_NAMES: readonly (readonly string[])[] = [
  ['1-bromobutane'],
  ['2-bromobutane'],
  ['2-bromo-2-methyl', 'propane'],
]
const CARD_X = [98, 290, 482] as const
/** Step 3 cards sit further from the y-axis so the leftmost bar label clears it. */
const DCB_CARD_X = [140, 312, 484] as const

/** Step 2: three C₄H₉Br isomers, the bars falling as the shape gets more compact. */
function ShapeBars({ progress, cycle }: { progress: number; cycle: number }) {
  const compactX = CARD_X[2]
  const pulse = 0.65 + 0.35 * SMath.sin(cycle * Math.PI * 2)
  return (
    <g>
      <Text x={W / 2} y={28}>Three isomers, all C₄H₉Br</Text>
      {BROMOBUTANES.map((b, i) => (
        <MoleculeCard key={b.smiles} x={CARD_X[i]} graph={b.graph} names={BROMOBUTANE_NAMES[i]} />
      ))}
      <ellipse
        cx={compactX}
        cy={110}
        rx={94}
        ry={56}
        fill="none"
        stroke="var(--fg-muted)"
        strokeWidth={1.5}
        strokeDasharray="4 4"
        opacity={pulse}
      />
      <Chart frame={BP_STRIP} yTicks={[0, 200, 400]} yTitle="b.p. / K">
        <Bars
          frame={BP_STRIP}
          width={44}
          progress={progress}
          cycle={cycle}
          bars={BROMOBUTANES.map((b, i) => ({
            cx: CARD_X[i] - BP_STRIP.x,
            bpK: b.bpK,
            fill: HALOGEN_TONE.Br,
            gas: false,
          }))}
        />
      </Chart>
      <Text x={W / 2} y={428} muted>Branching lowers the boiling point: the compact isomer boils lowest.</Text>
      <Text x={W / 2} y={450} muted>NCERT printed boiling points.</Text>
    </g>
  )
}

/** Step 3: the dichlorobenzene isomers, boiling points close, melting point highest for para. */
function PackingBars({ progress, cycle }: { progress: number; cycle: number }) {
  return (
    <g>
      <Text x={W / 2} y={22}>Dichlorobenzenes: b.p. and m.p. / K</Text>
      {DICHLOROBENZENES.map((d, i) => (
        <g key={d.smiles}>
          <Text x={DCB_CARD_X[i]} y={48} muted>{d.isomer}</Text>
          <SkeletalFormula graph={d.graph} scale={40} x={DCB_CARD_X[i]} y={118} />
          <Text x={DCB_CARD_X[i]} y={198}>{d.name.toLowerCase()}</Text>
        </g>
      ))}
      <Chart frame={DCB_FRAME} yTicks={[0, 250, 500]} yTitle="temperature / K">
        <Bars
          frame={DCB_FRAME}
          width={22}
          progress={progress}
          cycle={cycle}
          bars={DICHLOROBENZENES.flatMap((d, i) => [
            { cx: DCB_CARD_X[i] - DCB_FRAME.x - 12, bpK: d.bpK, fill: 'var(--fg-muted)', gas: false },
            { cx: DCB_CARD_X[i] - DCB_FRAME.x + 12, bpK: d.mpK, fill: 'var(--accent)', gas: false },
          ])}
        />
      </Chart>
      <Text x={W / 2} y={428} muted>Left bar: boiling point. Right bar: melting point.</Text>
      <Text x={W / 2} y={450} muted>The para isomer packs best, so it melts highest.</Text>
    </g>
  )
}

/** A Table 6.3 liquid layer: a stronger tone than water, with a darker edge so each layer reads. */
const LIQUID_LAYER = { fill: 'var(--accent)', fillOpacity: 0.3, stroke: 'var(--accent)', strokeWidth: 1.5 } as const

/** One test tube with water and one Table 6.3 liquid, which settles into sinking or floating layers. */
function Tube({
  cx,
  unicode,
  printed,
  floats,
  settle,
  cycle,
  index,
}: {
  cx: number
  unicode: string
  printed: string
  floats: boolean
  settle: number
  cycle: number
  index: number
}) {
  const x0 = cx - 26
  const x1 = cx + 26
  const top = 70
  const bottom = 330
  const waterTop = 150
  const wall = `M ${x0} ${top} L ${x0} ${bottom - 26} A 26 26 0 0 0 ${x1} ${bottom - 26} L ${x1} ${top}`
  const waterPath = `M ${x0 + 2} ${waterTop} L ${x0 + 2} ${bottom - 28} A 24 24 0 0 0 ${x1 - 2} ${bottom - 28} L ${x1 - 2} ${waterTop} Z`
  const finalSinkTop = bottom - 72
  const currentSinkTop = lerp(bottom - 28, finalSinkTop, settle)
  const sinkPath = `M ${x0 + 2} ${currentSinkTop} L ${x0 + 2} ${bottom - 28} A 24 24 0 0 0 ${x1 - 2} ${bottom - 28} L ${x1 - 2} ${currentSinkTop} Z`
  const floatH = lerp(14, 50, settle)
  const floatY = lerp(waterTop - 10, waterTop - 50, settle)
  const dropletAlpha = 1 - segmentProgress(settle, 0.72, 1)
  const meniscusShift = SMath.sin((cycle + index * 0.2) * Math.PI * 2) * 1.2
  const droplets = [
    { dx: -10, startY: floats ? bottom - 68 : waterTop + 16, endY: floats ? floatY + 14 : currentSinkTop + 8 },
    { dx: 0, startY: floats ? bottom - 48 : waterTop + 32, endY: floats ? floatY + 24 : currentSinkTop + 14 },
    { dx: 11, startY: floats ? bottom - 84 : waterTop + 22, endY: floats ? floatY + 18 : currentSinkTop + 10 },
  ]

  return (
    <g>
      <path d={`${wall} Z`} fill="var(--glass-fill)" stroke="var(--glass-wall)" strokeWidth={2} />
      <path d={waterPath} fill="var(--accent-soft)" />
      {floats ? (
        <rect
          x={x0 + 2}
          y={floatY + meniscusShift * 0.5}
          width={x1 - x0 - 4}
          height={floatH}
          {...LIQUID_LAYER}
        />
      ) : (
        <path d={sinkPath} {...LIQUID_LAYER} />
      )}
      {dropletAlpha > 0.01
        ? droplets.map((d, k) => (
            <circle
              key={k}
              cx={cx + d.dx}
              cy={lerp(d.startY, d.endY, settle)}
              r={3.5 * dropletAlpha}
              fill="var(--accent)"
              opacity={0.75 * dropletAlpha}
            />
          ))
        : null}
      <path d={`${wall}`} fill="none" stroke="var(--glass-wall)" strokeWidth={2} />
      <Text x={cx} y={356}>{unicode}</Text>
      <Text x={cx} y={376}>{printed}</Text>
      <Text x={cx} y={396} muted>{floats ? 'floats' : 'sinks'}</Text>
    </g>
  )
}

/** Step 4: Table 6.3 liquids dropped into water, with their densities. */
function LayeringTubes({ progress, cycle }: { progress: number; cycle: number }) {
  return (
    <g>
      <Text x={W / 2} y={28}>Water: 1.00 g mL⁻¹. Liquids: density in g mL⁻¹</Text>
      {LAYERING_LIQUIDS.map((liquid, i) => {
        const settle = smooth01(segmentProgress(progress, i * 0.06, 0.72 + i * 0.05))
        return (
          <Tube
            key={liquid.ce}
            cx={56 + 96 * i}
            unicode={liquid.unicode}
            printed={liquid.printed}
            floats={liquid.floats}
            settle={settle}
            cycle={cycle}
            index={i}
          />
        )
      })}
      <Text x={W / 2} y={438} muted>Liquids that sink lie under the water; n-C₃H₇Cl floats on it.</Text>
      <Text x={W / 2} y={460} muted>Densities from NCERT Table 6.3.</Text>
    </g>
  )
}

const LATTICE = [
  [44, 120],
  [140, 120],
  [236, 120],
  [44, 200],
  [140, 200],
  [236, 200],
  [44, 280],
  [140, 280],
  [236, 280],
] as const
const CENTRE = 4

/** Water (or solvent) molecules on a grid, with the haloalkane at the centre. */
function Lattice({
  x0,
  hbond,
  progress,
  cycle,
}: {
  x0: number
  hbond: boolean
  progress: number
  cycle: number
}) {
  const cells = LATTICE.map(([px, py]) => [px + x0, py] as const)
  const near = (a: number, b: number) => {
    const [ax, ay] = LATTICE[a]
    const [bx, by] = LATTICE[b]
    return (Math.abs(ax - bx) === 96 && ay === by) || (ax === bx && Math.abs(ay - by) === 80)
  }
  const pairs: Array<[number, number]> = []
  for (let a = 0; a < LATTICE.length; a++) {
    for (let b = a + 1; b < LATTICE.length; b++) {
      if (a !== CENTRE && b !== CENTRE && near(a, b)) pairs.push([a, b])
    }
  }
  const contacts = [1, 3, 5, 7]
  const bondReveal = segmentProgress(progress, 0.1, 0.7)
  const contactReveal = segmentProgress(progress, 0.35, 0.92)
  return (
    <g>
      {pairs.map(([a, b], idx) => {
        const wobble = SMath.sin((cycle + idx * 0.12) * Math.PI * 2) * 1.2
        return (
          <line
            key={`${a}-${b}`}
            x1={cells[a][0]}
            y1={cells[a][1] + wobble * 0.4}
            x2={cells[b][0]}
            y2={cells[b][1] + wobble * 0.4}
            stroke={hbond ? 'var(--accent)' : 'var(--fg-subtle)'}
            strokeWidth={hbond ? 1.8 : 1.2}
            strokeDasharray={hbond ? '5 4' : undefined}
            className={hbond ? motionStyles.flowDash : undefined}
            opacity={bondReveal}
          />
        )
      })}
      {contacts.map((c) => (
        <line
          key={`c-${c}`}
          x1={cells[CENTRE][0]}
          y1={cells[CENTRE][1]}
          x2={lerp(cells[CENTRE][0], cells[c][0], contactReveal)}
          y2={lerp(cells[CENTRE][1], cells[c][1], contactReveal)}
          stroke="var(--fg-muted)"
          strokeWidth={hbond ? 1.2 : 2}
          strokeDasharray={hbond ? '2 4' : undefined}
          opacity={contactReveal}
        />
      ))}
      {cells.map(([cx, cy], i) => {
        if (i === CENTRE) return null
        const dx = SMath.cos((cycle + i * 0.19) * Math.PI * 2) * 1.4
        const dy = SMath.sin((cycle + i * 0.19) * Math.PI * 2) * 1.4
        return (
          <circle
            key={`m-${i}`}
            cx={cx + dx}
            cy={cy + dy}
            r={11}
            fill={hbond ? 'var(--accent-soft)' : 'var(--surface)'}
            stroke={hbond ? 'var(--accent)' : 'var(--fg-muted)'}
            strokeWidth={1.5}
          />
        )
      })}
      {/* A background card lifts the haloalkane above the contact lines that meet its cell. */}
      <rect
        x={cells[CENTRE][0] - 58}
        y={cells[CENTRE][1] - 34}
        width={116}
        height={68}
        rx={10}
        fill="var(--surface)"
        stroke="var(--fg-subtle)"
        strokeWidth={1}
      />
      <SkeletalFormula graph={SOLVENT_HALOALKANE.graph} scale={40} x={cells[CENTRE][0]} y={cells[CENTRE][1]} />
    </g>
  )
}

/** Step 5: the haloalkane in water (weaker new contacts) and in an organic solvent (equal contacts). */
function BreakingBonds({ progress, cycle }: { progress: number; cycle: number }) {
  return (
    <g>
      <Text x={140} y={40}>In water</Text>
      <Text x={440} y={40}>In an organic solvent</Text>
      <line x1={290} x2={290} y1={60} y2={300} stroke="var(--fg-subtle)" strokeWidth={1} />
      <Lattice x0={0} hbond progress={progress} cycle={cycle} />
      <Lattice x0={300} hbond={false} progress={progress} cycle={cycle} />
      <Text x={140} y={334}>Hydrogen bonds break;</Text>
      <Text x={140} y={356}>the new contacts are weaker.</Text>
      <Text x={440} y={334}>Attractions of equal</Text>
      <Text x={440} y={356}>strength: the liquids mix.</Text>
      <Text x={W / 2} y={440} muted>Dashed lines: hydrogen bonds between water molecules.</Text>
      <Text x={W / 2} y={462} muted>Schematic: no numbers are implied.</Text>
    </g>
  )
}

const STEP_TITLES: readonly string[] = [
  'Boiling points climb from methyl to propyl and from F to I, above each parent alkane',
  'Compact isomers boil lower',
  'Para dichlorobenzene melts highest',
  'Dense liquids sink in water, n-propyl chloride floats',
  'Haloalkanes dissolve only slightly in water',
]

export function HalidePhysical({ step, reducedMotion }: HalidePhysicalProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const index = Math.min(Math.max(0, Math.round(step)), HALIDE_STEP_COUNT - 1)
  const [replayCount, setReplayCount] = useState(0)
  const [familyState, setFamilyState] = useState<{ step: number; family: AlkylGroup | null }>({
    step: index,
    family: null,
  })
  const selectedFamily: AlkylGroup | null = familyState.step === index ? familyState.family : null

  const progress = useProgressPlay(`${index}-${replayCount}`, reducedMotion, 1.1)
  const cycle = useAmbientCycle(isActive, reducedMotion, 3.0, 0.35)

  const handleSelectFamily = (next: AlkylGroup | null) => {
    setFamilyState({ step: index, family: next })
  }

  let drawing: ReactNode
  switch (index) {
    case 0:
      drawing = (
        <ClimbingBars
          progress={progress}
          cycle={cycle}
          selectedFamily={selectedFamily}
          onSelectFamily={handleSelectFamily}
          reducedMotion={reducedMotion}
        />
      )
      break
    case 1:
      drawing = <ShapeBars progress={progress} cycle={cycle} />
      break
    case 2:
      drawing = <PackingBars progress={progress} cycle={cycle} />
      break
    case 3:
      drawing = <LayeringTubes progress={progress} cycle={cycle} />
      break
    default:
      drawing = <BreakingBonds progress={progress} cycle={cycle} />
  }

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg className={motionStyles.scrollySvg} viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={STEP_TITLES[index]}>
        {drawing}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {index === 0
            ? 'Click a family to compare halogen trends.'
            : index === 3
              ? 'Replay settling to watch dense halides sink and n-C₃H₇Cl rise.'
              : 'Replay to watch the trend build.'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          {index === 0 ? (
            <>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={selectedFamily === null}
                onClick={() => handleSelectFamily(null)}
              >
                All
              </button>
              {ALKYL_ORDER.map((alkyl) => (
                <button
                  key={alkyl}
                  type="button"
                  className={motionStyles.scrollyBtn}
                  aria-pressed={selectedFamily === alkyl}
                  onClick={() => handleSelectFamily(selectedFamily === alkyl ? null : alkyl)}
                >
                  {FAMILY_LABEL[alkyl]}
                </button>
              ))}
            </>
          ) : null}
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayCount((c) => c + 1)}
          >
            Replay
          </button>
        </div>
      </div>
    </div>
  )
}
