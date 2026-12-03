import type { ReactNode } from 'react'

const NEUTRAL = 'var(--bond)'

/** The cells of the small periodic table: [column, row, block]. */
const TABLE_CELLS: readonly (readonly [number, number, 's' | 'p' | 'd'])[] = [
  [0, 0, 's'],
  [7, 0, 'p'],
  ...[1, 2, 3, 4].flatMap((row) => [
    [0, row, 's'] as const,
    [1, row, 's'] as const,
    [5, row, 'p'] as const,
    [6, row, 'p'] as const,
    [7, row, 'p'] as const,
  ]),
  ...[3, 4].flatMap((row) => [
    [2, row, 'd'] as const,
    [3, row, 'd'] as const,
    [4, row, 'd'] as const,
  ]),
]

const BLOCK_FILL = { s: 'var(--spot-1)', p: 'var(--spot-2)', d: 'var(--spot-3)' } as const

/** One small drawing per Class 11 Unit, in a 64 by 64 box. Each uses the site's colour tokens. */
const GLYPHS: Readonly<Record<number, ReactNode>> = {
  // Unit 1, Some Basic Concepts of Chemistry: a flask of solution.
  1: (
    <>
      <path d="M19.5 38H44.5L51 50Q52.5 54 48 54H16Q11.5 54 13 50Z" fill="var(--liquid)" />
      <path d="M19.5 38H44.5" stroke="var(--liquid-edge)" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M26 10V26L13 50Q11.5 54 16 54H48Q52.5 54 51 50L38 26V10"
        fill="none"
        stroke={NEUTRAL}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M22.5 10H41.5" stroke={NEUTRAL} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="46.5" r="2.4" fill="var(--electron)" />
      <circle cx="33" cy="43.5" r="2.4" fill="var(--proton)" />
      <circle cx="40.5" cy="48" r="2.4" fill="var(--electron)" />
    </>
  ),
  // Unit 2, Structure of Atom: a nucleus, two orbits and two electrons.
  2: (
    <>
      <circle cx="32" cy="32" r="13" fill="none" stroke="var(--fg-subtle)" strokeWidth="1.4" opacity="0.7" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="var(--fg-subtle)" strokeWidth="1.4" opacity="0.7" />
      <circle cx="34.6" cy="33.6" r="4.6" fill="var(--neutron)" />
      <circle cx="30.2" cy="30.6" r="4.6" fill="var(--proton)" />
      <circle cx="41.96" cy="23.64" r="3.2" fill="var(--electron)" />
      <circle cx="11.22" cy="44" r="3.2" fill="var(--electron)" />
    </>
  ),
  // Unit 3, Classification of Elements: the s, d and p blocks of the periodic table.
  3: (
    <>
      {TABLE_CELLS.map(([col, row, block]) => (
        <rect
          key={`${col}-${row}`}
          x={4.25 + col * 7}
          y={15.25 + row * 7}
          width="5.5"
          height="5.5"
          rx="1.2"
          fill={BLOCK_FILL[block]}
        />
      ))}
    </>
  ),
  // Unit 4, Chemical Bonding: a bent water molecule with its two lone pairs.
  4: (
    <>
      <path d="M32 30L16.2 42.2M32 30L47.8 42.2" stroke={NEUTRAL} strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="16.2" cy="42.2" r="6.4" fill="var(--el-H)" stroke="var(--atom-rim)" strokeWidth="1" />
      <circle cx="47.8" cy="42.2" r="6.4" fill="var(--el-H)" stroke="var(--atom-rim)" strokeWidth="1" />
      <circle cx="32" cy="30" r="9.4" fill="var(--el-O)" />
      <circle cx="25.4" cy="16.8" r="1.7" fill="var(--lone-pair-edge)" />
      <circle cx="29.2" cy="15" r="1.7" fill="var(--lone-pair-edge)" />
      <circle cx="34.8" cy="15" r="1.7" fill="var(--lone-pair-edge)" />
      <circle cx="38.6" cy="16.8" r="1.7" fill="var(--lone-pair-edge)" />
    </>
  ),
  // Unit 5, Thermodynamics: heat goes into a gas, and the piston does work.
  5: (
    <>
      <path
        d="M17 16V48H47V16"
        fill="none"
        stroke={NEUTRAL}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="18.6" y="27" width="26.8" height="4.4" rx="1.2" fill="var(--fg-muted)" />
      <path d="M32 27V13" stroke="var(--work)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M32 6.5L27.4 13.6H36.6Z" fill="var(--work)" />
      <circle cx="24" cy="37" r="2" fill="var(--electron)" />
      <circle cx="33.5" cy="42.5" r="2" fill="var(--electron)" />
      <circle cx="40.5" cy="36.5" r="2" fill="var(--electron)" />
      <circle cx="26.5" cy="43.5" r="2" fill="var(--electron)" />
      <path
        d="M24 59q-2.6-1.8 0-3.6q2.6-1.8 0-3.6M32 59q-2.6-1.8 0-3.6q2.6-1.8 0-3.6M40 59q-2.6-1.8 0-3.6q2.6-1.8 0-3.6"
        fill="none"
        stroke="var(--heat)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </>
  ),
  // Unit 6, Equilibrium: the forward and reverse half-arrows.
  6: (
    <>
      <path
        d="M11 26H53L43.5 17.5"
        fill="none"
        stroke="var(--fwd)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M53 38H11L20.5 46.5"
        fill="none"
        stroke="var(--rev)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  // Unit 7, Redox Reactions: one atom passes an electron to another.
  7: (
    <>
      <circle cx="16" cy="42" r="10.5" fill="var(--ox)" />
      <circle cx="48" cy="42" r="10.5" fill="var(--red)" />
      <path d="M18 27Q32 7 44.2 25.4" fill="none" stroke="var(--e-arrow)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M46 28L39.9 24.9L45.2 21.3Z" fill="var(--e-arrow)" />
      <circle cx="31.4" cy="17.2" r="3.4" fill="var(--electron)" stroke="var(--surface-raised)" strokeWidth="1.4" />
    </>
  ),
  // Unit 8, Organic Chemistry: tetrahedral carbon, with a wedge bond and a dashed bond.
  8: (
    <>
      <path d="M32 34V12M32 34L13 45" stroke={NEUTRAL} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M32 34L44.6 53.1L49.4 48.9Z" fill={NEUTRAL} />
      <path
        d="M38.3 36.9L38.9 33.5M41.5 37.9L42.3 33.7M44.7 39L45.7 33.8M48 40L49 34"
        stroke={NEUTRAL}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="32" cy="11" r="4.6" fill="var(--el-H)" stroke="var(--atom-rim)" strokeWidth="1" />
      <circle cx="12.4" cy="45.4" r="4.6" fill="var(--el-H)" stroke="var(--atom-rim)" strokeWidth="1" />
      <circle cx="47" cy="51" r="4.6" fill="var(--el-H)" stroke="var(--atom-rim)" strokeWidth="1" />
      <circle cx="53.4" cy="37.9" r="4.6" fill="var(--el-H)" stroke="var(--atom-rim)" strokeWidth="1" />
      <circle cx="32" cy="34" r="7.4" fill="var(--el-C)" />
    </>
  ),
  // Unit 9, Hydrocarbons: the benzene ring.
  9: (
    <>
      <path
        d="M32 11L50.2 21.5V42.5L32 53L13.8 42.5V21.5Z"
        fill="none"
        stroke="var(--sigma-bond)"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="11.5" fill="none" stroke="var(--pi-lobe)" strokeWidth="2.6" />
    </>
  ),
}

/** Small drawings for Class 12 Units, in a 64 by 64 box. */
const CLASS_12_GLYPHS: Readonly<Record<number, ReactNode>> = {
  // Class 12 Unit 1, Solutions: two chambers separated by a semipermeable membrane, with solute particles and rising vapour.
  1: (
    <>
      <rect x="10" y="26" width="21" height="26" rx="2" fill="var(--liquid)" />
      <rect x="33" y="18" width="21" height="34" rx="2" fill="var(--accent-soft)" />
      <path d="M10 26H31M33 18H54" stroke="var(--liquid-edge)" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M10 14V52H54V14"
        fill="none"
        stroke={NEUTRAL}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="32"
        y1="14"
        x2="32"
        y2="52"
        stroke="var(--accent)"
        strokeWidth="2.2"
        strokeDasharray="3.5 3"
      />
      <circle cx="40" cy="30" r="2.6" fill="var(--spot-2)" />
      <circle cx="47" cy="39" r="2.6" fill="var(--spot-2)" />
      <circle cx="39" cy="44" r="2.6" fill="var(--spot-2)" />
      <circle cx="20" cy="37" r="2.2" fill="var(--liquid-edge)" />
      <path d="M24 37H35" stroke="var(--fwd)" strokeWidth="2" strokeLinecap="round" />
      <path d="M37.5 37L33 34.4V39.6Z" fill="var(--fwd)" />
    </>
  ),
  // Class 12 Unit 2, Electrochemistry: a Daniell cell, two half-filled beakers with an arched salt bridge, electrodes and a small meter.
  2: (
    <>
      <path d="M8 22V52H26V22" fill="none" stroke={NEUTRAL} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M38 22V52H56V22" fill="none" stroke={NEUTRAL} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="9" y="36" width="16" height="15" rx="1" fill="var(--liquid)" />
      <rect x="39" y="36" width="16" height="15" rx="1" fill="var(--liquid)" />
      <path d="M17 36C17 8 47 8 47 36" fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="17" y1="16" x2="17" y2="44" stroke="var(--metal-zn)" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="47" y1="16" x2="47" y2="44" stroke="var(--metal-cu)" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="32" cy="9" r="3.6" fill="none" stroke={NEUTRAL} strokeWidth="1.8" />
    </>
  ),
  // Class 12 Unit 3, Chemical Kinetics: a concentration falling against time, with a small stopwatch.
  3: (
    <>
      <path d="M10 14V52H54" fill="none" stroke={NEUTRAL} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M14 20C22 20 26 40 34 44S46 49 52 50"
        fill="none"
        stroke="var(--kin-reactant)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="44" cy="30" r="7" fill="var(--surface)" stroke={NEUTRAL} strokeWidth="2" />
      <line x1="44" y1="30" x2="44" y2="25.5" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="44" y1="30" x2="47.5" y2="30" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="44" y1="20" x2="44" y2="17" stroke={NEUTRAL} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  // Class 12 Unit 4, The d- and f-Block Elements: ghosted s/p periodic frame highlighting the 4 d-series and detached 2 f-series.
  4: (
    <>
      <rect x="6" y="10.5" width="3.5" height="3.2" rx="1" fill="var(--fg-subtle)" opacity="0.38" />
      <rect x="54.5" y="10.5" width="3.5" height="3.2" rx="1" fill="var(--fg-subtle)" opacity="0.38" />
      <rect x="6" y="15" width="7.5" height="23.9" rx="1.5" fill="var(--fg-subtle)" opacity="0.38" />
      <rect x="47" y="15" width="11" height="23.9" rx="1.5" fill="var(--fg-subtle)" opacity="0.38" />
      <rect x="15.5" y="22.5" width="29.5" height="3.2" rx="1.4" fill="var(--db-3d)" />
      <rect x="15.5" y="26.9" width="29.5" height="3.2" rx="1.4" fill="var(--db-4d)" />
      <rect x="15.5" y="31.3" width="29.5" height="3.2" rx="1.4" fill="var(--db-5d)" />
      <rect x="15.5" y="35.7" width="29.5" height="3.2" rx="1.4" fill="var(--db-6d)" />
      <rect x="13" y="44" width="38" height="3.4" rx="1.5" fill="var(--db-ln)" />
      <rect x="13" y="49" width="38" height="3.4" rx="1.5" fill="var(--db-an)" />
    </>
  ),
  // Class 12 Unit 5, Coordination Compounds: an octahedral [ML₆] complex inside coordination-sphere brackets.
  5: (
    <>
      <path
        d="M13 11H8V53H13M51 11H56V53H51"
        fill="none"
        stroke={NEUTRAL}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon
        points="21,26 43,26 48,38 16,38"
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M32 32L21 26M32 32L43 26"
        stroke={NEUTRAL}
        strokeWidth="1.8"
        strokeDasharray="2.2 2"
        strokeLinecap="round"
      />
      <path
        d="M32 12V52M32 32L16 38M32 32L48 38"
        stroke={NEUTRAL}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="21" cy="26" r="3.4" fill="var(--el-N)" />
      <circle cx="43" cy="26" r="3.4" fill="var(--el-N)" />
      <circle cx="32" cy="12" r="3.8" fill="var(--el-N)" />
      <circle cx="32" cy="52" r="3.8" fill="var(--el-N)" />
      <circle cx="16" cy="38" r="3.8" fill="var(--el-N)" />
      <circle cx="48" cy="38" r="3.8" fill="var(--el-N)" />
      <circle cx="32" cy="32" r="6" fill="var(--db-3d)" />
    </>
  ),
  // Class 12 Unit 6, Haloalkanes and Haloarenes: a polar tetrahedral C–X bond with a crossed-tail dipole arrow.
  6: (
    <>
      <path d="M26 26L15.5 12.5M26 26H47" stroke={NEUTRAL} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M26 26L12.5 34.5L15.8 38.6Z" fill={NEUTRAL} />
      <path
        d="M18.2 24.4V27.6M15.4 23.8V28.2M12.6 23.2V28.8"
        stroke={NEUTRAL}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="15.5" cy="12.5" r="3.8" fill="var(--el-H)" stroke="var(--atom-rim)" strokeWidth="1" />
      <circle cx="10.5" cy="26" r="3.5" fill="var(--el-H)" stroke="var(--atom-rim)" strokeWidth="1" />
      <circle cx="13.5" cy="37" r="3.8" fill="var(--el-H)" stroke="var(--atom-rim)" strokeWidth="1" />
      <circle cx="26" cy="26" r="6.6" fill="var(--el-C)" />
      <circle cx="47" cy="26" r="8.4" fill="var(--el-Cl)" />
      <path d="M18 49H48M24 44.5V53.5" stroke="var(--dipole)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M54 49L46.5 45V53Z" fill="var(--dipole)" />
    </>
  ),
  // Class 12 Unit 7, Alcohols, Phenols and Ethers: phenol (Ar–O–H) with bent crimson oxygen and lone pairs.
  7: (
    <>
      <path
        d="M21 24.5L32.7 31.25V44.75L21 51.5L9.3 44.75V31.25Z"
        fill="none"
        stroke={NEUTRAL}
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <circle cx="21" cy="38" r="7.8" fill="none" stroke="var(--pi-lobe)" strokeWidth="2.1" />
      <path
        d="M32.7 31.25L44.4 24.5L54 32.5"
        fill="none"
        stroke={NEUTRAL}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="54" cy="32.5" r="4.4" fill="var(--el-H)" stroke="var(--atom-rim)" strokeWidth="1" />
      <circle cx="44.4" cy="24.5" r="6.8" fill="var(--atom-o)" />
      <circle cx="38.6" cy="15.2" r="1.65" fill="var(--lone-pair-edge)" />
      <circle cx="42.1" cy="13.7" r="1.65" fill="var(--lone-pair-edge)" />
      <circle cx="46.7" cy="13.7" r="1.65" fill="var(--lone-pair-edge)" />
      <circle cx="50.2" cy="15.2" r="1.65" fill="var(--lone-pair-edge)" />
    </>
  ),
  // Class 12 Unit 8, Aldehydes, Ketones and Carboxylic Acids: a trigonal-planar polarised >C=O carbonyl with curved electron shift.
  8: (
    <>
      <circle cx="32" cy="43" r="10.2" fill="var(--delta-plus)" opacity="0.16" />
      <path
        d="M32 43L17.3 51.5M32 43L46.7 51.5"
        stroke={NEUTRAL}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M29.4 22V41M34.6 22V41"
        stroke={NEUTRAL}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M37.5 34Q50 32.5 46 24.5"
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path d="M44.2 21L48.4 24L44.1 26.1Z" fill="var(--e-arrow)" />
      <circle cx="32" cy="43" r="6.4" fill="var(--el-C)" />
      <circle cx="32" cy="22" r="7.4" fill="var(--atom-o)" />
      <circle cx="22.5" cy="15.6" r="1.7" fill="var(--lone-pair-edge)" />
      <circle cx="25.6" cy="12.6" r="1.7" fill="var(--lone-pair-edge)" />
      <circle cx="38.4" cy="12.6" r="1.7" fill="var(--lone-pair-edge)" />
      <circle cx="41.5" cy="15.6" r="1.7" fill="var(--lone-pair-edge)" />
    </>
  ),
  // Class 12 Unit 9, Amines: a trigonal-pyramidal sp³ nitrogen (R–NH₂) crowned by an sp³ lone-pair orbital lobe.
  9: (
    <>
      <path
        d="M32 30C19.5 22 20.5 9.5 32 9.5C43.5 9.5 44.5 22 32 30Z"
        fill="var(--lone-pair)"
        fillOpacity="0.26"
        stroke="var(--lone-pair-edge)"
        strokeOpacity="0.6"
        strokeWidth="1.4"
        strokeDasharray="2.4 2"
        strokeLinejoin="round"
      />
      <circle cx="29.3" cy="16.5" r="1.7" fill="var(--lone-pair-edge)" />
      <circle cx="34.7" cy="16.5" r="1.7" fill="var(--lone-pair-edge)" />
      <polygon
        points="13,42 29,53 51,41"
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeDasharray="2.4 2.2"
        strokeLinejoin="round"
      />
      <path d="M32 33L13 42" stroke={NEUTRAL} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M32 33L26.8 52.2L31.4 53Z" fill={NEUTRAL} />
      <path
        d="M38.8 37.4L39.9 34.8M42.3 39.2L43.8 35.8M45.8 41L47.7 36.8"
        stroke={NEUTRAL}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="13" cy="42" r="5.2" fill="var(--el-C)" />
      <circle cx="29" cy="53" r="4.2" fill="var(--el-H)" stroke="var(--atom-rim)" strokeWidth="1" />
      <circle cx="51" cy="41" r="4.2" fill="var(--el-H)" stroke="var(--atom-rim)" strokeWidth="1" />
      <circle cx="32" cy="33" r="7" fill="var(--atom-n)" />
    </>
  ),
  // Class 12 Unit 10, Biomolecules: a DNA double helix with intertwined strands and complementary base-pair rungs.
  10: (
    <>
      <path d="M21.5 13.5H30.5M19.5 32H30.5M21.5 50.5H30.5" stroke="var(--ox)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M33.5 13.5H42.5M33.5 50.5H42.5" stroke="var(--fwd)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M23.5 26.8H30.5M33.5 37.2H40.5" stroke="var(--rev)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M33.5 26.8H40.5M23.5 37.2H30.5" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M33.5 32H44.5" stroke="var(--fwd)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M46 10C46 18 18 24 18 32" fill="none" stroke="var(--fwd)" strokeWidth="3" strokeLinecap="round" />
      <path d="M46 32C46 40 18 46 18 54" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
      <path d="M27 18.5L37 23.5M27 40.5L37 45.5" stroke="var(--surface-raised)" strokeWidth="6.4" strokeLinecap="round" />
      <path d="M18 10C18 18 46 24 46 32" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
      <path d="M18 32C18 40 46 46 46 54" fill="none" stroke="var(--fwd)" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
}

export interface UnitGlyphProps {
  /** Class number, 11 or 12. Defaults to 11. */
  cls?: 11 | 12
  /** Unit number within the class. */
  unit: number
  className?: string
}

/** A small decorative drawing for a Unit. It is hidden from screen readers: the Unit title says the same. */
export function UnitGlyph({ cls = 11, unit, className }: UnitGlyphProps) {
  const glyph = cls === 12 ? CLASS_12_GLYPHS[unit] : GLYPHS[unit]
  if (!glyph) return null
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      {glyph}
    </svg>
  )
}
