'use client'

import { useRef, useState, type ReactNode } from 'react'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { SMath } from '@/lib/stable-math'
import { AromaticRing, StraightArrow, TagPill } from './PhenolChemSvg'
import { PHENOL_PREP_STEP_COUNT, phenolPrepStepMeta } from './phenol-prep-steps'

export interface PhenolPrepRoutesProps {
  step: number
  reducedMotion: boolean
}

const W = 640
const H = 540

function Frame({ title, captions, children }: { title: string; captions: readonly string[]; children: ReactNode }) {
  return (
    <>
      <text
        x={W / 2}
        y={36}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={20}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        {title}
      </text>
      {children}
      {captions.map((line, i) => (
        <text
          key={i}
          x={W / 2}
          y={H - 48 + i * 24}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={17}
          fontFamily="var(--font-sans)"
          fill="var(--fg-muted)"
        >
          {line}
        </text>
      ))}
    </>
  )
}

function FlowDot({
  x1,
  y1,
  x2,
  y2,
  phase,
  visible,
  color = 'var(--accent)',
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  phase: number
  visible: boolean
  color?: string
}) {
  if (!visible) return null
  const pt = quadPoint({ x: x1, y: y1 }, { x: (x1 + x2) / 2, y: (y1 + y2) / 2 }, { x: x2, y: y2 }, phase)
  const fade = phase < 0.12 ? phase / 0.12 : phase > 0.85 ? (1 - phase) / 0.15 : 1
  return (
    <g opacity={Math.max(0.15, fade)}>
      <circle cx={pt.x} cy={pt.y} r={6} fill={color} fillOpacity={0.22} />
      <circle cx={pt.x} cy={pt.y} r={2.8} fill={color} />
    </g>
  )
}

function RisingGasBubbles({
  baseX,
  yStart,
  yEnd,
  cycle,
  visible,
  color = 'var(--success)',
}: {
  baseX: number
  yStart: number
  yEnd: number
  cycle: number
  visible: boolean
  color?: string
}) {
  if (!visible) return null
  const offsets = [
    { dx: -14, r: 3.2, off: 0.0 },
    { dx: 0, r: 4.0, off: 0.33 },
    { dx: 14, r: 2.8, off: 0.66 },
  ]
  return (
    <g>
      {offsets.map((b, idx) => {
        const t = (cycle * 1.4 + b.off) % 1
        const cy = lerp(yStart, yEnd, t)
        const cx = baseX + b.dx + SMath.sin(t * Math.PI * 2 + idx) * 2.5
        const alpha = SMath.sin(t * Math.PI) * 0.8
        return (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={b.r}
            fill="var(--accent-soft)"
            stroke={color}
            strokeWidth={1.5}
            opacity={alpha}
          />
        )
      })}
    </g>
  )
}

function StepHaloarene({
  progress,
  cycle,
  reducedMotion,
}: {
  progress: number
  cycle: number
  reducedMotion: boolean
}) {
  const y = 248
  const step1P = smooth01(segmentProgress(progress, 0.08, 0.52))
  const step2P = smooth01(segmentProgress(progress, 0.5, 0.96))
  const heatPulse = reducedMotion ? 0.2 : 0.15 + 0.14 * SMath.sin(cycle * Math.PI * 2)
  const flowPhase = (cycle * 1.4) % 1

  return (
    <Frame
      title="1. From haloarenes: alkali fusion of chlorobenzene"
      captions={[
        'Aryl C(sp²)–Cl resists mild NaOH; forcing heat is required.',
        'Equation prints 300 atm (NCERT text notes 320 atm).',
      ]}
    >
      <TagPill
        x={105}
        y={92}
        text="sp² aryl C–Cl"
        width={142}
        fill="var(--caution-soft)"
        stroke="var(--caution)"
        textColor="var(--fg)"
      />
      <AromaticRing
        x={105}
        y={y}
        r={42}
        topSubstituent={{ label: 'Cl', color: 'var(--atom-hal)', bondHighlight: true }}
        caption="Chlorobenzene"
        subcaption="+ NaOH"
      />

      {/* Subtle thermal glow along fusion step */}
      <line
        x1={156}
        y1={y}
        x2={256}
        y2={y}
        stroke="var(--heat)"
        strokeWidth={10}
        strokeLinecap="round"
        opacity={heatPulse * step1P}
      />
      <StraightArrow
        x1={154}
        y1={y}
        x2={266}
        y2={y}
        above={['NaOH', '623 K']}
        below={['300 atm']}
        color="var(--heat)"
        aboveColor="var(--heat)"
        opacity={0.35 + 0.65 * step1P}
      />
      <FlowDot x1={160} y1={y} x2={252} y2={y} phase={flowPhase} visible={!reducedMotion && step1P > 0.5} color="var(--heat)" />

      <AromaticRing
        x={320}
        y={y}
        r={42}
        opacity={0.25 + 0.75 * step1P}
        topSubstituent={{ label: 'O⁻ Na⁺', color: 'var(--atom-o)', anchor: 'first-atom' }}
        caption="Sodium phenoxide"
        subcaption="trapped salt"
      />

      <StraightArrow
        x1={374}
        y1={y}
        x2={474}
        y2={y}
        above={['HCl']}
        below={['protonation']}
        color="var(--accent)"
        aboveColor="var(--accent)"
        opacity={0.25 + 0.75 * step2P}
      />
      <FlowDot x1={380} y1={y} x2={460} y2={y} phase={(flowPhase + 0.35) % 1} visible={!reducedMotion && step2P > 0.5} color="var(--accent)" />

      <AromaticRing
        x={535}
        y={y}
        r={42}
        opacity={0.2 + 0.8 * step2P}
        highlightRing
        ringFill="var(--success-soft)"
        topSubstituent={{ label: 'OH', color: 'var(--atom-o)', anchor: 'first-atom' }}
        caption="Phenol"
        subcaption="C₆H₅OH"
        captionColor="var(--success)"
      />
    </Frame>
  )
}

function StepSulphonic({
  progress,
  cycle,
  reducedMotion,
}: {
  progress: number
  cycle: number
  reducedMotion: boolean
}) {
  const topY = 148
  const botY = 398
  const leftX = 160
  const rightX = 480

  const step1P = smooth01(segmentProgress(progress, 0.06, 0.38))
  const step2P = smooth01(segmentProgress(progress, 0.34, 0.68))
  const step3P = smooth01(segmentProgress(progress, 0.64, 0.98))
  const flowPhase = (cycle * 1.4) % 1
  const heatPulse = reducedMotion ? 0.2 : 0.15 + 0.14 * SMath.sin(cycle * Math.PI * 2)

  return (
    <Frame
      title="2. From benzenesulphonic acid (via benzene)"
      captions={[
        'Oleum attaches –SO₃H; molten NaOH gives phenoxide.',
        'Acidification (H⁺) restores neutral phenol.',
      ]}
    >
      <AromaticRing x={leftX} y={topY} r={34} caption="Benzene" subcaption="C₆H₆" />

      <StraightArrow
        x1={212}
        y1={topY}
        x2={424}
        y2={topY}
        above={['Oleum']}
        below={['(fuming H₂SO₄)']}
        color="var(--el-S)"
        opacity={0.35 + 0.65 * step1P}
      />
      <FlowDot x1={220} y1={topY} x2={410} y2={topY} phase={flowPhase} visible={!reducedMotion && step1P > 0.5} color="var(--el-S)" />

      <AromaticRing
        x={rightX}
        y={topY}
        r={34}
        opacity={0.25 + 0.75 * step1P}
        topSubstituent={{ label: 'SO₃H', color: 'var(--atom-s)', anchor: 'first-atom' }}
        caption="Benzenesulphonic acid"
      />

      {/* Downward step from Benzenesulphonic acid (top-right) to Sodium phenoxide (bottom-right) */}
      <g opacity={0.25 + 0.75 * step2P}>
        <line
          x1={rightX}
          y1={230}
          x2={rightX}
          y2={286}
          stroke="var(--heat)"
          strokeWidth={10}
          strokeLinecap="round"
          opacity={heatPulse}
        />
        <StraightArrow x1={rightX} y1={226} x2={rightX} y2={294} color="var(--heat)" />
        <FlowDot x1={rightX} y1={230} x2={rightX} y2={284} phase={(flowPhase + 0.33) % 1} visible={!reducedMotion && step2P > 0.5} color="var(--heat)" />
        <text
          x={rightX - 18}
          y={260}
          textAnchor="end"
          dominantBaseline="central"
          fontSize={17}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill="var(--heat)"
        >
          (i) molten NaOH, heat
        </text>
      </g>

      <AromaticRing
        x={rightX}
        y={botY}
        r={34}
        opacity={0.25 + 0.75 * step2P}
        topSubstituent={{ label: 'O⁻ Na⁺', color: 'var(--atom-o)', anchor: 'first-atom' }}
        caption="Sodium phenoxide"
      />

      <StraightArrow
        x1={424}
        y1={botY}
        x2={212}
        y2={botY}
        above={['(ii) H⁺']}
        below={['acid workup']}
        color="var(--accent)"
        aboveColor="var(--accent)"
        opacity={0.25 + 0.75 * step3P}
      />
      <FlowDot x1={416} y1={botY} x2={224} y2={botY} phase={(flowPhase + 0.66) % 1} visible={!reducedMotion && step3P > 0.5} color="var(--accent)" />

      <AromaticRing
        x={leftX}
        y={botY}
        r={34}
        opacity={0.2 + 0.8 * step3P}
        highlightRing
        ringFill="var(--success-soft)"
        topSubstituent={{ label: 'OH', color: 'var(--atom-o)', anchor: 'first-atom' }}
        caption="Phenol"
        captionColor="var(--success)"
      />
    </Frame>
  )
}

function StepDiazonium({
  progress,
  cycle,
  reducedMotion,
}: {
  progress: number
  cycle: number
  reducedMotion: boolean
}) {
  const y = 252
  const step1P = smooth01(segmentProgress(progress, 0.06, 0.48))
  const step2P = smooth01(segmentProgress(progress, 0.44, 0.94))
  const drift = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2) * 3.5
  const flowPhase = (cycle * 1.4) % 1

  return (
    <Frame
      title="3. From diazonium salts (cold then warm)"
      captions={[
        'Ice-bath cooling (273-278 K) keeps the salt intact.',
        'Warming with H₂O releases N₂ gas and forms phenol.',
      ]}
    >
      <TagPill
        x={210}
        y={92}
        text="Ice bath: 273-278 K"
        width={194}
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        textColor="var(--accent)"
      />

      <AromaticRing
        x={100}
        y={y}
        r={42}
        topSubstituent={{ label: 'NH₂', color: 'var(--atom-n)', anchor: 'first-atom' }}
        caption="Aniline"
        subcaption="C₆H₅NH₂"
      />

      <StraightArrow
        x1={152}
        y1={y}
        x2={262}
        y2={y}
        above={['NaNO₂ + HCl']}
        below={['273-278 K']}
        color="var(--coolant)"
        belowColor="var(--accent)"
        opacity={0.35 + 0.65 * step1P}
      />
      <FlowDot x1={158} y1={y} x2={248} y2={y} phase={flowPhase} visible={!reducedMotion && step1P > 0.5} color="var(--coolant)" />

      <AromaticRing
        x={320}
        y={y}
        r={42}
        opacity={0.25 + 0.75 * step1P}
        topSubstituent={{ label: 'N₂⁺ Cl⁻', color: 'var(--atom-n)', anchor: 'first-atom' }}
        caption="Benzene diazonium"
        subcaption="chloride"
      />

      <StraightArrow
        x1={374}
        y1={y}
        x2={474}
        y2={y}
        above={['H₂O']}
        below={['warm']}
        color="var(--heat)"
        belowColor="var(--heat)"
        opacity={0.25 + 0.75 * step2P}
      />
      <FlowDot x1={380} y1={y} x2={460} y2={y} phase={(flowPhase + 0.4) % 1} visible={!reducedMotion && step2P > 0.5} color="var(--heat)" />

      {/* Rising N2 gas bubbles */}
      <RisingGasBubbles
        baseX={424}
        yStart={210}
        yEnd={136}
        cycle={cycle}
        visible={!reducedMotion && step2P > 0.5}
        color="var(--success)"
      />

      <g transform={`translate(0, ${drift.toFixed(2)})`} opacity={0.2 + 0.8 * step2P}>
        <TagPill
          x={424}
          y={110}
          text="N₂ ↑ gas"
          width={106}
          fill="var(--success-soft)"
          stroke="var(--success)"
          textColor="var(--success)"
        />
      </g>
      <g opacity={0.2 + 0.8 * step2P}>
        <TagPill
          x={538}
          y={110}
          text="+ HCl"
          width={86}
          fill="var(--surface-raised)"
          stroke="var(--border)"
          textColor="var(--fg)"
        />
      </g>

      <AromaticRing
        x={536}
        y={y}
        r={42}
        opacity={0.2 + 0.8 * step2P}
        highlightRing
        ringFill="var(--success-soft)"
        topSubstituent={{ label: 'OH', color: 'var(--atom-o)', anchor: 'first-atom' }}
        caption="Phenol"
        subcaption="C₆H₅OH"
        captionColor="var(--success)"
      />
    </Frame>
  )
}

function StepWorkupComparison({
  progress,
  cycle,
  reducedMotion,
  selectedLane,
  onSelectLane,
}: {
  progress: number
  cycle: number
  reducedMotion: boolean
  selectedLane: string | null
  onSelectLane: (id: string) => void
}) {
  const topP = smooth01(segmentProgress(progress, 0.06, 0.54))
  const botP = smooth01(segmentProgress(progress, 0.38, 0.94))
  const flowPhase = (cycle * 1.35) % 1

  const topDim = selectedLane && selectedLane !== 'alkali' ? 0.5 : 1
  const botDim = selectedLane && selectedLane !== 'diazonium' ? 0.5 : 1

  return (
    <Frame
      title="4. Comparing workups: trapped phenoxide vs direct release"
      captions={[
        'Excess NaOH traps phenoxide until HCl / H⁺ is added.',
        'Diazonium hydrolysis gives phenol directly in water.',
      ]}
    >
      {/* Top comparison lane: Basic alkali fusion routes */}
      <g
        opacity={topDim * (0.25 + 0.75 * topP)}
        className={motionStyles.clickable}
        onClick={() => onSelectLane('alkali')}
      >
        <rect
          x={28}
          y={74}
          width={584}
          height={186}
          rx={14}
          fill="var(--surface-raised)"
          stroke="var(--border)"
        />
        <text
          x={48}
          y={98}
          textAnchor="start"
          dominantBaseline="central"
          fontSize={17}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--fg)"
        >
          Routes 1 &amp; 2 (Alkali fusion in excess NaOH)
        </text>

        <AromaticRing
          x={124}
          y={192}
          r={30}
          topSubstituent={{
            label: 'O⁻ Na⁺',
            color: 'var(--atom-o)',
            bondHighlight: true,
            haloColor: 'var(--caution-soft)',
            anchor: 'first-atom',
          }}
          caption="Trapped phenoxide"
        />
        <StraightArrow
          x1={194}
          y1={192}
          x2={446}
          y2={192}
          above={['Acid workup (HCl / H⁺)']}
          below={['protonates C₆H₅O⁻']}
          color="var(--accent)"
          aboveColor="var(--accent)"
        />
        <FlowDot x1={204} y1={192} x2={430} y2={192} phase={flowPhase} visible={!reducedMotion && topP > 0.5} color="var(--accent)" />
        <AromaticRing
          x={516}
          y={192}
          r={30}
          opacity={topP}
          highlightRing
          ringFill="var(--success-soft)"
          topSubstituent={{ label: 'OH', color: 'var(--atom-o)', anchor: 'first-atom' }}
          caption="Free phenol"
          captionColor="var(--success)"
        />
      </g>

      {/* Bottom comparison lane: Diazonium hydrolysis */}
      <g
        opacity={botDim * (0.25 + 0.75 * botP)}
        className={motionStyles.clickable}
        onClick={() => onSelectLane('diazonium')}
      >
        <rect
          x={28}
          y={278}
          width={584}
          height={186}
          rx={14}
          fill="var(--surface-raised)"
          stroke="var(--border)"
        />
        <text
          x={48}
          y={302}
          textAnchor="start"
          dominantBaseline="central"
          fontSize={17}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--fg)"
        >
          Route 3 (Diazonium hydrolysis in warm water)
        </text>

        <AromaticRing
          x={124}
          y={394}
          r={30}
          topSubstituent={{ label: 'N₂⁺ Cl⁻', color: 'var(--atom-n)', anchor: 'first-atom' }}
          caption="Diazonium salt"
        />
        <StraightArrow
          x1={194}
          y1={394}
          x2={446}
          y2={394}
          above={['H₂O, warm (direct hydrolysis)']}
          below={['releases N₂ ↑ + HCl']}
          color="var(--success)"
          aboveColor="var(--success)"
        />
        <FlowDot x1={204} y1={394} x2={430} y2={394} phase={(flowPhase + 0.35) % 1} visible={!reducedMotion && botP > 0.5} color="var(--success)" />
        <RisingGasBubbles
          baseX={320}
          yStart={364}
          yEnd={322}
          cycle={cycle}
          visible={!reducedMotion && botP > 0.5}
          color="var(--success)"
        />
        <AromaticRing
          x={516}
          y={394}
          r={30}
          opacity={botP}
          highlightRing
          ringFill="var(--success-soft)"
          topSubstituent={{ label: 'OH', color: 'var(--atom-o)', anchor: 'first-atom' }}
          caption="Direct phenol"
          captionColor="var(--success)"
        />
      </g>
    </Frame>
  )
}

/**
 * Scrolly 1 visual for Section 7.4.2 ("Preparation of Phenols"): compares the three classic
 * benzene-derivative routes (chlorobenzene alkali fusion, benzenesulphonic acid, diazonium salt)
 * and contrasts phenoxide trapping with direct diazonium hydrolysis.
 */
export function PhenolPrepRoutes({ step, reducedMotion }: PhenolPrepRoutesProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const index = Math.min(PHENOL_PREP_STEP_COUNT - 1, Math.max(0, Math.round(step)))
  const meta = phenolPrepStepMeta(index)

  const [replayTick, setReplayTick] = useState(0)
  const [laneState, setLaneState] = useState<{ step: number; lane: string | null }>({ step: index, lane: null })
  const selectedLane = laneState.step === index ? laneState.lane : null

  const progress = useProgressPlay(`${index}-${replayTick}`, reducedMotion, 1.35)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        className={motionStyles.scrollySvg}
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={meta.ariaLabel}
        data-step={index}
      >
        {index === 0 && <StepHaloarene progress={progress} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 1 && <StepSulphonic progress={progress} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 2 && <StepDiazonium progress={progress} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 3 && (
          <StepWorkupComparison
            progress={progress}
            cycle={cycle}
            reducedMotion={reducedMotion}
            selectedLane={selectedLane}
            onSelectLane={(id) => setLaneState({ step: index, lane: selectedLane === id ? null : id })}
          />
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {index === 3
            ? 'Click either comparison lane to isolate its workup.'
            : `Step ${index + 1} of ${PHENOL_PREP_STEP_COUNT} · Watch reagents & intermediates build`}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
