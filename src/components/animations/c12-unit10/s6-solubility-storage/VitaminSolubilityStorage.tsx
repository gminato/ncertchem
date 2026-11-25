'use client'

import {
  SOLUBILITY_SCROLLY_STEPS,
  clampStep,
} from '@/lib/chem/c12-u10-s6-vitamins'
import styles from './VitaminScrolly.module.css'

export interface VitaminSolubilityStorageProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 560
const H = 450
const FONT = 'var(--font-sans)'

const STEP_TITLES = [
  'Two Compartments & the "Vitamine" Revision',
  'Fat-Soluble (A, D, E, K): Lipid Storage',
  'Water-Soluble (B₁, B₂, B₆, C): Urine Washout',
  'Vitamin B₁₂ Exception: Water-Soluble Yet Stored',
] as const

const STEP_SUBTITLES = [
  '',
  'Soluble in fats & oils → stored in liver & adipose tissue',
  'B₁, B₂, B₆, C dissolve in water → excreted in urine (*except B₁₂)',
  'B₁, B₂, B₆, C exit in urine; B₁₂ branches to liver reserve',
] as const

const STEP_CAPTIONS = [
  'Section 10.4.1 groups vitamins by fat vs water solubility.',
  'Stored reserves cushion gaps; excess pills remain harmful.',
  'Unstored B₁, B₂, B₆, and C need regular dietary supply.',
  'Storable total: 4 fat-soluble (A,D,E,K) + B₁₂ exception = 5.',
] as const

const STEP_ALT = [
  'Dual-compartment intake diagram sorting vitamins A, D, E, K into lipid tissues and B1, B2, B6, B12, C into the aqueous bloodstream, with the Vitamine to Vitamin etymology badge',
  'Fat-soluble vitamins A, D, E, and K partitioning into liver and adipose droplets, filling the reserve gauge toward an upper excess-harm caution band',
  'Water-soluble vitamins B1, B2, B6, and C flowing through kidney filtration into urine, leaving body storage near zero and highlighting daily dietary supply, while B12 is marked with an asterisk as deferred to storage',
  'Water-soluble vitamin B12 branching out of the urinary washout track into a body liver reserve while B1, B2, B6, and C continue to urine',
] as const

const FAT_TOKENS = [
  { label: 'A', cx: 68 },
  { label: 'D', cx: 118 },
  { label: 'E', cx: 168 },
  { label: 'K', cx: 218 },
] as const

const WATER_TOKENS = [
  { label: 'B₁₂', cx: 327, isB12: true },
  { label: 'B₁', cx: 372, isB12: false },
  { label: 'B₂', cx: 417, isB12: false },
  { label: 'B₆', cx: 462, isB12: false },
  { label: 'C', cx: 507, isB12: false },
] as const

export function VitaminSolubilityStorage({
  step,
  reducedMotion,
}: VitaminSolubilityStorageProps) {
  const s = clampStep(step, SOLUBILITY_SCROLLY_STEPS)
  const lipidActive = s === 0 || s === 1 || s === 3
  const waterActive = s === 0 || s === 2 || s === 3
  const showExcessBand = s === 1
  const showWashout = s === 2 || s === 3
  const showB12Branch = s === 3

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={STEP_ALT[s]}
      className={styles.drawing}
    >
      <defs>
        <marker
          id="sol-arrow-lipid"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--caution)" />
        </marker>
        <marker
          id="sol-arrow-water"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
        <marker
          id="sol-arrow-b12"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--fwd)" />
        </marker>
      </defs>

      <g key={s} className={reducedMotion ? undefined : styles.enter}>
        {/* Title */}
        <text
          x={W / 2}
          y={22}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16.5}
          fontWeight={700}
          fontFamily={FONT}
          fill="var(--fg)"
        >
          {STEP_TITLES[s]}
        </text>

        {/* Etymology banner (Step 0) or step subtitle (Steps 1-3) */}
        {s === 0 ? (
          <g>
            <rect
              x={22}
              y={40}
              width={516}
              height={32}
              rx={9}
              fill="var(--surface-raised)"
              stroke="var(--border)"
              strokeWidth={1.4}
            />
            <text
              x={W / 2}
              y={56}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={14.5}
              fontWeight={600}
              fontFamily={FONT}
              fill="var(--fg)"
            >
              Vital + -NH₂ → &quot;Vitamine&quot; → drop &apos;e&apos; (non-amines) → &quot;Vitamin&quot;
            </text>
          </g>
        ) : (
          <text
            x={W / 2}
            y={52}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={14.5}
            fontWeight={500}
            fontFamily={FONT}
            fill="var(--fg-muted)"
          >
            {STEP_SUBTITLES[s]}
          </text>
        )}

        {/* LEFT COMPARTMENT: LIPID (LIVER & ADIPOSE) */}
        <g opacity={lipidActive ? 1 : 0.36}>
          <rect
            x={18}
            y={82}
            width={250}
            height={316}
            rx={14}
            fill={s === 1 ? 'var(--caution-soft)' : 'var(--surface-raised)'}
            stroke={s === 1 ? 'var(--caution)' : 'var(--border)'}
            strokeWidth={s === 1 ? 2 : 1.4}
          />
          <text
            x={143}
            y={104}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={15.5}
            fontWeight={700}
            fontFamily={FONT}
            fill="var(--caution)"
          >
            Lipid Compartment
          </text>
          <text
            x={143}
            y={124}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={14.5}
            fontFamily={FONT}
            fill="var(--fg-muted)"
          >
            Liver &amp; Adipose Tissues
          </text>

          {/* 4 Fat-Soluble Vitamin Tokens */}
          {FAT_TOKENS.map((tok) => (
            <g key={tok.label}>
              <circle
                cx={tok.cx}
                cy={156}
                r={18.5}
                fill="var(--surface)"
                stroke="var(--caution)"
                strokeWidth={2.2}
              />
              <text
                x={tok.cx}
                y={156}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={15.5}
                fontWeight={700}
                fontFamily={FONT}
                fill="var(--fg)"
              >
                {tok.label}
              </text>
              {s === 1 && (
                <line
                  x1={tok.cx}
                  y1={176}
                  x2={tok.cx}
                  y2={198}
                  stroke="var(--caution)"
                  strokeWidth={2}
                  markerEnd="url(#sol-arrow-lipid)"
                />
              )}
            </g>
          ))}

          {/* Stylised Liver Lobe + Adipose Lipid Droplets */}
          <g>
            {/* Liver silhouette */}
            <path
              d="M 34 222 Q 34 198 72 198 Q 112 198 120 216 Q 100 240 62 246 Q 34 246 34 222 Z"
              fill="var(--proton)"
              fillOpacity={0.22}
              stroke="var(--proton)"
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <text
              x={76}
              y={222}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={14.5}
              fontWeight={700}
              fontFamily={FONT}
              fill="var(--fg)"
            >
              Liver
            </text>

            {/* Adipose lipid droplets cluster */}
            <circle cx={158} cy={212} r={12} fill="var(--el-S)" fillOpacity={0.35} stroke="var(--caution)" strokeWidth={1.6} />
            <circle cx={184} cy={216} r={14} fill="var(--el-S)" fillOpacity={0.35} stroke="var(--caution)" strokeWidth={1.6} />
            <circle cx={168} cy={236} r={11} fill="var(--el-S)" fillOpacity={0.35} stroke="var(--caution)" strokeWidth={1.6} />
            <text
              x={216}
              y={274}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={14.5}
              fontWeight={600}
              fontFamily={FONT}
              fill="var(--fg-muted)"
            >
              Adipose
            </text>
          </g>

          {/* Dedicated B12 Liver Depot Pill (Step 3) */}
          {showB12Branch ? (
            <g>
              <rect
                x={28}
                y={260}
                width={108}
                height={30}
                rx={15}
                fill="var(--success-soft)"
                stroke="var(--fwd)"
                strokeWidth={2}
              />
              <text
                x={82}
                y={275}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={14.5}
                fontWeight={700}
                fontFamily={FONT}
                fill="var(--fwd)"
              >
                B₁₂ Stored!
              </text>
            </g>
          ) : (
            <text
              x={78}
              y={274}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={14.5}
              fontWeight={600}
              fontFamily={FONT}
              fill="var(--fg-muted)"
            >
              Reserve site
            </text>
          )}

          {/* Reserve Gauge */}
          <text
            x={32}
            y={316}
            textAnchor="start"
            dominantBaseline="central"
            fontSize={14.5}
            fontWeight={700}
            fontFamily={FONT}
            fill="var(--fg)"
          >
            Body Reserve
          </text>
          <text
            x={254}
            y={316}
            textAnchor="end"
            dominantBaseline="central"
            fontSize={14.5}
            fontWeight={700}
            fontFamily={FONT}
            fill={showExcessBand ? 'var(--acid)' : 'var(--caution)'}
          >
            {s === 1 ? 'High + Excess' : s === 3 ? 'A,D,E,K + B₁₂' : 'Stored'}
          </text>

          <rect
            x={32}
            y={332}
            width={222}
            height={18}
            rx={9}
            fill="var(--surface)"
            stroke="var(--border)"
            strokeWidth={1.3}
          />
          {/* Stored reserve bar */}
          <rect
            x={34}
            y={334}
            width={s === 1 ? 154 : 138}
            height={14}
            rx={7}
            fill="var(--caution)"
          />
          {/* Excess toxicity caution zone on right end of bar */}
          <rect
            x={190}
            y={334}
            width={62}
            height={14}
            rx={6}
            fill={showExcessBand ? 'var(--acid)' : 'var(--caution-soft)'}
            fillOpacity={showExcessBand ? 0.8 : 0.45}
            stroke={showExcessBand ? 'var(--acid)' : 'var(--caution)'}
            strokeWidth={1.2}
          />

          <text
            x={143}
            y={374}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={14.5}
            fontWeight={600}
            fontFamily={FONT}
            fill={showExcessBand ? 'var(--acid)' : showB12Branch ? 'var(--fwd)' : 'var(--fg-muted)'}
          >
            {showExcessBand
              ? 'Excess pills harmful w/o doctor'
              : showB12Branch
                ? '5 storable: 4 fat-soluble + B₁₂'
                : 'Insoluble in water (no washout)'}
          </text>
        </g>

        {/* RIGHT COMPARTMENT: AQUEOUS (BLOODSTREAM TO URINE) */}
        <g opacity={waterActive ? 1 : 0.36}>
          <rect
            x={292}
            y={82}
            width={250}
            height={316}
            rx={14}
            fill={s === 2 ? 'var(--accent-soft)' : 'var(--surface-raised)'}
            stroke={s === 2 ? 'var(--accent)' : 'var(--border)'}
            strokeWidth={s === 2 ? 2 : 1.4}
          />
          <text
            x={417}
            y={104}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={15.5}
            fontWeight={700}
            fontFamily={FONT}
            fill="var(--accent)"
          >
            Aqueous Compartment
          </text>
          <text
            x={417}
            y={124}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={14.5}
            fontFamily={FONT}
            fill="var(--fg-muted)"
          >
            Blood → Kidney → Urine
          </text>

          {/* 5 Water-Soluble Tokens (B12 leftmost so branch arrow never crosses B1/B2/B6/C) */}
          {WATER_TOKENS.map((tok) => {
            const isBranching = showB12Branch && tok.isB12
            const isDeferredB12 = s === 2 && tok.isB12
            const showTokenHighlight = isBranching || isDeferredB12
            return (
              <g key={tok.label}>
                <circle
                  cx={tok.cx}
                  cy={156}
                  r={isDeferredB12 ? 18.5 : 17}
                  fill={showTokenHighlight ? 'var(--success-soft)' : 'var(--surface)'}
                  stroke={showTokenHighlight ? 'var(--fwd)' : 'var(--accent)'}
                  strokeWidth={2.2}
                  strokeDasharray={showTokenHighlight ? '4 2' : undefined}
                />
                <text
                  x={tok.cx}
                  y={156}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={14.5}
                  fontWeight={700}
                  fontFamily={FONT}
                  fill={showTokenHighlight ? 'var(--fwd)' : 'var(--fg)'}
                >
                  {isDeferredB12 ? 'B₁₂*' : tok.label}
                </text>
                {showWashout && !tok.isB12 && (
                  <line
                    x1={tok.cx}
                    y1={174}
                    x2={tok.cx}
                    y2={208}
                    stroke="var(--accent)"
                    strokeWidth={2}
                    markerEnd="url(#sol-arrow-water)"
                  />
                )}
              </g>
            )
          })}

          {/* Kidney Filtration Band & Urine Excretion Stream */}
          <rect
            x={338}
            y={212}
            width={186}
            height={36}
            rx={18}
            fill="var(--liquid)"
            stroke="var(--liquid-edge)"
            strokeWidth={1.8}
          />
          <text
            x={431}
            y={230}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={14.5}
            fontWeight={700}
            fontFamily={FONT}
            fill="var(--fg)"
          >
            Kidney Filtration
          </text>

          {/* Excretion arrows into Urine output */}
          <line
            x1={396}
            y1={249}
            x2={396}
            y2={266}
            stroke="var(--accent)"
            strokeWidth={2}
            markerEnd="url(#sol-arrow-water)"
          />
          <line
            x1={466}
            y1={249}
            x2={466}
            y2={266}
            stroke="var(--accent)"
            strokeWidth={2}
            markerEnd="url(#sol-arrow-water)"
          />

          <rect
            x={328}
            y={270}
            width={196}
            height={28}
            rx={8}
            fill="var(--surface)"
            stroke="var(--liquid-edge)"
            strokeWidth={1.4}
          />
          <text
            x={426}
            y={284}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={14.5}
            fontWeight={600}
            fontFamily={FONT}
            fill="var(--accent)"
          >
            {s === 1 ? 'Bypassed by A, D, E, K' : 'Excreted in urine'}
          </text>

          {/* Storage Meter */}
          <text
            x={306}
            y={316}
            textAnchor="start"
            dominantBaseline="central"
            fontSize={14.5}
            fontWeight={700}
            fontFamily={FONT}
            fill="var(--fg)"
          >
            Body Storage
          </text>
          <text
            x={528}
            y={316}
            textAnchor="end"
            dominantBaseline="central"
            fontSize={14.5}
            fontWeight={700}
            fontFamily={FONT}
            fill="var(--accent)"
          >
            {s === 2 ? '~0% stored*' : s === 3 ? 'B₁,B₂,B₆,C: 0%' : 'Not stored*'}
          </text>

          <rect
            x={306}
            y={332}
            width={222}
            height={18}
            rx={9}
            fill="var(--surface)"
            stroke="var(--border)"
            strokeWidth={1.3}
          />
          <rect
            x={308}
            y={334}
            width={16}
            height={14}
            rx={7}
            fill="var(--accent)"
          />

          <text
            x={417}
            y={374}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={14.5}
            fontWeight={600}
            fontFamily={FONT}
            fill={s === 3 ? 'var(--fwd)' : s === 2 ? 'var(--accent)' : 'var(--fg-muted)'}
          >
            {s === 2
              ? '*Except B₁₂ (daily diet needed)'
              : s === 3
                ? 'Only B₁₂ branches to storage'
                : '*Except B₁₂ (stored in body)'}
          </text>
        </g>

        {/* STEP 3 CROSS-COMPARTMENT B12 EXCEPTION BRIDGE ARROW */}
        {showB12Branch && (
          <g>
            <path
              d="M 316 170 Q 272 224 142 272"
              fill="none"
              stroke="var(--fwd)"
              strokeWidth={3}
              strokeDasharray="6 3"
              markerEnd="url(#sol-arrow-b12)"
            />
            <rect
              x={222}
              y={184}
              width={116}
              height={26}
              rx={13}
              fill="var(--surface)"
              stroke="var(--fwd)"
              strokeWidth={1.8}
            />
            <text
              x={280}
              y={197}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={14.5}
              fontWeight={700}
              fontFamily={FONT}
              fill="var(--fwd)"
            >
              B₁₂ Exception
            </text>
          </g>
        )}

        {/* Footer Caption */}
        <text
          x={W / 2}
          y={424}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={14.5}
          fontWeight={500}
          fontFamily={FONT}
          fill="var(--fg-muted)"
        >
          {STEP_CAPTIONS[s]}
        </text>
      </g>
    </svg>
  )
}
