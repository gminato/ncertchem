'use client'

import { useRef, useState } from 'react'
import { Button } from '@/components/controls'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/motion'
import { OCTA_VERTS, SQ_CORNERS, project3D } from '@/components/animations/c12-unit5/isomerism/complex-geometry'
import {
  OctahedralComplex,
  SquarePlanarComplex,
  TONE,
  TetrahedralComplex,
  type ChelateArcSpec,
  type LigandStyle,
} from '@/components/animations/c12-unit5/isomerism/ComplexDiagrams'
import {
  LIGAND_SET_CASES,
  NCERT_ISOMER_KINDS,
  casesForGeometry,
  getLigandSetCase,
  getPairExplanations,
  type IsomerSpec,
  type LabGeometry,
  type LigandSetCase,
  type LigandSetId,
} from '@/lib/chem/isomer-lab'
import { SMath } from '@/lib/stable-math'
import type { SimulationProps } from '../registry'
import styles from './isomer-lab.module.css'

const PAIR_EXPLANATIONS = getPairExplanations()

const LIG_X: LigandStyle = { label: 'X', fill: TONE.x }
const LIG_L: LigandStyle = { label: 'L', fill: TONE.l }
const LIG_A: LigandStyle = { label: 'A', fill: TONE.a }
const LIG_B: LigandStyle = { label: 'B', fill: TONE.b }
const LIG_a: LigandStyle = { label: 'a', fill: TONE.x }
const LIG_b: LigandStyle = { label: 'b', fill: TONE.l }
const LIG_N: LigandStyle = { label: 'N', fill: TONE.en }
const LIG_CL: LigandStyle = { label: 'Cl', fill: TONE.x }

const TRIS_CHELATES: readonly ChelateArcSpec[] = [
  { from: 0, to: 2, label: 'en' },
  { from: 3, to: 4, label: 'en' },
  { from: 1, to: 5, label: 'en' },
]

function renderIsomerBody(
  caseId: LigandSetId,
  isomerId: string,
  cx: number,
  cy: number,
  yawDeg: number,
  mirrored: boolean,
  showMirrorPlane: boolean,
  opacity = 1,
) {
  if (caseId === 'sq-mx2l2') {
    const isCis = isomerId === 'cis'
    return (
      <g opacity={opacity}>
        <SquarePlanarComplex
          cx={cx}
          cy={cy}
          radius={48}
          metal="Pt"
          ligands={isCis ? [LIG_X, LIG_X, LIG_L, LIG_L] : [LIG_X, LIG_L, LIG_X, LIG_L]}
          highlightPair={isCis ? [0, 1] : [0, 2]}
          showMirrorPlane={showMirrorPlane}
          fontSize={16}
        />
      </g>
    )
  }

  if (caseId === 'sq-mabxl') {
    const map: Record<string, readonly [LigandStyle, LigandStyle, LigandStyle, LigandStyle]> = {
      'cis-1': [LIG_A, LIG_B, LIG_X, LIG_L],
      'cis-2': [LIG_A, LIG_X, LIG_B, LIG_L],
      trans: [LIG_A, LIG_B, LIG_L, LIG_X],
    }
    return (
      <g opacity={opacity}>
        <SquarePlanarComplex
          cx={cx}
          cy={cy}
          radius={48}
          metal="M"
          ligands={map[isomerId] ?? map['cis-1']}
          highlightPair={[0, 2]}
          showMirrorPlane={showMirrorPlane}
          fontSize={16}
        />
      </g>
    )
  }

  if (caseId === 'tet-mx2l2') {
    return (
      <g opacity={opacity}>
        <TetrahedralComplex
          cx={cx}
          cy={cy}
          radius={62}
          metal="M"
          ligands={[LIG_X, LIG_X, LIG_L, LIG_L]}
          yawDeg={yawDeg}
          pitchDeg={14}
          showAllEdges
          showMirrorPlane={showMirrorPlane}
          fontSize={16}
        />
      </g>
    )
  }

  if (caseId === 'oct-mx2l4') {
    const isCis = isomerId === 'cis'
    return (
      <OctahedralComplex
        cx={cx}
        cy={cy}
        radius={58}
        metal="Co"
        ligands={
          isCis
            ? [LIG_X, LIG_L, LIG_L, LIG_X, LIG_L, LIG_L]
            : [LIG_X, LIG_X, LIG_L, LIG_L, LIG_L, LIG_L]
        }
        highlightPair={isCis ? [0, 3] : [0, 1]}
        mirrored={mirrored}
        yawDeg={yawDeg}
        showMirrorPlane={showMirrorPlane}
        mirrorPlane={isCis ? 'diag-03' : 'yz'}
        opacity={opacity}
        fontSize={16}
      />
    )
  }

  if (caseId === 'oct-mx2ll2') {
    const isCis = isomerId === 'cis'
    return (
      <OctahedralComplex
        cx={cx}
        cy={cy}
        radius={56}
        metal="Pt"
        ligands={
          isCis
            ? [LIG_CL, LIG_N, LIG_N, LIG_CL, LIG_N, LIG_N]
            : [LIG_CL, LIG_CL, LIG_N, LIG_N, LIG_N, LIG_N]
        }
        chelates={
          isCis
            ? [
                { from: 1, to: 2, label: 'en' },
                { from: 4, to: 5, label: 'en' },
              ]
            : [
                { from: 2, to: 3, label: 'en' },
                { from: 4, to: 5, label: 'en' },
              ]
        }
        mirrored={mirrored}
        yawDeg={yawDeg}
        showMirrorPlane={showMirrorPlane}
        opacity={opacity}
        fontSize={16}
      />
    )
  }

  if (caseId === 'oct-ma3b3') {
    const isFac = isomerId === 'fac'
    return (
      <OctahedralComplex
        cx={cx}
        cy={cy}
        radius={58}
        metal="Co"
        ligands={
          isFac
            ? [LIG_a, LIG_b, LIG_a, LIG_a, LIG_b, LIG_b]
            : [LIG_a, LIG_a, LIG_b, LIG_a, LIG_b, LIG_b]
        }
        shadedFace={isFac ? [0, 2, 3] : undefined}
        meridianTriple={isFac ? undefined : [0, 3, 1]}
        mirrored={mirrored}
        yawDeg={yawDeg}
        showMirrorPlane={showMirrorPlane}
        mirrorPlane={isFac ? 'yz' : 'diag-03'}
        opacity={opacity}
        fontSize={16}
      />
    )
  }

  // oct-mll3
  return (
    <OctahedralComplex
      cx={cx}
      cy={cy}
      radius={56}
      metal="Co"
      ligands={[LIG_N, LIG_N, LIG_N, LIG_N, LIG_N, LIG_N]}
      chelates={TRIS_CHELATES}
      mirrored={mirrored}
      yawDeg={yawDeg}
      showMirrorPlane={showMirrorPlane}
      opacity={opacity}
      fontSize={16}
    />
  )
}

/** Curved swap arc & moving ligand overlay during arrangement transitions. */
function ArrangementSwapOverlay({
  caseId,
  isomerId,
  yawDeg,
  play,
  reducedMotion,
}: {
  caseId: LigandSetId
  isomerId: string
  yawDeg: number
  play: number
  reducedMotion: boolean
}) {
  if (reducedMotion) return null
  const swapT = smooth01(segmentProgress(play, 0.1, 0.88))
  if (swapT <= 0.02 || swapT >= 0.98) return null

  const cx = 130
  const cy = 106

  if (caseId === 'sq-mx2l2' && isomerId === 'trans') {
    const p1 = { x: cx + SQ_CORNERS[1].dx * 48, y: cy + SQ_CORNERS[1].dy * 48 }
    const p2 = { x: cx + SQ_CORNERS[2].dx * 48, y: cy + SQ_CORNERS[2].dy * 48 }
    const ctrl = { x: cx + 82, y: cy }
    const posX = quadPoint(p1, ctrl, p2, swapT)
    const posL = quadPoint(p2, { x: cx + 22, y: cy }, p1, swapT)
    return (
      <g>
        <path
          d={`M ${p1.x} ${p1.y} Q ${ctrl.x} ${ctrl.y} ${p2.x} ${p2.y}`}
          fill="none"
          stroke={TONE.x}
          strokeWidth={2}
          strokeDasharray="4 3"
        />
        <circle cx={posX.x} cy={posX.y} r={13} fill={TONE.x} stroke={TONE.surface} strokeWidth={2} />
        <text x={posX.x} y={posX.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--accent-fg)">
          X
        </text>
        <circle cx={posL.x} cy={posL.y} r={13} fill={TONE.l} stroke={TONE.surface} strokeWidth={2} />
        <text x={posL.x} y={posL.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--accent-fg)">
          L
        </text>
      </g>
    )
  }

  if (caseId === 'sq-mabxl' && (isomerId === 'cis-2' || isomerId === 'trans')) {
    const fromIdx = isomerId === 'cis-2' ? 1 : 2
    const toIdx = isomerId === 'cis-2' ? 2 : 3
    const p0 = { x: cx + SQ_CORNERS[fromIdx].dx * 48, y: cy + SQ_CORNERS[fromIdx].dy * 48 }
    const p2 = { x: cx + SQ_CORNERS[toIdx].dx * 48, y: cy + SQ_CORNERS[toIdx].dy * 48 }
    const ctrl = isomerId === 'cis-2' ? { x: cx + 80, y: cy } : { x: cx, y: cy + 80 }
    const pos = quadPoint(p0, ctrl, p2, swapT)
    const lig = isomerId === 'cis-2' ? LIG_B : LIG_X
    return (
      <g>
        <path
          d={`M ${p0.x} ${p0.y} Q ${ctrl.x} ${ctrl.y} ${p2.x} ${p2.y}`}
          fill="none"
          stroke={lig.fill}
          strokeWidth={2}
          strokeDasharray="4 3"
        />
        <circle cx={pos.x} cy={pos.y} r={13} fill={lig.fill} stroke={TONE.surface} strokeWidth={2} />
        <text x={pos.x} y={pos.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--accent-fg)">
          {lig.label}
        </text>
      </g>
    )
  }

  if ((caseId === 'oct-mx2l4' || caseId === 'oct-mx2ll2') && isomerId === 'trans') {
    const pV3 = project3D(OCTA_VERTS[3], cx, cy, 58, yawDeg, 16)
    const pV1 = project3D(OCTA_VERTS[1], cx, cy, 58, yawDeg, 16)
    const ctrl = { x: Math.min(238, pV3.x + 26), y: (pV3.y + pV1.y) / 2 + 10 }
    const pos = quadPoint(pV3, ctrl, pV1, swapT)
    const tone = caseId === 'oct-mx2ll2' ? TONE.x : TONE.x
    const label = caseId === 'oct-mx2ll2' ? 'Cl' : 'X'
    return (
      <g>
        <path
          d={`M ${pV3.x.toFixed(1)} ${pV3.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${pV1.x.toFixed(1)} ${pV1.y.toFixed(1)}`}
          fill="none"
          stroke={tone}
          strokeWidth={2}
          strokeDasharray="4 3"
        />
        <circle cx={pos.x} cy={pos.y} r={12} fill={tone} stroke={TONE.surface} strokeWidth={2} />
        <text x={pos.x} y={pos.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--accent-fg)">
          {label}
        </text>
      </g>
    )
  }

  if (caseId === 'oct-ma3b3' && isomerId === 'mer') {
    const pV2 = project3D(OCTA_VERTS[2], cx, cy, 58, yawDeg, 16)
    const pV1 = project3D(OCTA_VERTS[1], cx, cy, 58, yawDeg, 16)
    const ctrl = { x: Math.max(22, pV2.x - 16), y: Math.min(188, pV1.y + 12) }
    const pos = quadPoint(pV2, ctrl, pV1, swapT)
    return (
      <g>
        <path
          d={`M ${pV2.x.toFixed(1)} ${pV2.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${pV1.x.toFixed(1)} ${pV1.y.toFixed(1)}`}
          fill="none"
          stroke={TONE.x}
          strokeWidth={2}
          strokeDasharray="4 3"
        />
        <circle cx={pos.x} cy={pos.y} r={12} fill={TONE.x} stroke={TONE.surface} strokeWidth={2} />
        <text x={pos.x} y={pos.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--accent-fg)">
          a
        </text>
      </g>
    )
  }

  return null
}

function IsomerDrawing({
  labCase,
  isomer,
  showMirror,
  yawDeg,
  play,
  cycle,
  reducedMotion,
}: {
  labCase: LigandSetCase
  isomer: IsomerSpec
  showMirror: boolean
  yawDeg: number
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)
  const enterOpacity = reducedMotion ? 1 : 0.35 + 0.65 * smooth01(segmentProgress(play, 0, 0.5))

  if (showMirror && isomer.chiral) {
    const glideT = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.12, 0.84))
    const ghostX = lerp(102, 318, glideT)
    const ghostFade = 1 - smooth01(segmentProgress(play, 0.82, 0.96))
    const showGhost = !reducedMotion && play > 0.1 && play < 0.96

    return (
      <svg
        className={styles.scene}
        viewBox="0 0 420 220"
        role="img"
        aria-label={`${isomer.label} isomer of ${labCase.formula} with its non-superimposable mirror image (d and l)`}
      >
        {renderIsomerBody(labCase.id, isomer.id, 102, 104, yawDeg, false, false, enterOpacity)}
        <text x={102} y={206} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
          d (original)
        </text>
        <line
          x1={210}
          y1={16}
          x2={210}
          y2={204}
          stroke={TONE.accent}
          strokeWidth={2.2}
          strokeDasharray="6 5"
          opacity={reducedMotion ? 1 : 0.6 + 0.4 * pulse}
        />
        {renderIsomerBody(labCase.id, isomer.id, 318, 104, yawDeg, true, false, enterOpacity)}
        {showGhost && (
          <>
            <line x1={154} y1={104} x2={264} y2={104} stroke={TONE.enMismatch} strokeWidth={2} strokeDasharray="4 4" opacity={0.75 * ghostFade} />
            {renderIsomerBody(labCase.id, isomer.id, ghostX, 104, yawDeg, false, false, 0.58 * ghostFade)}
          </>
        )}
        <text x={318} y={206} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
          l (mirror image)
        </text>
      </svg>
    )
  }

  return (
    <svg
      className={styles.scene}
      viewBox="0 0 260 210"
      role="img"
      aria-label={`${isomer.label} arrangement of ${labCase.formula}${showMirror ? ', achiral with symmetry mirror plane' : ''}`}
    >
      {renderIsomerBody(
        labCase.id,
        isomer.id,
        130,
        106,
        yawDeg,
        false,
        showMirror && !isomer.chiral,
        enterOpacity,
      )}
      {!showMirror && (
        <ArrangementSwapOverlay
          caseId={labCase.id}
          isomerId={isomer.id}
          yawDeg={yawDeg}
          play={play}
          reducedMotion={reducedMotion}
        />
      )}
    </svg>
  )
}

function pairSwapCueText(kind: string, revealed: boolean): string {
  if (kind === 'linkage') {
    return revealed ? 'O-bound (-ONO) ↔ N-bound (-NO₂)' : 'Compare donor atom bound to Co'
  }
  if (kind === 'coordination') {
    return revealed ? 'NH₃ and CN⁻ swap across Co and Cr' : 'Compare ligands around Co and Cr'
  }
  if (kind === 'ionisation') {
    return revealed ? 'Ligand ↔ counter ion cross [ ]' : 'Compare ions inside vs outside [ ]'
  }
  if (kind === 'solvate') {
    return revealed ? 'Sphere H₂O ↔ counter Cl⁻' : 'Compare H₂O inside [ ] vs lattice'
  }
  if (kind === 'optical') {
    return revealed ? 'd ↔ l mirror-image pair' : 'Compare mirror-image handedness'
  }
  return revealed ? 'Spatial placement (90° / 180°)' : 'Compare 3D ligand placement'
}

function PairSwapCue({
  kind,
  revealed,
  focusSide,
  play,
  cycle,
  reducedMotion,
}: {
  kind: string
  revealed: boolean
  focusSide: 'a' | 'b'
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const t = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.1, 0.88))
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)
  const forward = quadPoint({ x: 118, y: 44 }, { x: 260, y: 12 }, { x: 402, y: 44 }, t)
  const backward = quadPoint({ x: 402, y: 60 }, { x: 260, y: 86 }, { x: 118, y: 60 }, t)
  const cue = pairSwapCueText(kind, revealed)

  return (
    <svg
      className={styles.pairCueSvg}
      viewBox="0 0 520 96"
      role="img"
      aria-label={`Visual swap cue comparing Isomer A and Isomer B: ${cue}`}
    >
      <rect
        x={12}
        y={24}
        width={108}
        height={48}
        rx={10}
        fill={focusSide === 'a' ? 'var(--accent-soft)' : 'var(--surface-raised)'}
        stroke={focusSide === 'a' ? TONE.accent : TONE.guide}
        strokeWidth={focusSide === 'a' ? 2 : 1.4}
      />
      <text x={66} y={54} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
        Isomer A
      </text>

      <rect
        x={400}
        y={24}
        width={108}
        height={48}
        rx={10}
        fill={focusSide === 'b' ? 'var(--accent-soft)' : 'var(--surface-raised)'}
        stroke={focusSide === 'b' ? TONE.accent : TONE.guide}
        strokeWidth={focusSide === 'b' ? 2 : 1.4}
      />
      <text x={454} y={54} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
        Isomer B
      </text>

      <path
        d="M 124 42 Q 260 12 396 42"
        fill="none"
        stroke={TONE.accent}
        strokeWidth={2}
        strokeDasharray="5 4"
        opacity={0.6 + 0.35 * pulse}
      />
      <path
        d="M 396 58 Q 260 86 124 58"
        fill="none"
        stroke={TONE.b}
        strokeWidth={2}
        strokeDasharray="5 4"
        opacity={0.6 + 0.35 * pulse}
      />

      {!reducedMotion && t > 0.04 && t < 0.96 && (
        <>
          <circle cx={forward.x} cy={forward.y} r={5.5} fill={TONE.accent} />
          <circle cx={backward.x} cy={backward.y} r={5.5} fill={TONE.b} />
        </>
      )}

      <text x={260} y={54} textAnchor="middle" fontSize={16} fontWeight={600} fill={TONE.fg}>
        {cue}
      </text>
    </svg>
  )
}

export function IsomerLab({ reducedMotion = false }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [mode, setMode] = useState<'builder' | 'pairs'>('builder')
  const [geometry, setGeometry] = useState<LabGeometry>('square planar')
  const [ligandSetId, setLigandSetId] = useState<LigandSetId>('sq-mx2l2')
  const [showMirror, setShowMirror] = useState(false)
  const [yawDeg, setYawDeg] = useState(22)
  const [replayTick, setReplayTick] = useState(0)

  // Pair classifier mode state
  const [pairIdx, setPairIdx] = useState(0)
  const [pickedKind, setPickedKind] = useState<string | null>(null)
  const [pairFocus, setPairFocus] = useState<'a' | 'b'>('a')
  const [pairReplayTick, setPairReplayTick] = useState(0)

  const availableCases = casesForGeometry(geometry)
  const activeCase = getLigandSetCase(ligandSetId)
  const activePair = PAIR_EXPLANATIONS[pairIdx] ?? PAIR_EXPLANATIONS[0]

  const playBuilder = useProgressPlay(
    `${geometry}-${ligandSetId}-${showMirror}-${replayTick}`,
    reducedMotion,
    1.15,
  )
  const playPair = useProgressPlay(`pair-${pairIdx}-${pairReplayTick}`, reducedMotion, 0.95)
  const tweenedYaw = useTween({ yaw: yawDeg }, reducedMotion, 0.35, 'power2.out')
  const liveYaw = reducedMotion ? yawDeg : tweenedYaw.yaw
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)

  const handleGeometryChange = (nextGeo: LabGeometry) => {
    setGeometry(nextGeo)
    const nextCases = casesForGeometry(nextGeo)
    if (nextCases.length > 0) {
      setLigandSetId(nextCases[0].id)
    }
  }

  const handleLigandSetChange = (nextId: LigandSetId) => {
    setLigandSetId(nextId)
    const found = getLigandSetCase(nextId)
    setGeometry(found.geometry)
  }

  const handleSelectPair = (nextIdx: number) => {
    const wrapped = (nextIdx + PAIR_EXPLANATIONS.length) % PAIR_EXPLANATIONS.length
    setPairIdx(wrapped)
    setPickedKind(null)
    setPairFocus('a')
  }

  const isCorrect = pickedKind !== null && pickedKind === activePair.pair.kind

  const liveSummary =
    mode === 'builder'
      ? `${activeCase.geometry} ${activeCase.formula}: ${activeCase.geometricIsomerCount} geometrical arrangement${activeCase.geometricIsomerCount === 1 ? '' : 's'}. Mirror check ${showMirror ? 'on' : 'off'}. ${activeCase.note}`
      : `Pair ${pairIdx + 1} of ${PAIR_EXPLANATIONS.length}: ${activePair.pair.a} and ${activePair.pair.b}.${
          pickedKind
            ? isCorrect
              ? ` Correct: ${activePair.kindInfo.name} (${activePair.kindInfo.section}). ${activePair.whatChanged}`
              : ` Selected ${pickedKind}. Try again.`
            : ''
        }`

  return (
    <div ref={rootRef} className={styles.sim}>
      <div className={styles.modeBar} role="tablist" aria-label="Isomer Lab mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'builder'}
          className={`${styles.modeBtn} ${mode === 'builder' ? styles.modeBtnActive : ''}`}
          onClick={() => setMode('builder')}
        >
          Isomer Builder
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'pairs'}
          className={`${styles.modeBtn} ${mode === 'pairs' ? styles.modeBtnActive : ''}`}
          onClick={() => setMode('pairs')}
        >
          NCERT Pair Classifier (10 pairs)
        </button>
      </div>

      {mode === 'builder' ? (
        <>
          <div className={styles.controls}>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Geometry</span>
              <select
                className={styles.select}
                aria-label="Geometry"
                value={geometry}
                onChange={(e) => handleGeometryChange(e.target.value as LabGeometry)}
              >
                <option value="square planar">Square planar (CN 4)</option>
                <option value="octahedral">Octahedral (CN 6)</option>
                <option value="tetrahedral">Tetrahedral (CN 4)</option>
              </select>
            </label>

            <label className={styles.field}>
              <span className={styles.fieldLabel}>Ligand set</span>
              <select
                className={styles.select}
                aria-label="Ligand set"
                value={ligandSetId}
                onChange={(e) => handleLigandSetChange(e.target.value as LigandSetId)}
              >
                {availableCases.map((c) => (
                  <option key={c.id} value={c.id}>
                    {`${c.formula} (${c.exampleFormula})`}
                  </option>
                ))}
              </select>
            </label>

            <div className={styles.field}>
              <span className={styles.fieldLabel}>Chirality test</span>
              <button
                type="button"
                aria-pressed={showMirror}
                className={`${styles.toggleBtn} ${showMirror ? styles.toggleBtnActive : ''}`}
                onClick={() => setShowMirror((v) => !v)}
              >
                {showMirror ? 'Mirror image: ON' : 'Show mirror image'}
              </button>
            </div>
          </div>

          {geometry !== 'square planar' && (
            <label className={styles.sliderRow}>
              <span className={styles.fieldLabel}>{`3D view angle: ${yawDeg} deg`}</span>
              <input
                type="range"
                className={styles.slider}
                aria-label="3D view angle"
                min={0}
                max={360}
                step={2}
                value={yawDeg}
                onChange={(e) => setYawDeg(Number(e.target.value))}
              />
            </label>
          )}

          <div className={styles.summaryBar}>
            <div>
              <h3 className={styles.summaryTitle}>{`${activeCase.formula} (${activeCase.exampleFormula})`}</h3>
              <p className={styles.note}>{activeCase.note}</p>
            </div>
            <div className={styles.summaryActions}>
              <span className={styles.countBadge}>
                {activeCase.geometricIsomerCount === 1
                  ? '1 arrangement (no cis/trans)'
                  : `${activeCase.geometricIsomerCount} geometrical isomers`}
              </span>
              <Button variant="secondary" onClick={() => setReplayTick((t) => t + 1)}>
                Replay arrangement
              </Button>
            </div>
          </div>

          <div className={showMirror ? styles.gridSingle : styles.grid}>
            {activeCase.isomers.map((iso) => (
              <article key={iso.id} className={styles.card}>
                <div className={styles.cardHead}>
                  <h4 className={styles.cardTitle}>{iso.label}</h4>
                  {showMirror && (
                    <span className={iso.chiral ? styles.badgeChiral : styles.badgeAchiral}>
                      {iso.chiral ? 'Chiral: not superimposable' : 'Achiral: superimposable'}
                    </span>
                  )}
                </div>
                <IsomerDrawing
                  labCase={activeCase}
                  isomer={iso}
                  showMirror={showMirror}
                  yawDeg={liveYaw}
                  play={playBuilder}
                  cycle={cycle}
                  reducedMotion={reducedMotion}
                />
                <p className={styles.cardSub}>
                  {showMirror && !iso.chiral && iso.achiralReason ? iso.achiralReason : iso.subtitle}
                </p>
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className={styles.pairStage}>
          <div className={styles.pairNav}>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>NCERT isomer pair</span>
              <select
                className={styles.select}
                aria-label="NCERT isomer pair"
                value={pairIdx}
                onChange={(e) => handleSelectPair(Number(e.target.value))}
              >
                {PAIR_EXPLANATIONS.map((p) => (
                  <option key={p.index} value={p.index}>
                    {`Pair ${p.index + 1}: ${p.pair.a} / ${p.pair.b}`}
                  </option>
                ))}
              </select>
            </label>
            <div className={styles.navGroup}>
              <button type="button" className={styles.navBtn} onClick={() => handleSelectPair(pairIdx - 1)}>
                Previous
              </button>
              <button type="button" className={styles.navBtn} onClick={() => handleSelectPair(pairIdx + 1)}>
                Next
              </button>
              <Button variant="secondary" onClick={() => setPairReplayTick((t) => t + 1)}>
                Replay swap cue
              </Button>
            </div>
          </div>

          <div className={styles.pairCards}>
            <button
              type="button"
              className={`${styles.formulaBox} ${pairFocus === 'a' ? styles.formulaBoxActive : ''}`}
              onClick={() => {
                setPairFocus('a')
                setPairReplayTick((t) => t + 1)
              }}
            >
              <span className={styles.fieldLabel}>Isomer A</span>
              <p className={styles.formulaText}>{activePair.pair.a}</p>
              {activePair.colourHint && (
                <div className={styles.swatchRow}>
                  <span className={styles.swatch} style={{ background: activePair.colourHint.aTone }} />
                  <span>{activePair.colourHint.aLabel}</span>
                </div>
              )}
            </button>
            <button
              type="button"
              className={`${styles.formulaBox} ${pairFocus === 'b' ? styles.formulaBoxActive : ''}`}
              onClick={() => {
                setPairFocus('b')
                setPairReplayTick((t) => t + 1)
              }}
            >
              <span className={styles.fieldLabel}>Isomer B</span>
              <p className={styles.formulaText}>{activePair.pair.b}</p>
              {activePair.colourHint && (
                <div className={styles.swatchRow}>
                  <span className={styles.swatch} style={{ background: activePair.colourHint.bTone }} />
                  <span>{activePair.colourHint.bLabel}</span>
                </div>
              )}
            </button>
          </div>

          <div className={styles.pairCueWrap}>
            <PairSwapCue
              kind={activePair.pair.kind}
              revealed={isCorrect}
              focusSide={pairFocus}
              play={playPair}
              cycle={cycle}
              reducedMotion={reducedMotion}
            />
          </div>

          <p className={styles.note}>
            {`Which of the six NCERT isomerism kinds does this pair illustrate?${activePair.pair.figure ? ` (${activePair.pair.figure})` : ''}`}
          </p>

          <div className={styles.kindGrid}>
            {NCERT_ISOMER_KINDS.map((k) => {
              const selected = pickedKind === k.id
              const btnClass = [
                styles.kindBtn,
                selected && isCorrect ? styles.kindBtnCorrect : '',
                selected && !isCorrect ? styles.kindBtnWrong : '',
              ]
                .filter(Boolean)
                .join(' ')
              return (
                <button key={k.id} type="button" className={btnClass} onClick={() => setPickedKind(k.id)}>
                  {`${k.name.replace(' isomerism', '')} (${k.section})`}
                </button>
              )
            })}
          </div>

          {pickedKind && (
            <div className={`${styles.feedback} ${isCorrect ? styles.feedbackGood : styles.feedbackTry}`}>
              <p className={styles.feedbackTitle}>
                {isCorrect
                  ? `Correct: ${activePair.kindInfo.name} (${activePair.kindInfo.family === 'stereo' ? 'Stereoisomerism' : 'Structural isomerism'}, Section ${activePair.kindInfo.section})`
                  : 'Not quite. Look closely at what changed between Isomer A and Isomer B.'}
              </p>
              <p className={styles.feedbackBody}>
                {isCorrect
                  ? activePair.whatChanged
                  : 'Check whether the bonds themselves changed (structural) or only the 3D arrangement / mirror-image handedness (stereoisomerism).'}
              </p>
            </div>
          )}
        </div>
      )}

      <p className={styles.srOnly} aria-live="polite">
        {liveSummary}
      </p>
    </div>
  )
}
