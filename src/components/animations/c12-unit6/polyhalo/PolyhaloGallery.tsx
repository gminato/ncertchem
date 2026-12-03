'use client'

import { useRef, useState } from 'react'
import { SkeletalFormula, skeletalBounds } from '@/components/organic'
import { HALOGEN_TONE } from '@/components/vocab/organic6/tones'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import { SMath } from '@/lib/stable-math'
import {
  lerp,
  segmentProgress,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  DCM_EFFECTS,
  POLYHALO_MOLECULES as M,
  POLYHALO_STEP_LABELS,
  POLYHALO_TAGS,
} from './polyhalo-steps'

export interface PolyhaloGalleryProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 580
const H = 400
const FG = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const ACCENT = 'var(--accent)'

/** Halogen labels take font-size = round(0.36 x scale): 40 keeps them at 14 px in the viewBox. */
const LABEL_SCALE = 40
const DDT_SCALE = 38

const G = {
  dcm: parseSmiles(M.dichloromethane),
  chcl3: parseSmiles(M.chloroform),
  chi3: parseSmiles(M.iodoform),
  ccl4: parseSmiles(M.carbonTetrachloride),
  freon: parseSmiles(M.freon12),
  phosgene: parseSmiles(M.phosgene),
  ddt: parseSmiles(M.ddt),
}

/** The largest scale at which the molecule fits `maxWidth`, capped at `maxScale`. */
function fitScale(g: MolGraph, maxWidth: number, maxScale: number): number {
  const w = skeletalBounds(g, 1).width
  return Math.min(maxScale, maxWidth / w)
}

function Mol({ g, x, y, scale }: { g: MolGraph; x: number; y: number; scale: number }) {
  return <SkeletalFormula graph={g} x={x} y={y} scale={scale} />
}

function Tag({
  x,
  y,
  label,
  tone = ACCENT,
  width = 250,
  opacity = 1,
}: {
  x: number
  y: number
  label: string
  tone?: string
  width?: number
  opacity?: number
}) {
  return (
    <g opacity={opacity}>
      <rect x={x} y={y} width={width} height={40} rx={10} fill="var(--surface-raised)" stroke={tone} strokeWidth={1.5} />
      <text x={x + 14} y={y + 25} fontSize={15} fill={FG}>
        {label}
      </text>
    </g>
  )
}

function Caption({ children, y = 382 }: { children: string; y?: number }) {
  return (
    <text x={20} y={y} fontSize={14} fill={MUTED}>
      {children}
    </text>
  )
}

function StepDichloromethane({
  play,
  cycle,
  reducedMotion,
  selectedCard,
  onSelectCard,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  selectedCard: number | null
  onSelectCard: (idx: number) => void
}) {
  const s = fitScale(G.dcm, 220, 80)
  const vapourR = reducedMotion ? 56 : lerp(44, 68, cycle)
  const vapourOpacity = reducedMotion ? 0.16 : 0.32 * (1 - cycle)
  return (
    <g>
      <circle
        cx={150}
        cy={142}
        r={vapourR}
        fill="none"
        stroke={ACCENT}
        strokeWidth={2}
        strokeDasharray="6 5"
        opacity={vapourOpacity}
      />
      {!reducedMotion && (
        <circle
          cx={150}
          cy={142}
          r={lerp(44, 68, (cycle + 0.5) % 1)}
          fill="none"
          stroke={ACCENT}
          strokeWidth={1.5}
          opacity={0.28 * (1 - ((cycle + 0.5) % 1))}
        />
      )}
      <Mol g={G.dcm} x={150} y={150} scale={s} />
      <text x={150} y={240} textAnchor="middle" fontSize={15} fill={MUTED}>
        CH₂Cl₂
      </text>
      {POLYHALO_TAGS[0].map((t, i) => {
        const p = segmentProgress(play, i * 0.1, i * 0.1 + 0.4)
        return <Tag key={t} x={320} y={40 + i * 54} label={t} opacity={lerp(0.25, 1, p)} />
      })}
      {DCM_EFFECTS.map((e, i) => {
        const p = segmentProgress(play, 0.28 + i * 0.18, 0.72 + i * 0.18)
        const active = selectedCard === i
        const dy = lerp(8, 0, p)
        return (
          <g
            key={e.heading}
            opacity={lerp(0.3, 1, p)}
            transform={`translate(0 ${dy})`}
            className={motionStyles.clickable}
            role="button"
            tabIndex={0}
            aria-label={`Spotlight ${e.heading}`}
            onClick={() => onSelectCard(i)}
            onKeyDown={(ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault()
                onSelectCard(i)
              }
            }}
          >
            <rect
              x={20 + i * 280}
              y={266}
              width={260}
              height={92}
              rx={12}
              fill={active ? 'var(--accent-soft)' : 'var(--surface-raised)'}
              fillOpacity={active ? 0.35 : 1}
              stroke={active ? ACCENT : 'var(--border)'}
              strokeWidth={active ? 2 : 1}
            />
            <text x={36 + i * 280} y={294} fontSize={16} fontWeight={600} fill={FG}>
              {e.heading}
            </text>
            {e.lines.map((l, k) => (
              <text key={l} x={36 + i * 280} y={318 + k * 20} fontSize={14} fill={MUTED}>
                {l}
              </text>
            ))}
          </g>
        )
      })}
      <Caption>Two chlorines on one carbon. Effects depend on the level in air.</Caption>
    </g>
  )
}

function StepBrownBottle({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const s = LABEL_SCALE
  const rayReach = segmentProgress(play, 0.05, 0.65)
  const hitPulse = reducedMotion ? 0.45 : 0.3 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const dotX = lerp(14, 70, cycle)
  return (
    <g>
      {/* Incoming light rays blocked at the brown glass wall (x = 74) */}
      {[155, 195, 235].map((y, idx) => (
        <g key={y}>
          <line
            x1={14}
            y1={y}
            x2={lerp(18, 72, rayReach)}
            y2={y}
            stroke="var(--caution)"
            strokeWidth={3.5}
            strokeDasharray="8 6"
            strokeLinecap="round"
            className={reducedMotion ? undefined : motionStyles.flowDash}
          />
          {!reducedMotion && (
            <circle cx={lerp(14, 70, (cycle + idx * 0.3) % 1)} cy={y} r={3.5} fill="var(--caution)" opacity={0.85} />
          )}
        </g>
      ))}
      <line x1={70} y1={142} x2={52} y2={122} stroke="var(--caution)" strokeWidth={2.2} strokeLinecap="round" opacity={hitPulse} />
      <line x1={70} y1={248} x2={52} y2={268} stroke="var(--caution)" strokeWidth={2.2} strokeLinecap="round" opacity={hitPulse} />
      <text x={14} y={128} fontSize={14} fill={MUTED}>
        light blocked
      </text>
      {!reducedMotion && <circle cx={dotX} cy={195} r={0} fill="none" />}

      <rect x={122} y={62} width={56} height={22} rx={4} fill={MUTED} />
      <rect x={122} y={84} width={56} height={34} rx={6} fill="var(--glass-amber)" />
      <rect x={74} y={118} width={152} height={226} rx={18} fill="var(--glass-amber)" />
      <rect x={88} y={136} width={124} height={112} rx={8} fill="var(--surface)" />
      <Mol g={G.chcl3} x={150} y={192} scale={s} />
      {POLYHALO_TAGS[1].map((t, i) => (
        <Tag
          key={t}
          x={300}
          y={110 + i * 56}
          label={t}
          opacity={lerp(0.3, 1, segmentProgress(play, i * 0.15, i * 0.15 + 0.5))}
        />
      ))}
      <Caption>Brown, closed and full: no air inside, so nothing changes.</Caption>
    </g>
  )
}

const PHOSGENE_BUBBLES: readonly (readonly [number, number])[] = [
  [118, 224],
  [142, 232],
  [164, 220],
  [180, 236],
]

function StepClearBottle({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const s = LABEL_SCALE
  const rayProgress = segmentProgress(play, 0.05, 0.55)
  const cloudProgress = segmentProgress(play, 0.35, 0.9)
  const organPulse = reducedMotion ? 0.85 : 0.65 + 0.25 * SMath.sin(cycle * Math.PI * 2)

  return (
    <g>
      <path
        d={`M 10 60 L ${lerp(18, 96, rayProgress)} ${lerp(70, 170, rayProgress)}`}
        stroke="var(--glass-amber)"
        strokeWidth={18}
        strokeLinecap="round"
        opacity={0.55}
      />
      <line
        x1={10}
        y1={60}
        x2={lerp(18, 128, rayProgress)}
        y2={lerp(70, 198, rayProgress)}
        stroke="var(--caution)"
        strokeWidth={3}
        strokeDasharray="10 7"
        className={reducedMotion ? undefined : motionStyles.flowDash}
      />
      <text x={16} y={44} fontSize={15} fill={MUTED}>
        light
      </text>
      <rect x={126} y={110} width={48} height={24} rx={6} fill="var(--glass-fill)" stroke="var(--glass-wall)" strokeWidth={2} />
      <rect x={84} y={128} width={132} height={216} rx={18} fill="var(--glass-fill)" stroke="var(--glass-wall)" strokeWidth={2} />
      <rect x={88} y={252} width={124} height={92} rx={12} fill="var(--liquid)" />
      {PHOSGENE_BUBBLES.map(([bx, by], i) => {
        const rise = reducedMotion ? 0 : ((cycle * 34 + i * 9) % 34)
        return (
          <circle
            key={`${bx}-${by}`}
            cx={bx}
            cy={by - rise}
            r={6}
            fill="var(--ox)"
            opacity={cloudProgress * (reducedMotion ? 0.42 : 0.55 * (1 - rise / 34))}
          />
        )
      })}
      <circle cx={150} cy={190} r={lerp(24, 46, cloudProgress)} fill="var(--fg-subtle)" opacity={0.18 * cloudProgress} />
      <g opacity={lerp(0.25, 1, cloudProgress)}>
        <Mol g={G.phosgene} x={150} y={190} scale={s} />
      </g>
      <Tag x={300} y={110} label="Extremely poisonous gas" tone="var(--caution)" width={260} />
      <rect x={350} y={170} width={120} height={170} rx={46} fill="none" stroke={MUTED} strokeWidth={2} />
      <ellipse cx={400} cy={230} rx={26} ry={18} fill="var(--caution)" opacity={organPulse} />
      <ellipse cx={385} cy={282} rx={9} ry={14} fill="var(--caution)" opacity={organPulse} />
      <ellipse cx={431} cy={282} rx={9} ry={14} fill="var(--caution)" opacity={organPulse} />
      <line x1={426} y1={230} x2={486} y2={230} stroke={MUTED} strokeWidth={1} />
      <line x1={440} y1={282} x2={486} y2={282} stroke={MUTED} strokeWidth={1} />
      <text x={490} y={235} fontSize={14} fill={FG}>
        liver
      </text>
      <text x={490} y={287} fontSize={14} fill={FG}>
        kidneys
      </text>
      <Caption>Clear, half empty, light on: phosgene forms in the air space.</Caption>
    </g>
  )
}

const CHI3_CRYSTALS: readonly (readonly [number, number])[] = [
  [82, 166],
  [104, 174],
  [168, 172],
  [188, 164],
]

function StepIodoform({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const s = LABEL_SCALE
  const I = HALOGEN_TONE.I
  const settle = segmentProgress(play, 0.08, 0.72)
  const release = segmentProgress(play, 0.3, 0.92)
  const pulse = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2) * 3

  return (
    <g>
      <Mol g={G.chi3} x={135} y={100} scale={s} />
      {/* Yellow CHI₃ crystals settling onto the carrier */}
      {CHI3_CRYSTALS.map(([cx, cy], idx) => {
        const y = lerp(cy - 18, cy, settle)
        return (
          <polygon
            key={`${cx}-${cy}`}
            points={`${cx},${y - 7} ${cx + 7},${y} ${cx},${y + 7} ${cx - 7},${y}`}
            fill="var(--caution)"
            opacity={lerp(0.2, 0.85, settle)}
            transform={reducedMotion ? undefined : `translate(0 ${(idx % 2 === 0 ? 1 : -1) * pulse * 0.4})`}
          />
        )
      })}
      <rect x={40} y={190} width={190} height={100} rx={10} fill="var(--surface-raised)" stroke={MUTED} strokeWidth={2} />
      <rect x={56} y={206} width={158} height={70} rx={6} fill="none" stroke={MUTED} strokeDasharray="5 5" />
      <rect x={230} y={220} width={62} height={70} rx={8} fill="var(--surface-raised)" stroke={MUTED} strokeWidth={2} />
      <rect x={242} y={230} width={40} height={24} rx={3} fill="var(--glass-fill)" stroke="var(--glass-wall)" />
      <circle cx={85} cy={294} r={18} fill={FG} />
      <circle cx={255} cy={294} r={18} fill={FG} />
      <line
        x1={266}
        y1={250}
        x2={356}
        y2={250}
        stroke={MUTED}
        strokeWidth={2}
        strokeDasharray="6 5"
        className={reducedMotion ? undefined : motionStyles.flowDash}
      />
      <polygon points="352,243 364,250 352,257" fill={MUTED} />
      <ellipse cx={470} cy={250} rx={82} ry={62} fill="var(--red)" opacity={0.16} stroke="var(--red)" strokeWidth={2} />
      <text x={470} y={336} textAnchor="middle" fontSize={15} fill={FG}>
        wound
      </text>
      <text x={470} y={172} textAnchor="middle" fontSize={15} fill={FG}>
        free iodine, I₂
      </text>
      {[
        [430, 238],
        [480, 268],
      ].map(([cx, cy], idx) => (
        <g
          key={`${cx}-${cy}`}
          opacity={lerp(0.25, 1, release)}
          transform={reducedMotion ? undefined : `translate(${(idx === 0 ? 1 : -1) * pulse * 0.6} ${pulse * 0.5})`}
        >
          <line x1={cx} y1={cy} x2={cx + 30} y2={cy} stroke={I} strokeWidth={4} />
          {[cx, cx + 30].map((x) => (
            <g key={x}>
              <circle cx={x} cy={cy} r={15} fill={I} />
              <text x={x} y={cy + 5} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--accent-fg)">
                I
              </text>
            </g>
          ))}
        </g>
      ))}
      <text x={135} y={330} textAnchor="middle" fontSize={15} fill={MUTED}>
        CHI₃, empty van
      </text>
      <Caption>The molecule only carries the iodine, which kills microbes.</Caption>
    </g>
  )
}

function StepStratosphere({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const sCl4 = LABEL_SCALE
  const sFreon = LABEL_SCALE
  const rise = lerp(18, 0, segmentProgress(play, 0.05, 0.72))
  const bob = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2) * 4
  const radArc = segmentProgress(play, 0.35, 0.9)
  const radX = lerp(470, 420, radArc) + (reducedMotion ? 0 : SMath.cos(cycle * Math.PI * 2) * 14)
  const radY = lerp(230, 178, radArc) + (reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2) * 8)
  const gapFlash = reducedMotion ? 0.3 : 0.2 + 0.55 * Math.abs(SMath.sin(cycle * Math.PI * 2))

  return (
    <g>
      <rect x={0} y={40} width={W} height={110} fill="var(--accent-soft)" opacity={0.25} />
      <text x={20} y={62} fontSize={15} fill={MUTED}>
        stratosphere
      </text>
      <rect x={0} y={86} width={236} height={12} fill={ACCENT} opacity={0.8} />
      <rect x={236} y={92} width={64} height={3} fill={ACCENT} opacity={0.8} />
      <rect x={236} y={84} width={64} height={16} rx={4} fill="var(--red)" opacity={gapFlash * 0.35} />
      <rect x={300} y={86} width={280} height={12} fill={ACCENT} opacity={0.8} />
      <text x={330} y={122} fontSize={14} fill={MUTED}>
        ozone band, thinning
      </text>
      {[250, 268, 286].map((x) => (
        <line
          key={x}
          x1={x}
          y1={6}
          x2={x}
          y2={200}
          stroke="var(--spec-violet)"
          strokeWidth={2}
          strokeDasharray="6 6"
          className={reducedMotion ? undefined : motionStyles.flowDash}
        />
      ))}
      <text x={20} y={200} fontSize={14} fill={MUTED}>
        troposphere
      </text>
      <rect x={0} y={350} width={W} height={50} fill="var(--surface)" />
      <g transform={`translate(0 ${rise + bob})`}>
        <Mol g={G.ccl4} x={130} y={266} scale={sCl4} />
        <Mol g={G.freon} x={300} y={266} scale={sFreon} />
      </g>
      <text x={130} y={344} textAnchor="middle" fontSize={15} fill={FG}>
        CCl₄
      </text>
      <text x={300} y={344} textAnchor="middle" fontSize={15} fill={FG}>
        CCl₂F₂
      </text>
      <line
        x1={130}
        y1={206}
        x2={130}
        y2={166}
        stroke={MUTED}
        strokeWidth={2}
        strokeDasharray="6 5"
        className={reducedMotion ? undefined : motionStyles.flowDash}
      />
      <line
        x1={300}
        y1={206}
        x2={300}
        y2={166}
        stroke={MUTED}
        strokeWidth={2}
        strokeDasharray="6 5"
        className={reducedMotion ? undefined : motionStyles.flowDash}
      />
      <line
        x1={radX}
        y1={radY - 22}
        x2={292}
        y2={106}
        stroke="var(--red)"
        strokeWidth={1.8}
        strokeDasharray="5 5"
        opacity={radArc * 0.7}
      />
      <circle cx={radX} cy={radY} r={22} fill="var(--accent-soft)" stroke="var(--red)" strokeWidth={1.8} />
      <text x={radX} y={radY + 6} textAnchor="middle" fontSize={15} fontWeight={600} fill={FG}>
        Cl•
      </text>
      <text x={470} y={270} textAnchor="middle" fontSize={14} fill={MUTED}>
        radical starts a chain
      </text>
      <Caption y={384}>Both pass the lower layers unchanged, then reach the stratosphere.</Caption>
    </g>
  )
}

const FAT_DROPLETS: readonly (readonly [number, number])[] = [
  [90, 318], [150, 340], [210, 312], [270, 344], [330, 316], [400, 340], [460, 314], [510, 338],
  [230, 286], [380, 286], [480, 284],
]

function StepDdt({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  return (
    <g>
      <Mol g={G.ddt} x={290} y={124} scale={DDT_SCALE} />
      <rect x={40} y={256} width={500} height={110} rx={40} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={2} />
      <text x={60} y={284} fontSize={15} fill={MUTED}>
        fatty tissue
      </text>
      {FAT_DROPLETS.map(([cx, cy], idx) => {
        const appear = segmentProgress(play, idx * 0.06, idx * 0.06 + 0.32)
        const pulse = reducedMotion ? 12 : 11 + 2 * SMath.sin((cycle + idx * 0.11) * Math.PI * 2)
        return (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r={lerp(4, pulse, appear)}
            fill="var(--caution)"
            opacity={lerp(0.1, 0.55, appear)}
          />
        )
      })}
      <Caption>Not broken down, so it stays and builds up. Banned in the United States in 1973.</Caption>
    </g>
  )
}

export function PolyhaloGallery({ step, reducedMotion }: PolyhaloGalleryProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const k = Math.max(0, Math.min(step, POLYHALO_STEP_LABELS.length - 1))

  const [replayCount, setReplayCount] = useState(0)
  const [dcmCardState, setDcmCardState] = useState<{ step: number; idx: number | null } | null>(null)
  const selectedCard = dcmCardState?.step === k ? dcmCardState.idx : null

  const play = useProgressPlay(`${k}-${replayCount}`, reducedMotion, 1.25)
  const cycle = useAmbientCycle(isActive, reducedMotion, 3.2, 0.35)

  let visual: React.ReactNode
  switch (k) {
    case 0:
      visual = (
        <StepDichloromethane
          play={play}
          cycle={cycle}
          reducedMotion={reducedMotion}
          selectedCard={selectedCard}
          onSelectCard={(idx) =>
            setDcmCardState((prev) => ({
              step: k,
              idx: prev?.step === k && prev.idx === idx ? null : idx,
            }))
          }
        />
      )
      break
    case 1:
      visual = <StepBrownBottle play={play} cycle={cycle} reducedMotion={reducedMotion} />
      break
    case 2:
      visual = <StepClearBottle play={play} cycle={cycle} reducedMotion={reducedMotion} />
      break
    case 3:
      visual = <StepIodoform play={play} cycle={cycle} reducedMotion={reducedMotion} />
      break
    case 4:
      visual = <StepStratosphere play={play} cycle={cycle} reducedMotion={reducedMotion} />
      break
    default:
      visual = <StepDdt play={play} cycle={cycle} reducedMotion={reducedMotion} />
  }

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={POLYHALO_STEP_LABELS[k] ?? POLYHALO_STEP_LABELS[0]}
        className={motionStyles.scrollySvg}
      >
        {visual}
      </svg>
      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {k === 0
            ? 'Click either air-level card to focus its symptoms.'
            : `Step ${k + 1} of ${POLYHALO_STEP_LABELS.length}: ${POLYHALO_STEP_LABELS[k]}.`}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayCount((c) => c + 1)}
          >
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
