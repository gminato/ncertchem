'use client'

import { useRef, useState, type ReactNode } from 'react'
import { SkeletalFormula, skeletalBounds } from '@/components/organic/SkeletalFormula'
import { drawingFrame } from '@/components/organic/frame'
import { HALOGEN_TONE, type Halogen } from '@/components/vocab/organic6/tones'
import {
  lerp,
  segmentProgress,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { useIsActive } from '@/components/simulation/useIsActive'
import { SMath } from '@/lib/stable-math'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import { HALOPREP_STEP_COUNT, SPECIES, speciesName } from './haloprep-steps'

export interface HaloprepRoutesProps {
  step: number
  reducedMotion: boolean
}

type SpeciesRole = 'reactant' | 'product'

/** One drawing size for every Step: the panel is about 570 px, so 15-unit text renders at about 14 px. */
const W = 600
const H = 470
const BOND = 44
/** Scale for the larger drawings (Steps 1, 3 and 4), so the structures fill the panel. */
const LARGE = 54
const TEXT = 15
const NAME = 16
const INK = 'var(--bond)'
const HALOGENS: readonly string[] = ['F', 'Cl', 'Br', 'I']

function isHalogen(element: string): element is Halogen {
  return HALOGENS.includes(element)
}

/** Halogen atoms in their shared tone: the drawing's own label is covered by a disc of that tone. */
function HalogenDiscs({ graph, scale, cx, cy }: { graph: MolGraph; scale: number; cx: number; cy: number }) {
  const { points } = drawingFrame(graph, scale)
  return (
    <>
      {graph.atoms.map((atom, i) => {
        if (!isHalogen(atom.element)) return null
        const p = points[i]
        return (
          <g key={`hal${i}`} transform={`translate(${cx + p.x}, ${cy + p.y})`} data-halogen={atom.element}>
            <circle r={0.34 * scale} fill={HALOGEN_TONE[atom.element]} />
            <text textAnchor="middle" dominantBaseline="central" fontSize={16} fill="var(--bg)">
              {atom.element}
            </text>
          </g>
        )
      })}
    </>
  )
}

/** A species drawn as a skeletal structure, centred on (cx, cy), with its IUPAC name under it. */
function Species({
  smiles,
  cx,
  cy,
  scale = BOND,
  tag,
  reveal = 1,
  dx = 0,
  highlighted = false,
  dimmed = false,
  onSelect,
}: {
  smiles: string
  cx: number
  cy: number
  scale?: number
  tag?: string
  reveal?: number
  dx?: number
  highlighted?: boolean
  dimmed?: boolean
  onSelect?: () => void
}) {
  const graph = parseSmiles(smiles)
  const b = skeletalBounds(graph, scale)
  const top = cy + b.y
  const bottom = cy + b.y + b.height
  const pad = 16
  const boxX = Math.max(6, cx + dx + b.x - pad)
  const boxY = Math.max(6, top - pad)
  const boxW = Math.min(W - 6 - boxX, b.width + pad * 2)
  const boxH = Math.min(H - 6 - boxY, b.height + pad * 2)
  const opacity = dimmed ? reveal * 0.42 : reveal
  return (
    <g
      opacity={opacity}
      transform={dx === 0 ? undefined : `translate(${dx}, 0)`}
      className={onSelect ? motionStyles.clickable : undefined}
      onClick={onSelect}
    >
      {highlighted ? (
        <rect
          x={boxX}
          y={boxY}
          width={boxW}
          height={boxH}
          rx={14}
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          strokeWidth={1.6}
        />
      ) : null}
      <SkeletalFormula graph={graph} scale={scale} x={cx} y={cy} />
      <HalogenDiscs graph={graph} scale={scale} cx={cx} cy={cy} />
      {tag ? (
        <text x={cx} y={top - 12} textAnchor="middle" fontSize={TEXT} fill="var(--accent)">
          {tag}
        </text>
      ) : null}
      <text x={cx} y={bottom + 26} textAnchor="middle" fontSize={NAME} fill="var(--fg)">
        {speciesName(smiles)}
      </text>
    </g>
  )
}

/** A reaction arrow from x1 to x2 at height y, with progressive stroke growth and reagent labels. */
function Arrow({
  x1,
  x2,
  y,
  above,
  below,
  progress = 1,
}: {
  x1: number
  x2: number
  y: number
  above?: string
  below?: string
  progress?: number
}) {
  const mid = (x1 + x2) / 2
  const shaftEnd = lerp(x1, x2 - 12, progress)
  const headOpacity = segmentProgress(progress, 0.72, 1)
  const labelOpacity = segmentProgress(progress, 0.1, 0.55)
  return (
    <g>
      <line x1={x1} y1={y} x2={shaftEnd} y2={y} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      <polygon points={`${x2},${y} ${x2 - 13},${y - 7} ${x2 - 13},${y + 7}`} fill={INK} opacity={headOpacity} />
      {above ? (
        <text x={mid} y={y - 14} textAnchor="middle" fontSize={TEXT} fill="var(--fg)" opacity={labelOpacity}>
          {above}
        </text>
      ) : null}
      {below ? (
        <text x={mid} y={y + 24} textAnchor="middle" fontSize={TEXT} fill="var(--fg-muted)" opacity={labelOpacity}>
          {below}
        </text>
      ) : null}
    </g>
  )
}

/** A small pill with an upward arrow and rising ambient bubbles: a gas that leaves the flask. */
function GasTag({
  x,
  y,
  label,
  phase = 0.35,
  reveal = 1,
}: {
  x: number
  y: number
  label: string
  phase?: number
  reveal?: number
}) {
  const bob = SMath.sin(phase * Math.PI * 2) * 2.5
  const bubbles = [
    { offset: 0, dx: -14, r: 3.4 },
    { offset: 0.36, dx: 2, r: 2.8 },
    { offset: 0.68, dx: 15, r: 3.2 },
  ]
  return (
    <g opacity={reveal}>
      {bubbles.map((b, i) => {
        const t = (phase + b.offset) % 1
        const by = lerp(y - 18, y - 42, t)
        const alpha = SMath.sin(t * Math.PI) * 0.75
        return (
          <circle
            key={i}
            cx={x + b.dx}
            cy={by}
            r={b.r}
            fill="var(--accent-soft)"
            stroke="var(--accent)"
            strokeWidth={1.2}
            opacity={alpha}
          />
        )
      })}
      <g transform={`translate(0, ${bob.toFixed(2)})`}>
        <rect x={x - 38} y={y - 15} width={76} height={30} rx={15} fill="var(--surface-raised)" stroke="var(--border)" />
        <text x={x} y={y + 5} textAnchor="middle" fontSize={TEXT} fill="var(--fg)">
          {`${label} ↑`}
        </text>
      </g>
    </g>
  )
}

/** A beaker with a settling precipitate layer and falling crystal flecks. */
function Beaker({
  cx,
  cy,
  solidTone,
  solidLabel,
  settle = 1,
  phase = 0.35,
}: {
  cx: number
  cy: number
  solidTone: string
  solidLabel: string
  settle?: number
  phase?: number
}) {
  const w = 210
  const h = 112
  const maxSolidH = 34
  const solidH = lerp(8, maxSolidH, settle)
  const left = cx - w / 2
  const top = cy - h / 2
  const crystals = [
    { offset: 0.0, dx: -64 },
    { offset: 0.22, dx: -28 },
    { offset: 0.45, dx: 4 },
    { offset: 0.68, dx: 38 },
    { offset: 0.84, dx: 68 },
  ]
  return (
    <g>
      <rect x={left} y={top} width={w} height={h} rx={20} fill="var(--surface)" stroke="var(--bond)" strokeWidth={2} />
      {crystals.map((c, i) => {
        const t = (phase + c.offset) % 1
        const cyPos = lerp(top + 14, top + h - solidH - 6, t)
        const alpha = SMath.sin(t * Math.PI) * 0.85
        return (
          <rect
            key={i}
            x={cx + c.dx - 2.5}
            y={cyPos}
            width={5}
            height={5}
            rx={1}
            fill={solidTone}
            opacity={alpha}
          />
        )
      })}
      <rect x={left + 3} y={top + h - solidH - 3} width={w - 6} height={solidH} rx={4} fill={solidTone} />
      <text x={left + w + 14} y={top + h - maxSolidH / 2 + 3} dominantBaseline="central" fontSize={TEXT} fill="var(--fg)">
        {solidLabel} (solid)
      </text>
    </g>
  )
}

/** The panel's frame and the Step's title and caption, shared by every Step. */
function Frame({ title, captions, children }: { title: string; captions: readonly string[]; children: ReactNode }) {
  return (
    <>
      <text x={W / 2} y={36} textAnchor="middle" fontSize={19} fill="var(--fg)">
        {title}
      </text>
      {children}
      {captions.map((line, k) => (
        <text key={k} x={W / 2} y={H - 46 + k * 24} textAnchor="middle" fontSize={TEXT} fill="var(--fg-muted)">
          {line}
        </text>
      ))}
    </>
  )
}

/**
 * The haloalkane-routes Scrolly: six routes to one set of haloalkanes, one drawing per Step.
 * Structures come from the SMILES in haloprep-steps.ts; names are the namer's output.
 */
export function HaloprepRoutes({ step, reducedMotion }: HaloprepRoutesProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const index = Math.min(HALOPREP_STEP_COUNT - 1, Math.max(0, Math.round(step)))
  const [replayCount, setReplayCount] = useState(0)
  const [highlightState, setHighlightState] = useState<{ step: number; role: SpeciesRole | null }>({
    step: index,
    role: null,
  })
  const activeRole = highlightState.step === index ? highlightState.role : null

  const progress = useProgressPlay(`${index}-${replayCount}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive, reducedMotion, 3.2, 0.35)

  const toggleRole = (role: SpeciesRole) => {
    setHighlightState((prev) => ({
      step: index,
      role: prev.step === index && prev.role === role ? null : role,
    }))
  }

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        className={motionStyles.scrollySvg}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={ALT[index]}
        data-step={index}
        data-testid="haloprep-visual"
      >
        <defs>
          <linearGradient id="haloprep-br-fade" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" style={{ stopColor: HALOGEN_TONE.Br, stopOpacity: 1 }} />
            <stop offset="1" style={{ stopColor: HALOGEN_TONE.Br, stopOpacity: 0.04 }} />
          </linearGradient>
        </defs>
        {index === 0 ? (
          <Step1 progress={progress} cycle={cycle} activeRole={activeRole} onToggle={toggleRole} />
        ) : null}
        {index === 1 ? (
          <Step2 progress={progress} cycle={cycle} activeRole={activeRole} onToggle={toggleRole} />
        ) : null}
        {index === 2 ? (
          <Step3 progress={progress} activeRole={activeRole} onToggle={toggleRole} />
        ) : null}
        {index === 3 ? (
          <Step4 progress={progress} activeRole={activeRole} onToggle={toggleRole} />
        ) : null}
        {index === 4 ? (
          <Step5 progress={progress} cycle={cycle} activeRole={activeRole} onToggle={toggleRole} />
        ) : null}
        {index === 5 ? (
          <Step6 progress={progress} cycle={cycle} activeRole={activeRole} onToggle={toggleRole} />
        ) : null}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>Click a structure or toggle a role to focus.</p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            aria-pressed={activeRole === 'reactant'}
            onClick={() => toggleRole('reactant')}
          >
            Reactant
          </button>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            aria-pressed={activeRole === 'product'}
            onClick={() => toggleRole('product')}
          >
            Product
          </button>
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

const ALT = [
  'Butan-1-ol with thionyl chloride gives 1-chlorobutane; SO₂ and HCl escape as gases.',
  'Butane with chlorine in light gives a mixture of 1-chlorobutane and 2-chlorobutane.',
  'But-1-ene with HBr gives 2-bromobutane as the major product (Markovnikov).',
  'But-1-ene with bromine in CCl₄ gives 1,2-dibromobutane; the bromine colour fades.',
  'Finkelstein: 1-bromobutane with NaI in dry acetone gives 1-iodobutane and solid NaBr.',
  'Swarts: 1-bromobutane with AgF gives 1-fluorobutane and solid AgBr.',
]

interface StepProps {
  progress: number
  cycle?: number
  activeRole: SpeciesRole | null
  onToggle: (role: SpeciesRole) => void
}

function Step1({ progress, cycle = 0.35, activeRole, onToggle }: StepProps) {
  const arrowP = segmentProgress(progress, 0.08, 0.56)
  const productP = segmentProgress(progress, 0.45, 0.96)
  const gasP = segmentProgress(progress, 0.55, 1)
  return (
    <Frame
      title="Alcohol and thionyl chloride"
      captions={['SO₂ and HCl leave as gases.', 'The liquid chloroalkane stays behind in the flask.']}
    >
      <Species
        smiles={SPECIES.butanol}
        cx={116}
        cy={240}
        scale={LARGE}
        tag="1° alcohol"
        highlighted={activeRole === 'reactant'}
        dimmed={activeRole === 'product'}
        onSelect={() => onToggle('reactant')}
      />
      <Arrow x1={226} x2={346} y={240} above="SOCl₂" progress={arrowP} />
      <Species
        smiles={SPECIES.chlorobutane}
        cx={464}
        cy={240}
        scale={LARGE}
        reveal={productP}
        dx={lerp(-8, 0, productP)}
        highlighted={activeRole === 'product'}
        dimmed={activeRole === 'reactant'}
        onSelect={() => onToggle('product')}
      />
      <GasTag x={250} y={170} label="SO₂" phase={cycle} reveal={gasP} />
      <GasTag x={338} y={170} label="HCl" phase={(cycle + 0.45) % 1} reveal={gasP} />
    </Frame>
  )
}

function Step2({ progress, cycle = 0.35, activeRole, onToggle }: StepProps) {
  const lightP = segmentProgress(progress, 0.0, 0.32)
  const arrowP = segmentProgress(progress, 0.1, 0.56)
  const prod1P = segmentProgress(progress, 0.42, 0.86)
  const prod2P = segmentProgress(progress, 0.54, 0.98)
  const gasP = segmentProgress(progress, 0.52, 1)
  const rayPulse = 0.65 + 0.35 * SMath.sin(cycle * Math.PI * 2)
  return (
    <Frame
      title="Alkane and chlorine in light"
      captions={['Several isomeric chloroalkanes form, and separating them is laborious.', 'So the usable yield of any single isomer is poor.']}
    >
      <Species
        smiles={SPECIES.butane}
        cx={115}
        cy={200}
        highlighted={activeRole === 'reactant'}
        dimmed={activeRole === 'product'}
        onSelect={() => onToggle('reactant')}
      />
      <g stroke="var(--spec-yellow)" strokeWidth={2.4} strokeLinecap="round" opacity={lightP * rayPulse}>
        <line x1={205} y1={140} x2={200} y2={156} />
        <line x1={230} y1={134} x2={230} y2={152} />
        <line x1={255} y1={140} x2={260} y2={156} />
      </g>
      <Arrow x1={190} x2={285} y={200} above="Cl₂" below="light (hν)" progress={arrowP} />
      <Species
        smiles={SPECIES.chlorobutane}
        cx={435}
        cy={132}
        reveal={prod1P}
        dx={lerp(-8, 0, prod1P)}
        highlighted={activeRole === 'product'}
        dimmed={activeRole === 'reactant'}
        onSelect={() => onToggle('product')}
      />
      <Species
        smiles={SPECIES.chlorobutaneSecondary}
        cx={435}
        cy={282}
        reveal={prod2P}
        dx={lerp(-8, 0, prod2P)}
        highlighted={activeRole === 'product'}
        dimmed={activeRole === 'reactant'}
        onSelect={() => onToggle('product')}
      />
      <GasTag x={235} y={290} label="HCl" phase={cycle} reveal={gasP} />
    </Frame>
  )
}

function Step3({ progress, activeRole, onToggle }: StepProps) {
  const arrowP = segmentProgress(progress, 0.08, 0.56)
  const productP = segmentProgress(progress, 0.45, 0.96)
  return (
    <Frame
      title="Alkene and hydrogen bromide"
      captions={['H goes to the CH₂ end, which already has more hydrogens.', 'Br goes to the second carbon: the major product.']}
    >
      <Species
        smiles={SPECIES.butene}
        cx={116}
        cy={240}
        scale={LARGE}
        highlighted={activeRole === 'reactant'}
        dimmed={activeRole === 'product'}
        onSelect={() => onToggle('reactant')}
      />
      <Arrow x1={226} x2={346} y={240} above="Hδ⁺–Brδ⁻" progress={arrowP} />
      <Species
        smiles={SPECIES.bromobutaneSecondary}
        cx={464}
        cy={240}
        scale={LARGE}
        tag="major (Markovnikov)"
        reveal={productP}
        dx={lerp(-8, 0, productP)}
        highlighted={activeRole === 'product'}
        dimmed={activeRole === 'reactant'}
        onSelect={() => onToggle('product')}
      />
    </Frame>
  )
}

function Step4({ progress, activeRole, onToggle }: StepProps) {
  const arrowP = segmentProgress(progress, 0.08, 0.55)
  const productP = segmentProgress(progress, 0.45, 0.96)
  const fadeW = lerp(42, 120, segmentProgress(progress, 0.25, 0.9))
  return (
    <Frame
      title="Alkene and bromine in solvent"
      captions={['One Br adds to each carbon of the C=C.', 'The reddish-brown colour disappears: a test for a double bond.']}
    >
      <Species
        smiles={SPECIES.butene}
        cx={116}
        cy={240}
        scale={LARGE}
        highlighted={activeRole === 'reactant'}
        dimmed={activeRole === 'product'}
        onSelect={() => onToggle('reactant')}
      />
      <Arrow x1={226} x2={346} y={240} above="Br₂ in CCl₄" progress={arrowP} />
      <rect x={226} y={254} width={fadeW} height={14} rx={7} fill="url(#haloprep-br-fade)" />
      <text x={286} y={290} textAnchor="middle" fontSize={TEXT} fill="var(--fg-muted)" opacity={productP}>
        Br₂ is used up
      </text>
      <Species
        smiles={SPECIES.dibromobutane}
        cx={464}
        cy={240}
        scale={LARGE}
        tag="colourless"
        reveal={productP}
        dx={lerp(-8, 0, productP)}
        highlighted={activeRole === 'product'}
        dimmed={activeRole === 'reactant'}
        onSelect={() => onToggle('product')}
      />
    </Frame>
  )
}

function Step5({ progress, cycle = 0.35, activeRole, onToggle }: StepProps) {
  const arrowP = segmentProgress(progress, 0.08, 0.52)
  const productP = segmentProgress(progress, 0.42, 0.92)
  const settle = segmentProgress(progress, 0.35, 0.96)
  return (
    <Frame
      title="Finkelstein exchange"
      captions={['NaBr is insoluble in dry acetone and settles out.', 'Removing it pulls the reaction forward (Le Chatelier).']}
    >
      <Species
        smiles={SPECIES.bromobutane}
        cx={120}
        cy={150}
        highlighted={activeRole === 'reactant'}
        dimmed={activeRole === 'product'}
        onSelect={() => onToggle('reactant')}
      />
      <Arrow x1={228} x2={318} y={150} above="NaI" below="dry acetone" progress={arrowP} />
      <Species
        smiles={SPECIES.iodobutane}
        cx={425}
        cy={150}
        reveal={productP}
        dx={lerp(-8, 0, productP)}
        highlighted={activeRole === 'product'}
        dimmed={activeRole === 'reactant'}
        onSelect={() => onToggle('product')}
      />
      <Beaker cx={300} cy={335} solidTone="var(--precipitate)" solidLabel="NaBr" settle={settle} phase={cycle} />
    </Frame>
  )
}

function Step6({ progress, cycle = 0.35, activeRole, onToggle }: StepProps) {
  const arrowP = segmentProgress(progress, 0.08, 0.52)
  const productP = segmentProgress(progress, 0.42, 0.92)
  const settle = segmentProgress(progress, 0.35, 0.96)
  return (
    <Frame
      title="Swarts exchange"
      captions={['AgBr is insoluble and stays in the flask.', 'Hg₂F₂, CoF₂ and SbF₃ are also used for this exchange.']}
    >
      <Species
        smiles={SPECIES.bromobutane}
        cx={120}
        cy={150}
        highlighted={activeRole === 'reactant'}
        dimmed={activeRole === 'product'}
        onSelect={() => onToggle('reactant')}
      />
      <Arrow x1={228} x2={318} y={150} above="AgF" progress={arrowP} />
      <Species
        smiles={SPECIES.fluorobutane}
        cx={425}
        cy={150}
        reveal={productP}
        dx={lerp(-8, 0, productP)}
        highlighted={activeRole === 'product'}
        dimmed={activeRole === 'reactant'}
        onSelect={() => onToggle('product')}
      />
      <Beaker cx={300} cy={335} solidTone="var(--agbr-pale-yellow)" solidLabel="AgBr" settle={settle} phase={cycle} />
    </Frame>
  )
}
