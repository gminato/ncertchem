'use client'

import type { SourceIconId, TargetOrganId } from '@/lib/chem/c12-u10-s6-vitamins'

export type TissueState = 'healthy' | 'deficiency' | 'excess'

export interface TargetOrganArtProps {
  organ: TargetOrganId
  state: TissueState
  cx: number
  cy: number
  scale?: number
}

/**
 * Pure vector physiological & pathology artwork for all 9 Table 10.3 vitamins.
 * Bounded safely inside [-68, 68] x [-40, 40] in local coordinates around (cx, cy).
 */
export function TargetOrganArt({
  organ,
  state,
  cx,
  cy,
  scale = 1,
}: TargetOrganArtProps) {
  const isDef = state === 'deficiency'
  const isExc = state === 'excess'

  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {isExc && (
        <rect
          x={-68}
          y={-40}
          width={136}
          height={80}
          rx={12}
          fill="var(--caution-soft)"
          stroke="var(--caution)"
          strokeWidth={1.6}
          strokeDasharray="4 3"
        />
      )}

      {organ === 'eye' && (
        <g>
          {/* Eye sclera contour */}
          <path
            d="M -56 0 Q -26 -30 0 -30 Q 26 -30 56 0 Q 26 30 0 30 Q -26 30 -56 0 Z"
            fill="var(--surface)"
            stroke="var(--fg)"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
          {/* Iris */}
          <circle
            cx={0}
            cy={0}
            r={20}
            fill={isDef ? 'var(--caution-soft)' : 'var(--accent-soft)'}
            stroke={isDef ? 'var(--caution)' : 'var(--accent)'}
            strokeWidth={2}
          />
          {/* Pupil */}
          <circle cx={0} cy={0} r={9} fill="var(--fg)" />
          {/* Specular or xerophthalmia corneal hardening plaque */}
          {isDef ? (
            <g>
              <circle
                cx={0}
                cy={0}
                r={22}
                fill="none"
                stroke="var(--caution)"
                strokeWidth={2.6}
                strokeDasharray="5 3"
              />
              {/* Hardened cornea cross-hatch lines */}
              <line x1={-16} y1={-10} x2={-6} y2={-18} stroke="var(--acid)" strokeWidth={2} strokeLinecap="round" />
              <line x1={8} y1={16} x2={18} y2={8} stroke="var(--acid)" strokeWidth={2} strokeLinecap="round" />
              {/* Crescent moon indicating night blindness */}
              <path
                d="M 48 -24 A 10 10 0 1 0 58 -12 A 7.5 7.5 0 1 1 48 -24 Z"
                fill="var(--caution)"
              />
            </g>
          ) : (
            <g>
              <circle cx={-6} cy={-6} r={3.5} fill="var(--surface)" />
              {/* Clean incoming light rays */}
              <line x1={-64} y1={-12} x2={-44} y2={-6} stroke="var(--fwd)" strokeWidth={2} strokeLinecap="round" />
              <line x1={-64} y1={12} x2={-44} y2={6} stroke="var(--fwd)" strokeWidth={2} strokeLinecap="round" />
            </g>
          )}
        </g>
      )}

      {organ === 'growth' && (
        <g>
          {/* Mini growth & appetite plot frame */}
          <rect
            x={-60}
            y={-34}
            width={120}
            height={68}
            rx={8}
            fill="var(--surface)"
            stroke="var(--border)"
            strokeWidth={1.4}
          />
          {/* Axes */}
          <line x1={-48} y1={22} x2={48} y2={22} stroke="var(--kin-axis)" strokeWidth={1.8} />
          <line x1={-48} y1={22} x2={-48} y2={-24} stroke="var(--kin-axis)" strokeWidth={1.8} />
          {/* Healthy reference trajectory */}
          <path
            d="M -46 16 Q -12 8 10 -8 T 44 -20"
            fill="none"
            stroke="var(--fwd)"
            strokeWidth={isDef ? 1.8 : 2.8}
            strokeDasharray={isDef ? '4 3' : undefined}
            strokeLinecap="round"
          />
          {isDef ? (
            <g>
              {/* Retarded growth & appetite drop curve */}
              <path
                d="M -46 16 Q -18 14 4 12 L 42 18"
                fill="none"
                stroke="var(--acid)"
                strokeWidth={2.8}
                strokeLinecap="round"
              />
              <circle cx={42} cy={18} r={4} fill="var(--acid)" />
              {/* Downward drop indicator arrow */}
              <line x1={38} y1={-12} x2={38} y2={8} stroke="var(--acid)" strokeWidth={2} strokeLinecap="round" />
              <path d="M 33 3 L 38 10 L 43 3" fill="none" stroke="var(--acid)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ) : (
            <circle cx={44} cy={-20} r={4.2} fill="var(--fwd)" />
          )}
        </g>
      )}

      {organ === 'epithelium' && (
        <g>
          {/* Stylised lips & mouth commissures */}
          <path
            d="M -46 0 Q -22 -20 0 -12 Q 22 -20 46 0 Q 22 22 0 22 Q -22 22 -46 0 Z"
            fill={isDef ? 'var(--caution-soft)' : 'var(--rev)'}
            fillOpacity={isDef ? 1 : 0.2}
            stroke={isDef ? 'var(--acid)' : 'var(--rev)'}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
          {/* Mouth parting line */}
          <path
            d="M -42 0 Q 0 5 42 0"
            fill="none"
            stroke="var(--fg)"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          {isDef && (
            <g>
              {/* Left & right corner cheilosis fissures */}
              <path
                d="M -46 0 L -56 -8 M -46 0 L -58 6 M -52 2 L -58 12"
                fill="none"
                stroke="var(--acid)"
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              <path
                d="M 46 0 L 56 -8 M 46 0 L 58 6 M 52 2 L 58 12"
                fill="none"
                stroke="var(--acid)"
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              {/* Burning skin wavy heat lines below */}
              <path
                d="M -22 29 Q -17 24 -12 29 T -2 29 T 8 29 T 18 29"
                fill="none"
                stroke="var(--heat)"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </g>
          )}
        </g>
      )}

      {organ === 'nerve' && (
        <g>
          {/* Neuron soma on left */}
          <circle
            cx={-44}
            cy={0}
            r={12}
            fill={isDef ? 'var(--caution-soft)' : 'var(--accent-soft)'}
            stroke={isDef ? 'var(--acid)' : 'var(--accent)'}
            strokeWidth={2}
          />
          <circle cx={-44} cy={0} r={4.5} fill={isDef ? 'var(--acid)' : 'var(--accent)'} />
          {/* Dendrites */}
          <line x1={-55} y1={-6} x2={-64} y2={-14} stroke="var(--fg-muted)" strokeWidth={1.8} strokeLinecap="round" />
          <line x1={-55} y1={6} x2={-64} y2={14} stroke="var(--fg-muted)" strokeWidth={1.8} strokeLinecap="round" />
          {/* Signal trace box */}
          <rect
            x={-24}
            y={-30}
            width={86}
            height={60}
            rx={8}
            fill="var(--surface)"
            stroke="var(--border)"
            strokeWidth={1.4}
          />
          {isDef ? (
            /* Jagged convulsion firing spikes */
            <path
              d="M -18 4 L -10 -22 L -3 20 L 5 -24 L 13 22 L 22 -20 L 30 18 L 39 -23 L 47 16 L 56 -8"
              fill="none"
              stroke="var(--acid)"
              strokeWidth={2.4}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ) : (
            /* Steady regular action-potential baseline */
            <path
              d="M -18 4 Q -6 -10 6 4 T 30 4 T 56 4"
              fill="none"
              stroke="var(--fwd)"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
          )}
        </g>
      )}

      {organ === 'rbc-hb' && (
        <g>
          {/* 3 red blood cells showing Hb saturation vs pernicious anaemia pallor */}
          {[
            { x: -34, y: -8, r: 19 },
            { x: 6, y: 10, r: 20 },
            { x: 38, y: -10, r: 17 },
          ].map((cell, idx) => (
            <g key={idx}>
              <circle
                cx={cell.x}
                cy={cell.y}
                r={cell.r}
                fill={isDef ? 'var(--caution-soft)' : 'var(--blood-red)'}
                fillOpacity={isDef ? 0.55 : 0.85}
                stroke={isDef ? 'var(--acid)' : 'var(--blood-red)'}
                strokeWidth={2}
                strokeDasharray={isDef && idx === 1 ? '4 3' : undefined}
              />
              {/* Inner biconcave dimple */}
              <circle
                cx={cell.x}
                cy={cell.y}
                r={cell.r * 0.44}
                fill="var(--surface)"
                fillOpacity={isDef ? 0.85 : 0.35}
                stroke={isDef ? 'var(--acid)' : 'var(--surface)'}
                strokeWidth={1.3}
              />
            </g>
          ))}
        </g>
      )}

      {organ === 'gums' && (
        <g>
          {/* Three teeth crowns */}
          {[-28, 0, 28].map((tx, idx) => (
            <rect
              key={idx}
              x={tx - 11}
              y={-4}
              width={22}
              height={28}
              rx={7}
              fill="var(--surface)"
              stroke="var(--fg)"
              strokeWidth={1.8}
            />
          ))}
          {/* Gingival gum tissue arch */}
          <path
            d="M -46 -22 Q 0 -34 46 -22 L 46 0 Q 28 8 14 -1 Q 0 8 -14 -1 Q -28 8 -46 0 Z"
            fill={isDef ? 'var(--blood-red)' : 'var(--rev)'}
            fillOpacity={isDef ? 0.72 : 0.35}
            stroke={isDef ? 'var(--blood-red)' : 'var(--rev)'}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {isDef && (
            <g>
              {/* Bleeding droplets along gum-tooth junction */}
              <path d="M -14 2 Q -18 12 -14 17 Q -10 12 -14 2 Z" fill="var(--blood-red)" />
              <path d="M 14 2 Q 10 13 14 19 Q 18 13 14 2 Z" fill="var(--blood-red)" />
              <circle cx={34} cy={9} r={3.5} fill="var(--blood-red)" />
            </g>
          )}
        </g>
      )}

      {organ === 'bone' && (
        <g>
          {/* Left: Child long bone (straight vs bowed rickets) */}
          <g transform="translate(-28, 0)">
            <path
              d={
                isDef
                  ? 'M -8 -28 C -20 -10 -20 10 -8 28 L 8 28 C -4 10 -4 -10 8 -28 Z'
                  : 'M -7 -28 L -7 28 L 7 28 L 7 -28 Z'
              }
              fill={isDef ? 'var(--caution-soft)' : 'var(--surface)'}
              stroke={isDef ? 'var(--caution)' : 'var(--fg)'}
              strokeWidth={2}
              strokeLinejoin="round"
            />
            <circle cx={-5} cy={-29} r={6} fill="var(--surface)" stroke={isDef ? 'var(--caution)' : 'var(--fg)'} strokeWidth={1.8} />
            <circle cx={5} cy={-29} r={6} fill="var(--surface)" stroke={isDef ? 'var(--caution)' : 'var(--fg)'} strokeWidth={1.8} />
            <circle cx={-5} cy={29} r={6} fill="var(--surface)" stroke={isDef ? 'var(--caution)' : 'var(--fg)'} strokeWidth={1.8} />
            <circle cx={5} cy={29} r={6} fill="var(--surface)" stroke={isDef ? 'var(--caution)' : 'var(--fg)'} strokeWidth={1.8} />
          </g>

          {/* Right: Adult bone matrix cross-section (dense vs porous osteomalacia) */}
          <g transform="translate(26, 0)">
            <rect
              x={-22}
              y={-28}
              width={44}
              height={56}
              rx={10}
              fill={isDef ? 'var(--caution-soft)' : 'var(--surface)'}
              stroke={isDef ? 'var(--acid)' : 'var(--fg)'}
              strokeWidth={2}
            />
            {isDef ? (
              <g>
                {/* Softened porous cavities */}
                <circle cx={-8} cy={-12} r={5} fill="var(--bg)" stroke="var(--acid)" strokeWidth={1.4} />
                <circle cx={9} cy={-6} r={6} fill="var(--bg)" stroke="var(--acid)" strokeWidth={1.4} />
                <circle cx={-6} cy={11} r={6} fill="var(--bg)" stroke="var(--acid)" strokeWidth={1.4} />
                <circle cx={10} cy={14} r={4.5} fill="var(--bg)" stroke="var(--acid)" strokeWidth={1.4} />
              </g>
            ) : (
              <g>
                {/* Dense mineralised struts */}
                <line x1={-12} y1={-16} x2={12} y2={-8} stroke="var(--fwd)" strokeWidth={2.2} strokeLinecap="round" />
                <line x1={-12} y1={0} x2={12} y2={8} stroke="var(--fwd)" strokeWidth={2.2} strokeLinecap="round" />
                <line x1={-12} y1={16} x2={12} y2={12} stroke="var(--fwd)" strokeWidth={2.2} strokeLinecap="round" />
              </g>
            )}
          </g>
        </g>
      )}

      {organ === 'rbc-muscle' && (
        <g>
          {/* Left: RBC membrane integrity */}
          <circle
            cx={-32}
            cy={0}
            r={22}
            fill={isDef ? 'var(--caution-soft)' : 'var(--blood-red)'}
            fillOpacity={isDef ? 0.5 : 0.78}
            stroke={isDef ? 'var(--acid)' : 'var(--blood-red)'}
            strokeWidth={2.4}
            strokeDasharray={isDef ? '5 4' : undefined}
          />
          {isDef && (
            <g>
              {/* Fragile bursting membrane fragments */}
              <circle cx={-56} cy={-16} r={2.8} fill="var(--acid)" />
              <circle cx={-58} cy={14} r={2.8} fill="var(--acid)" />
              <circle cx={-12} cy={-26} r={2.8} fill="var(--acid)" />
            </g>
          )}
          {/* Right: Muscle fibre bundle */}
          <g transform="translate(28, 0)">
            <rect
              x={-26}
              y={-26}
              width={52}
              height={52}
              rx={10}
              fill="var(--surface)"
              stroke={isDef ? 'var(--caution)' : 'var(--fwd)'}
              strokeWidth={1.8}
            />
            {[-12, 0, 12].map((my, idx) => (
              <path
                key={idx}
                d={
                  isDef
                    ? `M -20 ${my} Q -10 ${my + 5} -3 ${my} M 4 ${my + 2} Q 14 ${my - 4} 20 ${my}`
                    : `M -20 ${my} Q 0 ${my - 4} 20 ${my}`
                }
                fill="none"
                stroke={isDef ? 'var(--acid)' : 'var(--fwd)'}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
            ))}
          </g>
        </g>
      )}

      {organ === 'clotting' && (
        <g>
          {/* Blood vessel tube with injury breach */}
          <rect
            x={-58}
            y={-22}
            width={74}
            height={44}
            rx={10}
            fill="var(--blood-red)"
            fillOpacity={0.18}
            stroke="var(--blood-red)"
            strokeWidth={2}
          />
          {isDef ? (
            <g>
              {/* Broken mesh + bleeding leak drops */}
              <line x1={-36} y1={-12} x2={-16} y2={-4} stroke="var(--caution)" strokeWidth={2} strokeDasharray="3 3" />
              <circle cx={-24} cy={28} r={4} fill="var(--blood-red)" />
              <circle cx={-12} cy={32} r={3.2} fill="var(--blood-red)" />
            </g>
          ) : (
            /* Solid fibrin plug mesh */
            <g>
              <line x1={-38} y1={-12} x2={-12} y2={12} stroke="var(--fwd)" strokeWidth={2.2} strokeLinecap="round" />
              <line x1={-12} y1={-12} x2={-38} y2={12} stroke="var(--fwd)" strokeWidth={2.2} strokeLinecap="round" />
              <line x1={-25} y1={-14} x2={-25} y2={14} stroke="var(--fwd)" strokeWidth={2.2} strokeLinecap="round" />
            </g>
          )}
          {/* Clotting timer dial on right */}
          <circle
            cx={40}
            cy={0}
            r={22}
            fill="var(--surface)"
            stroke={isDef ? 'var(--acid)' : 'var(--fwd)'}
            strokeWidth={2.2}
          />
          {/* Slowed vs fast clock sector arc */}
          <path
            d={
              isDef
                ? 'M 40 0 L 40 -17 A 17 17 0 1 1 25 8 Z'
                : 'M 40 0 L 40 -17 A 17 17 0 0 1 55 -7 Z'
            }
            fill={isDef ? 'var(--acid)' : 'var(--fwd)'}
            fillOpacity={0.32}
          />
          <line x1={40} y1={0} x2={40} y2={-13} stroke="var(--fg)" strokeWidth={2} strokeLinecap="round" />
          <line
            x1={40}
            y1={0}
            x2={isDef ? 28 : 50}
            y2={isDef ? 7 : -6}
            stroke={isDef ? 'var(--acid)' : 'var(--fwd)'}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  )
}

export interface SourceIconProps {
  icon: SourceIconId
  cx: number
  cy: number
}

const SUN_RAYS: readonly [number, number, number, number][] = [
  [7.2, 0, 9.8, 0],
  [5.1, 5.1, 6.9, 6.9],
  [0, 7.2, 0, 9.8],
  [-5.1, 5.1, -6.9, 6.9],
  [-7.2, 0, -9.8, 0],
  [-5.1, -5.1, -6.9, -6.9],
  [0, -7.2, 0, -9.8],
  [5.1, -5.1, 6.9, -6.9],
]

/** Crisp 18x18 vector food/source glyph (zero emojis). */
export function SourceIcon({ icon, cx, cy }: SourceIconProps) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {icon === 'sunlight' && (
        <g>
          <circle cx={0} cy={0} r={5} fill="var(--el-S)" stroke="var(--caution)" strokeWidth={1.4} />
          {SUN_RAYS.map(([x1, y1, x2, y2], idx) => (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="var(--caution)"
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          ))}
        </g>
      )}

      {icon === 'carrot' && (
        <g>
          <path d="M -5 -4 L 7 8 L -7 2 Z" fill="var(--heat)" stroke="var(--heat)" strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M -5 -4 L -9 -9 M -5 -4 L -2 -9" stroke="var(--fwd)" strokeWidth={1.8} strokeLinecap="round" />
        </g>
      )}

      {icon === 'citrus' && (
        <g>
          <circle cx={0} cy={0} r={8} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.8} />
          <line x1={-6} y1={0} x2={6} y2={0} stroke="var(--caution)" strokeWidth={1.2} />
          <line x1={0} y1={-6} x2={0} y2={6} stroke="var(--caution)" strokeWidth={1.2} />
        </g>
      )}

      {icon === 'fish' && (
        <g>
          <ellipse cx={-1} cy={0} rx={7} ry={4.5} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.6} />
          <path d="M 6 0 L 10 -4 L 10 4 Z" fill="var(--accent)" />
        </g>
      )}

      {icon === 'egg' && (
        <g>
          <ellipse cx={0} cy={0} rx={6.5} ry={8} fill="var(--surface)" stroke="var(--fg-muted)" strokeWidth={1.6} />
          <circle cx={0} cy={1.5} r={3.2} fill="var(--el-S)" />
        </g>
      )}

      {icon === 'milk' && (
        <g>
          <path d="M -5 -7 L 5 -7 L 4 8 L -4 8 Z" fill="var(--liquid)" stroke="var(--accent)" strokeWidth={1.6} strokeLinejoin="round" />
          <line x1={-4.5} y1={-2} x2={4.5} y2={-2} stroke="var(--accent)" strokeWidth={1.4} />
        </g>
      )}

      {icon === 'leafy' && (
        <g>
          <path d="M -7 6 Q -7 -7 7 -7 Q 7 7 -7 6 Z" fill="var(--success-soft)" stroke="var(--fwd)" strokeWidth={1.6} strokeLinejoin="round" />
          <line x1={-7} y1={6} x2={4} y2={-4} stroke="var(--fwd)" strokeWidth={1.4} strokeLinecap="round" />
        </g>
      )}

      {icon === 'oil' && (
        <g>
          <path d="M 0 -8 Q 6 0 6 4 A 6 6 0 1 1 -6 4 Q -6 0 0 -8 Z" fill="var(--el-S)" fillOpacity={0.6} stroke="var(--caution)" strokeWidth={1.6} />
        </g>
      )}

      {icon === 'yeast' && (
        <g>
          <circle cx={-3.5} cy={-2} r={3.5} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.4} />
          <circle cx={3.5} cy={1} r={4} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.4} />
          <circle cx={-1} cy={4.5} r={3} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.4} />
        </g>
      )}

      {icon === 'meat' && (
        <g>
          <ellipse cx={0} cy={0} rx={8} ry={5.5} fill="var(--proton)" fillOpacity={0.35} stroke="var(--proton)" strokeWidth={1.6} />
          <circle cx={-2} cy={0} r={2.2} fill="var(--surface)" />
        </g>
      )}
    </g>
  )
}
