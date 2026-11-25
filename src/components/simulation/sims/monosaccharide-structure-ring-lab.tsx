'use client'

import { useMemo, useState } from 'react'
import { Segmented, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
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
} from '@/components/animations/c12-unit10/s1-shared/CarbohydratePrimitives'
import {
  LAB_FORM_OPTIONS,
  LAB_SUGAR_OPTIONS,
  LAB_TEMP_OPTIONS,
  REAGENT_SUBSTRATE_OPTIONS,
  REAGENT_TEST_OPTIONS,
  evaluateCyclicState,
  evaluateReagentTest,
  type CrystalTempId,
  type CyclicFormId,
  type LabMode,
  type ReagentEvaluation,
  type ReagentSubstrateId,
  type ReagentTestId,
  type SugarId,
} from '@/lib/chem/c12-u10-s1-monosaccharide-lab'
import styles from './monosaccharide-structure-ring-lab.module.css'

const W = 600
const H = 440

function GlyceraldehydeStage({
  referenceTarget,
  showNumbering,
}: {
  referenceTarget: 'glucose' | 'fructose'
  showNumbering: boolean
}) {
  const isGlucose = referenceTarget === 'glucose'
  const hexRows = isGlucose
    ? [
        { c: '2', left: 'H', right: 'OH' },
        { c: '3', left: 'HO', right: 'H' },
        { c: '4', left: 'H', right: 'OH' },
        { c: '5', left: 'H', right: 'OH' },
      ]
    : [
        { c: '3', left: 'HO', right: 'H' },
        { c: '4', left: 'H', right: 'OH' },
        { c: '5', left: 'H', right: 'OH' },
      ]

  const y0 = isGlucose ? 132 : 164
  const dy = 38

  return (
    <g>
      <BioHeader title="D/L Configuration vs Optical Rotation (+)/(−)" badge="C-5 Rule" width={W} />

      {/* Top left: D-(+)-Glyceraldehyde */}
      <rect x={18} y={60} width={236} height={144} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.success} strokeWidth={1.7} />
      <text x={136} y={82} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        D-(+)-Glyceraldehyde
      </text>
      <text x={136} y={108} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CHO
      </text>
      <line x1={136} y1={118} x2={136} y2={166} stroke={BIO_COLORS.fg} strokeWidth={2} />
      <line x1={114} y1={142} x2={158} y2={142} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
      <rect x={76} y={124} width={120} height={68} rx={6} fill="none" stroke={BIO_COLORS.success} strokeWidth={1.8} strokeDasharray="5 4" />
      <text x={108} y={142} textAnchor="end" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        H
      </text>
      <text x={164} y={142} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        OH
      </text>
      <text x={136} y={180} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH₂OH
      </text>

      {/* Bottom left: L-(-)-Glyceraldehyde */}
      <rect x={18} y={214} width={236} height={136} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} strokeWidth={1.4} />
      <text x={136} y={236} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.caution}>
        L-(−)-Glyceraldehyde
      </text>
      <text x={136} y={262} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CHO
      </text>
      <line x1={136} y1={272} x2={136} y2={316} stroke={BIO_COLORS.fg} strokeWidth={2} />
      <line x1={114} y1={294} x2={158} y2={294} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
      <text x={108} y={294} textAnchor="end" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.caution}>
        HO
      </text>
      <text x={164} y={294} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        H
      </text>
      <text x={136} y={332} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH₂OH
      </text>

      {/* Dashed correlation connector */}
      <path d="M 260 158 C 304 158, 300 250, 338 250" fill="none" stroke={BIO_COLORS.success} strokeWidth={2.2} strokeDasharray="5 4" />
      <polygon points="346,250 336,244 336,256" fill={BIO_COLORS.success} />
      <text x={300} y={142} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        C-5 Match
      </text>

      {/* Right hexose Fischer */}
      <rect x={352} y={60} width={230} height={290} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.accent} strokeWidth={1.7} />
      <text x={467} y={82} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        {isGlucose ? 'D-(+)-Glucose' : 'D-(−)-Fructose'}
      </text>

      {isGlucose ? (
        <text x={467} y={108} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
          CHO
        </text>
      ) : (
        <>
          <text x={467} y={106} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
            CH₂OH
          </text>
          <text x={467} y={134} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
            C=O (C2)
          </text>
        </>
      )}

      <line
        x1={467}
        y1={isGlucose ? 118 : 144}
        x2={467}
        y2={y0 + (hexRows.length - 1) * dy + 20}
        stroke={BIO_COLORS.fg}
        strokeWidth={2}
      />

      {/* Dashed C-5 + CH2OH box */}
      <rect
        x={392}
        y={y0 + (hexRows.length - 1) * dy - 18}
        width={150}
        height={68}
        rx={8}
        fill={BIO_COLORS.successSoft}
        stroke={BIO_COLORS.success}
        strokeWidth={1.8}
        strokeDasharray="5 4"
      />

      {hexRows.map((r, i) => {
        const y = y0 + i * dy
        const isC5 = r.c === '5'
        return (
          <g key={r.c}>
            <line x1={444} y1={y} x2={490} y2={y} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
            {showNumbering && (
              <text
                x={374}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={15.5}
                fontWeight={700}
                fontFamily={BIO_FONT}
                fill={isC5 ? BIO_COLORS.success : BIO_COLORS.locant}
              >
                {`C${r.c}`}
              </text>
            )}
            <text x={438} y={y} textAnchor="end" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
              {r.left}
            </text>
            <text
              x={496}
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

      <text x={467} y={y0 + (hexRows.length - 1) * dy + 34} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH₂OH
      </text>

      {/* Bottom explanation strip */}
      <rect x={18} y={364} width={564} height={60} rx={12} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} />
      <text x={300} y={394} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {isGlucose
          ? 'D = C-5 -OH on Right · (+) = dextrorotatory (independent)'
          : 'D = C-5 -OH on Right · (−) = laevorotatory (independent)'}
      </text>
    </g>
  )
}

function OpenChainStage({
  sugar,
  showNumbering,
  showParentRing,
}: {
  sugar: 'glucose' | 'fructose'
  showNumbering: boolean
  showParentRing: boolean
}) {
  const isGlc = sugar === 'glucose'
  const cx = 152
  const rows = isGlc
    ? [
        { c: 2, left: 'H', right: 'OH' },
        { c: 3, left: 'HO', right: 'H' },
        { c: 4, left: 'H', right: 'OH' },
        { c: 5, left: 'H', right: 'OH' },
      ]
    : [
        { c: 3, left: 'HO', right: 'H' },
        { c: 4, left: 'H', right: 'OH' },
        { c: 5, left: 'H', right: 'OH' },
      ]

  const y0 = isGlc ? 146 : 182
  const dy = 38
  const c5Y = y0 + (rows.length - 1) * dy
  const targetY = isGlc ? 110 : 144

  return (
    <g>
      <BioHeader
        title={isGlc ? 'D-(+)-Glucose: Open-Chain & Ring Folding' : 'D-(−)-Fructose: Open-Chain & Ring Folding'}
        badge={isGlc ? 'Aldohexose' : 'Ketohexose'}
        width={W}
      />

      {/* Left: Open-Chain Fischer */}
      <rect x={18} y={62} width={286} height={290} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} strokeWidth={1.5} />
      <text x={161} y={84} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Open-Chain Fischer Projection
      </text>

      {isGlc ? (
        <g>
          {showNumbering && (
            <text x={48} y={110} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
              C1
            </text>
          )}
          <text x={cx} y={110} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
            H–C=O
          </text>
        </g>
      ) : (
        <g>
          {showNumbering && (
            <text x={48} y={110} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.locant}>
              C1
            </text>
          )}
          <text x={cx} y={110} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
            CH₂OH
          </text>
          {showNumbering && (
            <text x={48} y={144} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
              C2
            </text>
          )}
          <text x={cx} y={144} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
            C=O
          </text>
        </g>
      )}

      <line x1={cx} y1={isGlc ? 124 : 158} x2={cx} y2={c5Y + 22} stroke={BIO_COLORS.fg} strokeWidth={2} />

      {/* C-5 dashed box */}
      <rect x={82} y={c5Y - 18} width={148} height={60} rx={8} fill={BIO_COLORS.successSoft} stroke={BIO_COLORS.success} strokeWidth={1.6} strokeDasharray="5 4" />

      {rows.map((r, idx) => {
        const y = y0 + idx * dy
        const isC5 = r.c === 5
        return (
          <g key={r.c}>
            <line x1={cx - 20} y1={y} x2={cx + 20} y2={y} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
            {showNumbering && (
              <text x={48} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={isC5 ? BIO_COLORS.success : BIO_COLORS.locant}>
                {`C${r.c}`}
              </text>
            )}
            <text x={cx - 26} y={y} textAnchor="end" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
              {r.left}
            </text>
            <text
              x={cx + 26}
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

      {showNumbering && (
        <text x={48} y={c5Y + 38} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.locant}>
          C6
        </text>
      )}
      <text x={cx} y={c5Y + 38} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH₂OH
      </text>

      {/* Curved attack arrow */}
      <path
        d={`M 212 ${c5Y} C 276 ${c5Y - 12}, 276 ${targetY + 8}, 192 ${targetY}`}
        fill="none"
        stroke={BIO_COLORS.eArrow}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      <polygon points={`182,${targetY} 195,${targetY - 6} 195,${targetY + 6}`} fill={BIO_COLORS.eArrow} />
      <text x={262} y={196} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.eArrow}>
        Attack
      </text>

      {/* Right: Folding Mechanism & Parent Heterocycle */}
      <rect x={318} y={62} width={264} height={290} rx={12} fill={BIO_COLORS.raised} stroke={BIO_COLORS.accent} strokeWidth={1.5} />
      <text x={450} y={88} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        Intramolecular Cyclisation
      </text>
      <text x={450} y={120} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {isGlc ? 'C-5 –OH attacks C-1 –CHO' : 'C-5 –OH attacks C-2 >C=O'}
      </text>
      <text x={450} y={148} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        {isGlc ? 'Forms 6-membered hemiacetal' : 'Forms 5-membered hemiketal'}
      </text>

      {showParentRing ? (
        <g>
          <rect x={352} y={170} width={196} height={162} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} />
          {isGlc ? (
            <PyranParentRing cx={450} cy={236} r={38} label="Pyran (5 C + 1 O)" />
          ) : (
            <FuranParentRing cx={450} cy={236} r={38} label="Furan (4 C + 1 O)" />
          )}
        </g>
      ) : (
        <g>
          <rect x={352} y={182} width={196} height={134} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} />
          <text x={450} y={228} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
            {isGlc ? '6-membered Pyranose' : '5-membered Furanose'}
          </text>
          <text x={450} y={262} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
            {isGlc ? 'Anomeric centre at C-1' : 'Anomeric centre at C-2'}
          </text>
          <text x={450} y={292} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
            Select α or β to fold
          </text>
        </g>
      )}

      {/* Bottom summary */}
      <rect x={18} y={366} width={564} height={58} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} />
      <text x={300} y={395} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Trace open chain (&lt;1%) equilibrates with cyclic α &amp; β rings
      </text>
    </g>
  )
}

function AnomerFischerAndHaworthStage({
  sugar,
  anomer,
  crystalTemp,
  showNumbering,
  showParentRing,
}: {
  sugar: 'glucose' | 'fructose'
  anomer: 'alpha' | 'beta'
  crystalTemp: CrystalTempId
  showNumbering: boolean
  showParentRing: boolean
}) {
  const isGlc = sugar === 'glucose'
  const isAlpha = anomer === 'alpha'
  const color = isAlpha ? BIO_COLORS.accent : BIO_COLORS.success
  const soft = isAlpha ? BIO_COLORS.accentSoft : BIO_COLORS.successSoft

  const cx = 114
  const cTopY = 122
  const dy = 38
  const c5Y = isGlc ? 274 : 236
  const bridgeX = 204

  const title = isGlc
    ? isAlpha
      ? 'α-D-(+)-Glucopyranose'
      : 'β-D-(+)-Glucopyranose'
    : isAlpha
      ? 'α-D-(−)-Fructofuranose'
      : 'β-D-(−)-Fructofuranose'

  return (
    <g>
      <BioHeader title={title} badge={isAlpha ? 'α-Anomer' : 'β-Anomer'} width={W} />

      {/* Left card: Cyclic Fischer Projection */}
      <rect x={18} y={60} width={232} height={272} rx={12} fill={BIO_COLORS.surface} stroke={color} strokeWidth={1.6} />
      <text x={134} y={82} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={color}>
        Cyclic Fischer
      </text>

      {/* Ring oxygen bridge */}
      <path
        d={`M ${cx} ${cTopY - 8} L ${cx} ${cTopY - 18} L ${bridgeX} ${cTopY - 18} L ${bridgeX} ${c5Y} L ${cx + 12} ${c5Y}`}
        fill="none"
        stroke={BIO_COLORS.atomO}
        strokeWidth={2.2}
      />
      <circle cx={bridgeX} cy={(cTopY - 18 + c5Y) / 2} r={11} fill={BIO_COLORS.surface} stroke={BIO_COLORS.atomO} strokeWidth={1.4} />
      <text
        x={bridgeX}
        y={(cTopY - 18 + c5Y) / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15.5}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.atomO}
      >
        O
      </text>

      <line x1={cx} y1={cTopY} x2={cx} y2={c5Y + 20} stroke={BIO_COLORS.fg} strokeWidth={2} />

      {/* Anomeric centre row */}
      <line x1={cx - 18} y1={cTopY} x2={cx + 18} y2={cTopY} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
      {isGlc ? (
        <>
          {showNumbering && (
            <text x={36} y={cTopY} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={color}>
              1
            </text>
          )}
          <text
            x={cx - 22}
            y={cTopY}
            textAnchor="end"
            dominantBaseline="central"
            fontSize={15.5}
            fontWeight={isAlpha ? 600 : 700}
            fontFamily={BIO_FONT}
            fill={isAlpha ? BIO_COLORS.muted : color}
          >
            {isAlpha ? 'H' : 'HO'}
          </text>
          <text
            x={cx + 22}
            y={cTopY}
            textAnchor="start"
            dominantBaseline="central"
            fontSize={15.5}
            fontWeight={isAlpha ? 700 : 600}
            fontFamily={BIO_FONT}
            fill={isAlpha ? color : BIO_COLORS.muted}
          >
            {isAlpha ? 'OH' : 'H'}
          </text>
          {[
            { n: 2, l: 'H', r: 'OH' },
            { n: 3, l: 'HO', r: 'H' },
            { n: 4, l: 'H', r: 'OH' },
          ].map((row, idx) => {
            const y = cTopY + (idx + 1) * dy
            return (
              <g key={row.n}>
                <line x1={cx - 18} y1={y} x2={cx + 18} y2={y} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
                {showNumbering && (
                  <text x={36} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.locant}>
                    {String(row.n)}
                  </text>
                )}
                <text x={cx - 22} y={y} textAnchor="end" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
                  {row.l}
                </text>
                <text x={cx + 22} y={y} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
                  {row.r}
                </text>
              </g>
            )
          })}
        </>
      ) : (
        <>
          {showNumbering && (
            <text x={36} y={cTopY} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={color}>
              2
            </text>
          )}
          <text
            x={cx - 20}
            y={cTopY}
            textAnchor="end"
            dominantBaseline="central"
            fontSize={15.5}
            fontWeight={700}
            fontFamily={BIO_FONT}
            fill={isAlpha ? BIO_COLORS.fg : color}
          >
            {isAlpha ? 'HOH₂C' : 'HO'}
          </text>
          <text
            x={cx + 20}
            y={cTopY}
            textAnchor="start"
            dominantBaseline="central"
            fontSize={15.5}
            fontWeight={700}
            fontFamily={BIO_FONT}
            fill={isAlpha ? color : BIO_COLORS.fg}
          >
            {isAlpha ? 'OH' : 'CH₂OH'}
          </text>
          {[
            { n: 3, l: 'HO', r: 'H' },
            { n: 4, l: 'H', r: 'OH' },
          ].map((row, idx) => {
            const y = cTopY + (idx + 1) * dy
            return (
              <g key={row.n}>
                <line x1={cx - 18} y1={y} x2={cx + 18} y2={y} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
                {showNumbering && (
                  <text x={36} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.locant}>
                    {String(row.n)}
                  </text>
                )}
                <text x={cx - 22} y={y} textAnchor="end" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
                  {row.l}
                </text>
                <text x={cx + 22} y={y} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
                  {row.r}
                </text>
              </g>
            )
          })}
        </>
      )}

      {/* C5 */}
      <line x1={cx - 18} y1={c5Y} x2={cx + 12} y2={c5Y} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
      {showNumbering && (
        <text x={36} y={c5Y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.locant}>
          5
        </text>
      )}
      <text x={cx - 22} y={c5Y} textAnchor="end" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        H
      </text>

      {/* C6 */}
      {showNumbering && (
        <text x={36} y={c5Y + 34} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.locant}>
          6
        </text>
      )}
      <text x={cx} y={c5Y + 34} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH₂OH
      </text>

      {/* Center mapping arrow */}
      <line x1={256} y1={196} x2={288} y2={196} stroke={color} strokeWidth={2.6} />
      <polygon points="296,196 286,190 286,202" fill={color} />

      {/* Right card: Haworth Projection */}
      <rect x={300} y={60} width={282} height={272} rx={12} fill={BIO_COLORS.surface} stroke={color} strokeWidth={1.7} />
      <text x={441} y={82} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={color}>
        Haworth Projection
      </text>

      {isGlc ? (
        <HaworthGlucopyranose
          cx={440}
          cy={198}
          anomer={anomer}
          rx={76}
          ry={46}
          showNumbers={showNumbering}
          highlightAnomer
          fontSize={15.5}
        />
      ) : (
        <HaworthFructofuranose
          cx={440}
          cy={198}
          anomer={anomer}
          rx={76}
          ry={46}
          showNumbers={showNumbering}
          highlightAnomer
          fontSize={15.5}
        />
      )}

      <text x={441} y={316} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {isGlc ? 'Right → Down · Left → Up' : `C-2 -OH ${isAlpha ? 'DOWN' : 'UP'} · C-1 ${isAlpha ? 'UP' : 'DOWN'}`}
      </text>

      {/* Bottom row: Crystallisation/Orientation pill + optional Parent Heterocycle card */}
      <rect
        x={18}
        y={346}
        width={showParentRing ? 364 : 564}
        height={78}
        rx={12}
        fill={soft}
        stroke={color}
        strokeWidth={1.4}
      />
      <text
        x={showParentRing ? 200 : 300}
        y={374}
        textAnchor="middle"
        fontSize={15.5}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={color}
      >
        {isGlc
          ? isAlpha
            ? 'α-Glucose: m.p. 419 K (303 K)'
            : 'β-Glucose: m.p. 423 K (371 K)'
          : isAlpha
            ? 'α-Fructofuranose: C-2 -OH DOWN'
            : 'β-Fructofuranose: C-2 -OH UP'}
      </text>
      <text
        x={showParentRing ? 200 : 300}
        y={402}
        textAnchor="middle"
        fontSize={15.5}
        fontWeight={600}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.fg}
      >
        {isGlc
          ? `Temp (${crystalTemp} K) → ${crystalTemp === '303' ? 'α (419 K)' : 'β (423 K)'}`
          : '4 ring carbons (C-2 to C-5) + 1 O'}
      </text>

      {showParentRing && (
        <g>
          <rect x={394} y={346} width={188} height={78} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} strokeWidth={1.4} />
          {isGlc ? (
            <PyranParentRing cx={434} cy={385} r={22} label="" />
          ) : (
            <FuranParentRing cx={434} cy={385} r={22} label="" />
          )}
          <text x={468} y={375} textAnchor="start" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
            {isGlc ? 'Pyran' : 'Furan'}
          </text>
          <text x={468} y={403} textAnchor="start" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
            {isGlc ? '5 C + 1 O' : '4 C + 1 O'}
          </text>
        </g>
      )}
    </g>
  )
}

function EquilibriumStage({
  sugar,
  crystalTemp,
  showNumbering,
  showParentRing,
}: {
  sugar: 'glucose' | 'fructose'
  crystalTemp: CrystalTempId
  showNumbering: boolean
  showParentRing: boolean
}) {
  const isGlc = sugar === 'glucose'
  const alphaActive = isGlc && crystalTemp === '303'
  const betaActive = isGlc && crystalTemp === '371'

  return (
    <g>
      <BioHeader
        title={isGlc ? 'Glucose Mutarotation Equilibrium & Crystallisation' : 'Fructose Anomeric Equilibrium'}
        badge={isGlc ? `${crystalTemp} K` : '4 C + 1 O'}
        width={W}
      />

      {/* Left Wing: alpha */}
      <rect
        x={18}
        y={60}
        width={214}
        height={272}
        rx={12}
        fill={alphaActive ? BIO_COLORS.accentSoft : BIO_COLORS.surface}
        stroke={BIO_COLORS.accent}
        strokeWidth={alphaActive ? 2.4 : 1.4}
      />
      <text x={125} y={82} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        {isGlc ? 'α-D-(+)-Glucose' : 'α-Fructofuranose'}
      </text>

      {isGlc ? (
        <HaworthGlucopyranose cx={125} cy={196} anomer="alpha" rx={58} ry={44} showNumbers={showNumbering} highlightAnomer fontSize={15.5} />
      ) : (
        <HaworthFructofuranose cx={123} cy={196} anomer="alpha" rx={52} ry={44} showNumbers={showNumbering} highlightAnomer fontSize={15.5} />
      )}
      <text x={125} y={316} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {isGlc ? 'm.p. 419 K (303 K)' : 'C-2 -OH DOWN'}
      </text>

      {/* Center equilibrium column */}
      <text x={245} y={196} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        ⇌
      </text>
      <rect x={259} y={108} width={82} height={176} rx={10} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} />
      <text x={300} y={136} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        Trace
      </text>
      <text x={300} y={172} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        {isGlc ? 'CHO' : 'CH₂OH'}
      </text>
      <text x={300} y={204} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {isGlc ? '(CHOH)₄' : 'C=O'}
      </text>
      <text x={300} y={236} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {isGlc ? 'CH₂OH' : '(CHOH)₃'}
      </text>
      <text x={300} y={266} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        &lt;1% open
      </text>
      <text x={355} y={196} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        ⇌
      </text>

      {/* Right Wing: beta */}
      <rect
        x={368}
        y={60}
        width={214}
        height={272}
        rx={12}
        fill={betaActive ? BIO_COLORS.successSoft : BIO_COLORS.surface}
        stroke={BIO_COLORS.success}
        strokeWidth={betaActive ? 2.4 : 1.4}
      />
      <text x={475} y={82} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        {isGlc ? 'β-D-(+)-Glucose' : 'β-Fructofuranose'}
      </text>

      {isGlc ? (
        <HaworthGlucopyranose cx={475} cy={196} anomer="beta" rx={58} ry={44} showNumbers={showNumbering} highlightAnomer fontSize={15.5} />
      ) : (
        <HaworthFructofuranose cx={473} cy={196} anomer="beta" rx={52} ry={44} showNumbers={showNumbering} highlightAnomer fontSize={15.5} />
      )}
      <text x={475} y={316} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {isGlc ? 'm.p. 423 K (371 K)' : 'C-2 -OH UP'}
      </text>

      {/* Bottom strip */}
      <rect
        x={18}
        y={346}
        width={showParentRing ? 364 : 564}
        height={78}
        rx={12}
        fill={BIO_COLORS.raised}
        stroke={isGlc ? (alphaActive ? BIO_COLORS.accent : BIO_COLORS.success) : BIO_COLORS.border}
        strokeWidth={1.5}
      />
      <text
        x={showParentRing ? 200 : 300}
        y={374}
        textAnchor="middle"
        fontSize={15.5}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={isGlc ? (alphaActive ? BIO_COLORS.accent : BIO_COLORS.success) : BIO_COLORS.fg}
      >
        {isGlc
          ? alphaActive
            ? '303 K (conc.) → α (419 K)'
            : '371 K (hot sat.) → β (423 K)'
          : 'C-5 -OH → C-2 ketone (furanose)'}
      </text>
      <text
        x={showParentRing ? 200 : 300}
        y={402}
        textAnchor="middle"
        fontSize={15.5}
        fontWeight={600}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.muted}
      >
        {isGlc ? 'Equilibrium feeds Br₂, NH₂OH, HCN' : 'C-3, C-4, C-5 match D-series'}
      </text>

      {showParentRing && (
        <g>
          <rect x={394} y={346} width={188} height={78} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} strokeWidth={1.4} />
          {isGlc ? (
            <PyranParentRing cx={434} cy={385} r={22} label="" />
          ) : (
            <FuranParentRing cx={434} cy={385} r={22} label="" />
          )}
          <text x={468} y={375} textAnchor="start" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
            {isGlc ? 'Pyran' : 'Furan'}
          </text>
          <text x={468} y={403} textAnchor="start" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
            {isGlc ? '5 C + 1 O' : '4 C + 1 O'}
          </text>
        </g>
      )}
    </g>
  )
}

function ReagentStage({
  substrate,
  reagent,
  outcome,
}: {
  substrate: ReagentSubstrateId
  reagent: ReagentTestId
  outcome: ReagentEvaluation
}) {
  const shortReagent = REAGENT_TEST_OPTIONS.find((r) => r.id === reagent)?.shortFormula ?? reagent
  const isPenta = substrate === 'pentaacetate'
  const showCyclicLeft = isPenta || reagent === 'schiff-nahso3'
  const statusColor =
    outcome.statusKind === 'positive'
      ? BIO_COLORS.success
      : outcome.statusKind === 'caution'
        ? BIO_COLORS.caution
        : BIO_COLORS.caution
  const statusSoft =
    outcome.statusKind === 'positive' ? BIO_COLORS.successSoft : BIO_COLORS.cautionSoft

  return (
    <g>
      <BioHeader
        title={`${isPenta ? 'Glucose Pentaacetate' : 'D-(+)-Glucose'} + ${shortReagent}`}
        badge={outcome.evidenceTag}
        width={W}
      />

      {/* Left Zone: Substrate Structure */}
      <rect x={18} y={62} width={206} height={268} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} strokeWidth={1.5} />
      <text x={121} y={86} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {isPenta ? 'Cyclic Pentaacetate' : showCyclicLeft ? 'Cyclic Hemiacetal' : 'D-(+)-Glucose'}
      </text>

      {showCyclicLeft ? (
        <g>
          <HaworthGlucopyranose
            cx={121}
            cy={196}
            anomer="alpha"
            rx={56}
            ry={42}
            showNumbers={false}
            highlightAnomer
            pentaacetate={isPenta}
            fontSize={15.5}
          />
          <text x={121} y={310} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.caution}>
            {isPenta ? 'C-1 locked (-OAc)' : 'C-1 masked in ring'}
          </text>
        </g>
      ) : (
        <g>
          <rect
            x={46}
            y={108}
            width={150}
            height={36}
            rx={8}
            fill={reagent === 'nh2oh' || reagent === 'hcn' || reagent === 'br2' || reagent === 'hno3' || reagent === 'tollens-fehling' ? BIO_COLORS.highlight : BIO_COLORS.raised}
            stroke={BIO_COLORS.accent}
            strokeWidth={1.4}
          />
          <text x={121} y={126} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
            C1: CHO
          </text>
          <line x1={121} y1={144} x2={121} y2={174} stroke={BIO_COLORS.fg} strokeWidth={2} />
          <rect
            x={46}
            y={174}
            width={150}
            height={42}
            rx={8}
            fill={reagent === 'ac2o' ? BIO_COLORS.highlight : BIO_COLORS.raised}
            stroke={BIO_COLORS.border}
          />
          <text x={121} y={195} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
            (CHOH)₄
          </text>
          <line x1={121} y1={216} x2={121} y2={244} stroke={BIO_COLORS.fg} strokeWidth={2} />
          <rect
            x={46}
            y={244}
            width={150}
            height={36}
            rx={8}
            fill={reagent === 'hno3' || reagent === 'ac2o' ? BIO_COLORS.highlight : BIO_COLORS.raised}
            stroke={reagent === 'hno3' ? BIO_COLORS.success : BIO_COLORS.border}
          />
          <text x={121} y={262} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
            C6: CH₂OH
          </text>
          <text x={121} y={310} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
            6 C unbranched chain
          </text>
        </g>
      )}

      {/* Center Zone: Arrow + Reagent Apparatus */}
      <text x={298} y={108} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        {shortReagent}
      </text>
      <line x1={236} y1={130} x2={348} y2={130} stroke={statusColor} strokeWidth={2.8} />
      <polygon points="358,130 346,123 346,137" fill={statusColor} />

      {outcome.vesselMode === 'reducing' ? (
        <g>
          <LabTestTube cx={272} topY={154} height={110} width={44} liquidFill={BIO_COLORS.solCu} liquidEdge={BIO_COLORS.accent} liquidHeight={62} variant="brick-red-ppt" />
          <LabTestTube cx={326} topY={154} height={110} width={44} liquidFill={BIO_COLORS.glassFill} liquidEdge={BIO_COLORS.muted} liquidHeight={62} variant="silver-mirror" />
          <text x={298} y={292} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
            Cu₂O↓ / Ag
          </text>
        </g>
      ) : outcome.vesselMode === 'blocked' ? (
        <g>
          <LabTestTube cx={298} topY={154} height={110} width={50} liquidFill={BIO_COLORS.glassFill} liquidEdge={BIO_COLORS.caution} liquidHeight={58} variant="negative-cross" />
          <text x={298} y={292} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.caution}>
            No Reaction
          </text>
        </g>
      ) : outcome.vesselMode === 'flame' ? (
        <g>
          <LabTestTube cx={298} topY={148} height={98} width={48} liquidFill={BIO_COLORS.cautionSoft} liquidEdge={BIO_COLORS.heat} liquidHeight={52} />
          <path d="M 298 250 Q 288 266 298 274 Q 308 266 298 250 Z" fill={BIO_COLORS.heat} />
          <text x={298} y={296} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.heat}>
            Prolonged Δ
          </text>
        </g>
      ) : (
        <g>
          <LabTestTube
            cx={298}
            topY={154}
            height={110}
            width={50}
            liquidFill={outcome.vesselMode === 'bromine' ? BIO_COLORS.cautionSoft : BIO_COLORS.accentSoft}
            liquidEdge={outcome.vesselMode === 'bromine' ? BIO_COLORS.bromine : BIO_COLORS.accent}
            liquidHeight={60}
          />
          <text x={298} y={292} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={statusColor}>
            {outcome.reacts ? 'Reacts' : 'Intact'}
          </text>
        </g>
      )}

      {/* Right Zone: Product Outcome Card */}
      <rect x={374} y={62} width={208} height={268} rx={12} fill={statusSoft} stroke={statusColor} strokeWidth={1.7} />
      <text x={478} y={86} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={statusColor}>
        {isPenta && (reagent === 'hi' || reagent === 'hno3')
          ? 'Esters Cleaved'
          : outcome.reacts
            ? 'Product Formed'
            : 'No Free -CHO'}
      </text>

      {reagent === 'hi' && substrate === 'glucose' ? (
        <g>
          <polyline
            points="406,184 434,158 462,184 490,158 518,184 546,158"
            fill="none"
            stroke={BIO_COLORS.success}
            strokeWidth={3.2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {[406, 434, 462, 490, 518, 546].map((x, idx) => (
            <circle key={x} cx={x} cy={idx % 2 === 0 ? 184 : 158} r={5} fill={BIO_COLORS.surface} stroke={BIO_COLORS.success} strokeWidth={2} />
          ))}
          <text x={478} y={222} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
            n-Hexane
          </text>
          <text x={478} y={252} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
            CH₃-(CH₂)₄-CH₃
          </text>
        </g>
      ) : outcome.reacts && substrate === 'glucose' ? (
        <g>
          <rect x={392} y={108} width={172} height={36} rx={8} fill={BIO_COLORS.surface} stroke={BIO_COLORS.success} strokeWidth={1.3} />
          <text x={478} y={126} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
            {reagent === 'nh2oh'
              ? 'C1: CH=N–OH'
              : reagent === 'hcn'
                ? 'C1: CH(OH)(CN)'
                : reagent === 'br2' || reagent === 'hno3'
                  ? 'C1: COOH'
                  : reagent === 'ac2o'
                    ? 'C1: CHO'
                    : 'Gluconate'}
          </text>
          <line x1={478} y1={144} x2={478} y2={170} stroke={BIO_COLORS.fg} strokeWidth={2} />
          <text x={478} y={186} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
            {reagent === 'ac2o'
              ? '(CH–OAc)₄'
              : reagent === 'tollens-fehling'
                ? 'Ag mirror / Cu₂O↓'
                : '(CHOH)₄'}
          </text>
          <line x1={478} y1={202} x2={478} y2={224} stroke={BIO_COLORS.fg} strokeWidth={2} />
          <text x={478} y={242} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={reagent === 'hno3' || reagent === 'ac2o' ? BIO_COLORS.success : BIO_COLORS.muted}>
            {reagent === 'hno3'
              ? 'C6: COOH'
              : reagent === 'ac2o'
                ? 'C6: CH₂–OAc'
                : reagent === 'tollens-fehling'
                  ? 'Reducing positive'
                  : 'C6: CH₂OH'}
          </text>
        </g>
      ) : isPenta && (reagent === 'hi' || reagent === 'hno3') ? (
        <g>
          <rect x={390} y={118} width={176} height={114} rx={10} fill={BIO_COLORS.surface} stroke={statusColor} strokeWidth={1.2} />
          <text x={478} y={158} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
            Esters Hydrolysed
          </text>
          <text x={478} y={196} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={statusColor}>
            {reagent === 'hi' ? 'Reduces to n-Hexane' : 'Oxidises C-1 & C-6'}
          </text>
        </g>
      ) : (
        <g>
          <rect x={390} y={118} width={176} height={114} rx={10} fill={BIO_COLORS.surface} stroke={statusColor} strokeWidth={1.2} />
          <text x={478} y={158} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
            {reagent === 'nh2oh'
              ? 'No Oxime Formed'
              : reagent === 'schiff-nahso3'
                ? 'No Adduct Formed'
                : reagent === 'ac2o'
                  ? '5 × –OCOCH₃ Full'
                  : 'C-1 Ring Locked'}
          </text>
          <text x={478} y={196} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={statusColor}>
            {isPenta ? (reagent === 'ac2o' ? 'Already Acetylated' : 'Blocked at C-1') : 'Hemiacetal masked'}
          </text>
        </g>
      )}

      <BioPill
        x={392}
        y={274}
        w={172}
        h={38}
        text={
          isPenta && (reagent === 'hi' || reagent === 'hno3')
            ? 'Harsh Acid Cleavage'
            : outcome.reacts
              ? 'Positive Test'
              : reagent === 'ac2o' && isPenta
                ? 'Already Saturated'
                : 'Negative / Masked'
        }
        fill={BIO_COLORS.surface}
        stroke={statusColor}
        color={statusColor}
        fontSize={15.5}
      />

      {/* Bottom Equation & Deduction Bar */}
      <rect x={18} y={346} width={564} height={78} rx={12} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} strokeWidth={1.3} />
      <text x={300} y={374} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {outcome.equation}
      </text>
      <text x={300} y={404} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={statusColor}>
        {outcome.statusLabel}
      </text>
    </g>
  )
}

export function MonosaccharideStructureRingLab(_props: { reducedMotion: boolean }) {
  const [mode, setMode] = useState<LabMode>('cyclic')
  const [sugar, setSugar] = useState<SugarId>('glucose')
  const [form, setForm] = useState<CyclicFormId>('alpha')
  const [crystalTemp, setCrystalTemp] = useState<CrystalTempId>('303')
  const [referenceTarget, setReferenceTarget] = useState<'glucose' | 'fructose'>('glucose')
  const [showNumbering, setShowNumbering] = useState(true)
  const [showParentRing, setShowParentRing] = useState(true)

  const [substrate, setSubstrate] = useState<ReagentSubstrateId>('glucose')
  const [reagent, setReagent] = useState<ReagentTestId>('br2')

  const cyclicOutcome = useMemo(
    () => evaluateCyclicState({ sugar, form, crystalTemp, referenceTarget }),
    [sugar, form, crystalTemp, referenceTarget]
  )
  const reagentOutcome = useMemo(() => evaluateReagentTest(substrate, reagent), [substrate, reagent])

  const activeData = mode === 'cyclic' ? cyclicOutcome : reagentOutcome
  const statusTone =
    activeData.statusKind === 'positive'
      ? styles.badgePositive
      : activeData.statusKind === 'info'
        ? styles.badgeInfo
        : styles.badgeCaution

  const statusHeadline =
    mode === 'cyclic'
      ? sugar === 'glyceraldehyde'
        ? 'Relative C-5 D/L Correlation'
        : form === 'equilibrium'
          ? 'Dynamic Mutarotation Equilibrium'
          : form === 'open'
            ? 'Open-Chain Equilibrium Trace'
            : `${form === 'alpha' ? 'α' : 'β'}-Cyclic ${sugar === 'glucose' ? 'Pyranose' : 'Furanose'}`
      : reagentOutcome.statusLabel

  const ariaSummary = `${activeData.fullName}. ${activeData.ringAndParent}. ${activeData.anomerOrientation}. ${activeData.deduction}`

  return (
    <div className={styles.root} data-testid="monosaccharide-structure-ring-lab">
      <div className={styles.layout}>
        <figure className={styles.stage}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={ariaSummary}
            className={styles.drawing}
            data-testid="monosaccharide-lab-svg"
          >
            <rect x={0} y={0} width={W} height={H} rx={14} fill={BIO_COLORS.surface} />
            {mode === 'cyclic' ? (
              sugar === 'glyceraldehyde' ? (
                <GlyceraldehydeStage referenceTarget={referenceTarget} showNumbering={showNumbering} />
              ) : form === 'open' ? (
                <OpenChainStage sugar={sugar} showNumbering={showNumbering} showParentRing={showParentRing} />
              ) : form === 'equilibrium' ? (
                <EquilibriumStage
                  sugar={sugar}
                  crystalTemp={crystalTemp}
                  showNumbering={showNumbering}
                  showParentRing={showParentRing}
                />
              ) : (
                <AnomerFischerAndHaworthStage
                  sugar={sugar}
                  anomer={form}
                  crystalTemp={crystalTemp}
                  showNumbering={showNumbering}
                  showParentRing={showParentRing}
                />
              )
            ) : (
              <ReagentStage substrate={substrate} reagent={reagent} outcome={reagentOutcome} />
            )}
          </svg>
        </figure>

        <div className={styles.panel}>
          <div className={styles.badgeRow}>
            <span className={styles.chip} data-testid="lab-mode-chip">
              {mode === 'cyclic' ? 'Cyclic Ring & Anomers' : 'Structure Proof Reagents'}
            </span>
            <span className={styles.chip} data-testid="lab-class-chip">
              {mode === 'cyclic'
                ? sugar === 'glyceraldehyde'
                  ? 'Aldotriose Ref.'
                  : sugar === 'glucose'
                    ? 'Aldohexose'
                    : 'Ketohexose'
                : substrate === 'glucose'
                  ? 'D-(+)-Glucose'
                  : 'Pentaacetate'}
            </span>
          </div>

          <p className={`${styles.statusBadge} ${statusTone}`} data-testid="lab-status">
            {statusHeadline}
          </p>

          <dl className={styles.facts}>
            <dt>Full IUPAC / NCERT Name</dt>
            <dd data-testid="readout-name">{activeData.fullName}</dd>

            <dt>Monosaccharide Class</dt>
            <dd data-testid="readout-class">{activeData.monosaccharideClass}</dd>

            <dt>Ring Size &amp; Parent Heterocycle</dt>
            <dd data-testid="readout-ring">{activeData.ringAndParent}</dd>

            <dt>Anomeric Carbon &amp; Orientation</dt>
            <dd data-testid="readout-anomer">{activeData.anomerOrientation}</dd>

            <dt>Melting Point &amp; Crystallisation</dt>
            <dd data-testid="readout-melting">{activeData.meltingAndCrystal}</dd>

            <dt>Reducing Sugar Status</dt>
            <dd data-testid="readout-reducing">{activeData.reducingStatus}</dd>

            <dt>Key Structural Deduction</dt>
            <dd data-testid="readout-deduction">{activeData.deduction}</dd>
          </dl>

          <p className={styles.srOnly} aria-live="polite" data-testid="lab-live">
            {ariaSummary}
          </p>
        </div>
      </div>

      <SimulationControls>
        <div className={styles.controls}>
          <div className={styles.controlBlock}>
            <span className={styles.controlLabel}>Lab Mode</span>
            <Segmented
              label="Lab Mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'cyclic', label: 'Cyclic Ring & Anomers' },
                { value: 'reagents', label: 'Structure Proof Reagents' },
              ]}
            />
          </div>

          {mode === 'cyclic' ? (
            <>
              <div className={styles.controlBlock}>
                <span className={styles.controlLabel}>Monosaccharide / Stereochemical Reference</span>
                <div className={styles.buttonGrid} role="radiogroup" aria-label="Sugar Selector">
                  {LAB_SUGAR_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={sugar === opt.id}
                      className={`${styles.choiceBtn} ${sugar === opt.id ? styles.choiceActive : ''}`}
                      onClick={() => setSugar(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {sugar === 'glyceraldehyde' ? (
                <div className={styles.controlBlock}>
                  <span className={styles.controlLabel}>Compare C-5 Against</span>
                  <Segmented
                    label="Reference Target"
                    value={referenceTarget}
                    onChange={setReferenceTarget}
                    options={[
                      { value: 'glucose', label: 'D-(+)-Glucose' },
                      { value: 'fructose', label: 'D-(−)-Fructose' },
                    ]}
                  />
                </div>
              ) : (
                <div className={styles.controlBlock}>
                  <span className={styles.controlLabel}>Form / State</span>
                  <div className={styles.buttonGrid} role="radiogroup" aria-label="Form Selector">
                    {LAB_FORM_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={form === opt.id}
                        className={`${styles.choiceBtn} ${form === opt.id ? styles.choiceActive : ''}`}
                        onClick={() => setForm(opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {sugar === 'glucose' && (
                <div className={styles.controlBlock}>
                  <span className={styles.controlLabel}>Crystallisation Temperature</span>
                  <Segmented
                    label="Crystallisation Temperature"
                    value={crystalTemp}
                    onChange={setCrystalTemp}
                    options={LAB_TEMP_OPTIONS.map((t) => ({ value: t.id, label: t.label }))}
                  />
                </div>
              )}

              <div className={styles.contextBar}>
                <Toggle
                  label="Show C1–C6 Numbering"
                  checked={showNumbering}
                  onChange={setShowNumbering}
                />
                {sugar !== 'glyceraldehyde' && (
                  <Toggle
                    label="Show Parent Heterocycle (Pyran/Furan)"
                    checked={showParentRing}
                    onChange={setShowParentRing}
                  />
                )}
              </div>
            </>
          ) : (
            <>
              <div className={styles.controlBlock}>
                <span className={styles.controlLabel}>Substrate</span>
                <Segmented
                  label="Substrate"
                  value={substrate}
                  onChange={setSubstrate}
                  options={REAGENT_SUBSTRATE_OPTIONS.map((s) => ({ value: s.id, label: s.label }))}
                />
              </div>

              <div className={styles.controlBlock}>
                <span className={styles.controlLabel}>Reagent / Diagnostic Test</span>
                <div className={styles.buttonGrid} role="radiogroup" aria-label="Reagent Selector">
                  {REAGENT_TEST_OPTIONS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      role="radio"
                      aria-checked={reagent === r.id}
                      className={`${styles.choiceBtn} ${reagent === r.id ? styles.choiceActive : ''}`}
                      onClick={() => setReagent(r.id)}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </SimulationControls>
    </div>
  )
}
