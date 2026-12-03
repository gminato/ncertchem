'use client'

import { useState, type ReactNode } from 'react'
import { Button, Segmented, Toggle } from '@/components/controls'
import type { SimulationProps } from '@/components/simulation/registry'
import { Sup } from '@/components/animations/c12-unit1/ChemSvg'
import {
  clamp01,
  segmentProgress,
  smooth01,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/motion'
import { SkeletalFormula } from '@/components/organic'
import { HALOGEN_TONE, ROLE_TONE, StereoCentre, type Halogen, type StereoGroup } from '@/components/vocab/organic6'
import {
  STEREO_MOLECULES,
  outcomeFor,
  stereoModel,
  superpositionVerdict,
  type StereoMechanism,
  type StereoMolecule,
} from '@/lib/chem/stereo-outcomes'
import { SMath } from '@/lib/stable-math'
import styles from './stereo-outcomes.module.css'

const ZOOM = 1.18

const MOLECULE_OPTIONS = STEREO_MOLECULES.map((m) => ({ value: m.id, label: m.label }))

const MECHANISM_OPTIONS = [
  { value: 'SN2', label: <>S<span className={styles.sub}>N</span>2</> },
  { value: 'SN1', label: <>S<span className={styles.sub}>N</span>1</> },
] as const

/** Enlarges one stereocentre drawing (560 units wide, fixed by the component) so it fills the panel. */
function Enlarged({ y = 0, children }: { y?: number; children: ReactNode }) {
  const cy = 170 + y
  return <g transform={`translate(280 ${cy}) scale(${ZOOM}) translate(-280 ${-cy})`}>{children}</g>
}

function armGroups(molecule: StereoMolecule): [StereoGroup, StereoGroup, StereoGroup] {
  const [a, b, c] = molecule.arms
  return [{ label: a }, { label: b }, { label: c }]
}

function dialArcPath(cx: number, cy: number, r: number, deg: number): string {
  const a0 = -Math.PI / 2
  const a1 = a0 + (deg * Math.PI) / 180
  const p0 = { x: cx + r * SMath.cos(a0), y: cy + r * SMath.sin(a0) }
  const p1 = { x: cx + r * SMath.cos(a1), y: cy + r * SMath.sin(a1) }
  const sweep = deg >= 0 ? 1 : 0
  return `M${p0.x.toFixed(2)} ${p0.y.toFixed(2)} A${r} ${r} 0 0 ${sweep} ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`
}

function PolarimeterDial({
  chiral,
  active,
  mirror,
  reducedMotion,
}: {
  chiral: boolean
  active: StereoMechanism | null
  mirror: boolean
  reducedMotion: boolean
}) {
  const targetNeedle = !chiral || active === 'SN1' ? 0 : mirror ? -28 : 28
  const tweened = useTween({ needle: targetNeedle }, reducedMotion, 0.7, 'power2.inOut')
  const cx = 86
  const cy = 62
  const r = 38

  const title = !chiral
    ? 'Polarimeter dial: 0° (achiral)'
    : active === 'SN1'
      ? 'Polarimeter dial: 0° (racemic 50 : 50)'
      : mirror
        ? 'Polarimeter dial: (−) opposite sign'
        : 'Polarimeter dial: (+) rotates'

  const subtitle = !chiral
    ? 'No stereocentre — plane of light is unchanged'
    : active === 'SN1'
      ? 'Equal (+) and (−) mirror-image products cancel'
      : mirror
        ? 'Mirror image turns the plane by an equal angle, opposite sign'
        : 'Single inverted product rotates plane-polarised light'

  return (
    <svg
      className={styles.scene}
      viewBox="0 0 560 118"
      role="img"
      aria-label={title}
    >
      <circle cx={cx} cy={cy} r={r} fill="var(--surface)" stroke="var(--border-strong)" strokeWidth={1.8} />
      <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke="var(--fg-subtle)" strokeWidth={1.2} strokeDasharray="4 4" />
      <text x={cx} y={18} textAnchor="middle" fontSize={14} fill="var(--fg-muted)">
        0°
      </text>
      <text x={cx - r - 10} y={36} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg-muted)">
        −
      </text>
      <text x={cx + r + 10} y={36} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg-muted)">
        +
      </text>
      {Math.abs(tweened.needle) > 0.8 && (
        <path d={dialArcPath(cx, cy, r - 8, tweened.needle)} fill="none" stroke="var(--dipole)" strokeWidth={2.4} />
      )}
      <g transform={`rotate(${tweened.needle} ${cx} ${cy})`}>
        <line x1={cx} y1={cy + 20} x2={cx} y2={cy - r + 6} stroke="var(--e-arrow)" strokeWidth={3} strokeLinecap="round" />
        <polygon
          points={`${cx},${cy - r + 2} ${cx - 5},${cy - r + 12} ${cx + 5},${cy - r + 12}`}
          fill="var(--e-arrow)"
        />
      </g>
      <circle cx={cx} cy={cy} r={4} fill="var(--fg)" />

      <text x={160} y={52} fontSize={16} fontWeight={600} fill="var(--fg)">
        {title}
      </text>
      <text x={160} y={78} fontSize={15} fill="var(--fg-muted)">
        {subtitle}
      </text>
    </svg>
  )
}

export function StereoOutcomes({ reducedMotion = false }: SimulationProps) {
  const [id, setId] = useState<StereoMolecule['id']>('chloropentane')
  const [mechanism, setMechanism] = useState<StereoMechanism>('SN2')
  const [mirror, setMirror] = useState(false)
  const [replayTick, setReplayTick] = useState(0)

  const model = stereoModel(id)
  const { molecule } = model
  const halogen: Halogen = molecule.halogen
  const offered = molecule.mechanisms
  const active: StereoMechanism | null = model.chiral ? (offered.includes(mechanism) ? mechanism : offered[0]) : null

  const play = useProgressPlay(`${id}-${active ?? 'achiral'}-${mirror}-${replayTick}`, reducedMotion, 1.25)

  const arms = armGroups(molecule)
  const reactantGroup: StereoGroup = { label: halogen, tone: HALOGEN_TONE[halogen] }

  const outcome = active ? outcomeFor(id, active) : null
  const verdict = superpositionVerdict(id)

  const summary = !model.chiral
    ? `${molecule.label} (${model.formulaUnicode}) has no stereocentre, so there is no mechanism to compare. Polarimeter: zero.`
    : active === 'SN2'
      ? `${molecule.label} (${model.formulaUnicode}), SN2 with hydroxide: one product, ${model.product.name} (${model.product.formulaUnicode}), with the OH on the side opposite the halogen. Polarimeter: ${outcome?.polarimeter}.`
      : active === 'SN1'
        ? `${molecule.label} (${model.formulaUnicode}), SN1 with hydroxide: a planar carbocation is attacked from both faces, giving ${model.product.name} as a 50 : 50 mixture of two mirror images. Polarimeter: zero.`
        : ''

  const mirrorNote = mirror && model.chiral ? ' Mirror image of the reactant: the polarimeter reads rotates, equal angle, opposite sign.' : ''

  // SN2 animated inversion parameters
  const sn2Invert = reducedMotion ? 1 : smooth01(play)
  const sn2InBond = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.2, 0.95))
  const sn2OutBond = reducedMotion ? 0 : clamp01(1 - play * 1.55)
  const sn2ShowTS = !reducedMotion && Math.abs(sn2Invert - 0.5) < 0.14

  // SN1 animated racemisation fork parameters
  const forkT = reducedMotion ? 1 : smooth01(segmentProgress(play, 0, 0.55))
  const prodTopOpacity = reducedMotion ? 1 : 0.22 + 0.78 * smooth01(segmentProgress(play, 0.25, 0.9))
  const prodBotOpacity = reducedMotion ? 1 : 0.22 + 0.78 * smooth01(segmentProgress(play, 0.38, 1))

  return (
    <div className={styles.sim}>
      <div className={styles.controls}>
        <Segmented label="Molecule" options={MOLECULE_OPTIONS} value={id} onChange={(v) => { setId(v); setMirror(false) }} />
        <div className={styles.choices}>
          {active && offered.length > 1 ? (
            <Segmented label="Mechanism" options={MECHANISM_OPTIONS} value={active} onChange={setMechanism} />
          ) : null}
          <Toggle label="Show the mirror image" checked={mirror} onChange={setMirror} />
          <Button variant="secondary" onClick={() => setReplayTick((t) => t + 1)}>
            Replay mechanism
          </Button>
        </div>
        {active && offered.length === 1 ? (
          <p className={styles.note}>Only SN1 is shown for this halide: the carbocation is benzylic, so it is planar and stabilised by the ring.</p>
        ) : null}
      </div>

      <div className={styles.stage}>
        <svg className={styles.scene} viewBox="0 0 560 220" role="img" aria-label={`Skeletal formula of ${molecule.label}`}>
          <SkeletalFormula graph={model.graph} x={280} y={110} scale={44} highlightAtoms={model.stereoAtoms} />
        </svg>

        <svg className={styles.scene} viewBox="62 0 460 290" role="img" aria-label={`Stereocentre of ${molecule.label}${mirror ? ', mirror image' : ''}`}>
          <Enlarged>
            <StereoCentre umbrella={arms} leaving={reactantGroup} mirror={mirror} />
          </Enlarged>
        </svg>

        {outcome && active === 'SN2' ? (
          <svg className={styles.scene} viewBox="62 -16 460 310" role="img" aria-label={`SN2 product of ${molecule.label}: the OH sits on the side opposite the halogen`}>
            {sn2ShowTS && (
              <text x={292} y={14} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--accent)">
                ‡ transition state
              </text>
            )}
            <Enlarged>
              <StereoCentre
                umbrella={arms}
                incoming={{
                  label: sn2Invert > 0.85 ? 'OH' : <>HO<Sup>δ−</Sup></>,
                  tone: sn2Invert > 0.85 ? undefined : ROLE_TONE.nucleophile,
                  bondOrder: sn2InBond,
                }}
                leaving={sn2OutBond > 0.05 ? { ...reactantGroup, bondOrder: sn2OutBond } : undefined}
                invert={sn2Invert}
              />
            </Enlarged>
          </svg>
        ) : null}

        {outcome && active === 'SN1' ? (
          <svg className={styles.scene} viewBox="20 -36 520 666" role="img" aria-label={`SN1 on ${molecule.label}: the two mirror-image products in equal amounts`}>
            <text x={280} y={-12} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
              planar carbocation → 50 : 50 attack from both faces
            </text>
            <g opacity={forkT} stroke={ROLE_TONE.nucleophile} strokeWidth={2.2} fill="none">
              <path d="M 240 0 L 74 28" strokeLinecap="round" />
              <path d="M 320 0 L 42 28 L 42 396 L 68 396" strokeLinecap="round" strokeDasharray="5 4" />
            </g>
            <g opacity={prodTopOpacity}>
              <text x={74} y={62} fontSize={16} fontWeight={600} fill={ROLE_TONE.nucleophile}>
                50%
              </text>
              <Enlarged>
                <StereoCentre umbrella={arms} incoming={{ label: 'OH' }} />
              </Enlarged>
            </g>
            <g opacity={prodBotOpacity}>
              <text x={74} y={402} fontSize={16} fontWeight={600} fill={ROLE_TONE.nucleophile}>
                50%
              </text>
              <Enlarged y={340}>
                <StereoCentre y={340} umbrella={arms} incoming={{ label: 'OH' }} mirror />
              </Enlarged>
            </g>
          </svg>
        ) : null}

        <PolarimeterDial
          chiral={model.chiral}
          active={active}
          mirror={mirror}
          reducedMotion={reducedMotion}
        />
      </div>

      <div className={styles.readout}>
        <p className={styles.verdict}>{verdict}</p>
        <p className={styles.summary} aria-live="polite">{summary}{mirrorNote}</p>
      </div>
    </div>
  )
}
