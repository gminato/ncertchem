'use client'

import { useState } from 'react'
import { Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import {
  REACTION_TABS,
  resolveAnilineLabOutcome,
  type AnilineReactionId,
  type NitrogenStateTone,
  type ProtectionMode,
} from '@/lib/chem/c12-u9-s6-aniline-eas'
import {
  AmideResonanceDiagram,
  AromaticRing,
  NitrationBarChart,
  ReactionArrow,
} from '@/components/animations/c12-unit9/s6-eas/AnilineRingSvg'
import styles from './aniline-eas-lab.module.css'

const STAGE_W = 640
const MAIN_H = 264
const DETAIL_H = 190

function badgeToneClass(tone: NitrogenStateTone): string {
  switch (tone) {
    case 'activating':
      return styles.badgeActivating
    case 'moderated':
      return styles.badgeModerated
    case 'meta':
      return styles.badgeMeta
    case 'blocked':
      return styles.badgeBlocked
  }
}

function PrimaryReactionStage({
  reaction,
  mode,
  stepIndex,
}: {
  reaction: AnilineReactionId
  mode: ProtectionMode
  stepIndex: 0 | 1 | 2
}) {
  // 1. Direct Bromination
  if (reaction === 'bromination' && mode === 'direct') {
    return (
      <svg
        viewBox={`0 0 ${STAGE_W} ${MAIN_H}`}
        role="img"
        aria-label="Direct bromination of aniline with 3 Br2 in bromine water at room temperature gives 2,4,6-tribromoaniline and 3 HBr"
        className={styles.svg}
      >
        <AromaticRing
          cx={94}
          cy={120}
          r={36}
          highlightOP
          showLonePair
          substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
          name="Aniline"
          nameY={190}
        />
        <text
          x={172}
          y={120}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--el-Br)"
        >
          + 3 Br₂
        </text>
        <ReactionArrow
          x1={220}
          x2={340}
          y={120}
          above="Br₂ / H₂O"
          below="Room temp"
        />
        <AromaticRing
          cx={438}
          cy={120}
          r={36}
          substituents={[
            { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
            { pos: 2, label: 'Br', color: 'var(--el-Br)' },
            { pos: 4, label: 'Br', color: 'var(--el-Br)' },
            { pos: 6, label: 'Br', color: 'var(--el-Br)' },
          ]}
          name="2,4,6-Tribromoaniline"
          sublabel="White precipitate"
          nameY={214}
        />
        <text
          x={568}
          y={120}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--fg-muted)"
        >
          + 3 HBr
        </text>
      </svg>
    )
  }

  // 2. Protected Bromination (3 steps)
  if (reaction === 'bromination' && mode === 'protected') {
    if (stepIndex === 0) {
      return (
        <svg
          viewBox={`0 0 ${STAGE_W} ${MAIN_H}`}
          role="img"
          aria-label="Step 1: Acetylation of aniline with acetic anhydride and pyridine gives acetanilide"
          className={styles.svg}
        >
          <AromaticRing
            cx={146}
            cy={122}
            r={38}
            showLonePair
            substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
            name="Aniline"
            nameY={198}
          />
          <ReactionArrow
            x1={222}
            x2={402}
            y={122}
            above="(CH₃CO)₂O"
            below="Pyridine"
          />
          <AromaticRing
            cx={492}
            cy={122}
            r={38}
            stericShield
            substituents={[{ pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' }]}
            name="Acetanilide"
            sublabel="N-Phenylethanamide"
            nameY={198}
          />
        </svg>
      )
    }
    if (stepIndex === 1) {
      return (
        <svg
          viewBox={`0 0 ${STAGE_W} ${MAIN_H}`}
          role="img"
          aria-label="Step 2: Bromination of acetanilide with Br2 in acetic acid yields 4-bromoacetanilide as the major product"
          className={styles.svg}
        >
          <AromaticRing
            cx={146}
            cy={116}
            r={36}
            stericShield
            substituents={[{ pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' }]}
            name="Acetanilide"
            nameY={192}
          />
          <ReactionArrow
            x1={224}
            x2={402}
            y={116}
            above="Br₂"
            below="CH₃COOH"
          />
          <AromaticRing
            cx={492}
            cy={116}
            r={36}
            stericShield
            substituents={[
              { pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' },
              { pos: 4, label: 'Br', color: 'var(--el-Br)' },
            ]}
            name="4-Bromoacetanilide"
            sublabel="Major para isomer"
            nameY={214}
          />
        </svg>
      )
    }
    return (
      <svg
        viewBox={`0 0 ${STAGE_W} ${MAIN_H}`}
        role="img"
        aria-label="Step 3: Hydrolysis of 4-bromoacetanilide with OH- or H+ yields 4-bromoaniline"
        className={styles.svg}
      >
        <AromaticRing
          cx={146}
          cy={116}
          r={36}
          substituents={[
            { pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' },
            { pos: 4, label: 'Br', color: 'var(--el-Br)' },
          ]}
          name="4-Bromoacetanilide"
          nameY={214}
        />
        <ReactionArrow
          x1={226}
          x2={402}
          y={116}
          above="OH⁻ or H⁺"
          below="Hydrolysis"
        />
        <AromaticRing
          cx={492}
          cy={116}
          r={36}
          showLocants
          substituents={[
            { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
            { pos: 4, label: 'Br', color: 'var(--el-Br)' },
          ]}
          name="4-Bromoaniline"
          sublabel="Pure monosubstituted product"
          nameY={214}
        />
      </svg>
    )
  }

  // 3. Direct Nitration
  if (reaction === 'nitration' && mode === 'direct') {
    return (
      <svg
        viewBox={`0 0 ${STAGE_W} ${MAIN_H}`}
        role="img"
        aria-label="Direct nitration of aniline with HNO3 and H2SO4 at 288 K yields 51 percent p-nitroaniline, 47 percent m-nitroaniline, and 2 percent o-nitroaniline"
        className={styles.svg}
      >
        <AromaticRing
          cx={66}
          cy={118}
          r={28}
          substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
          name="Aniline"
          nameY={190}
          fontSize={15}
        />
        <ReactionArrow
          x1={112}
          x2={230}
          y={118}
          above="HNO₃, H₂SO₄"
          below="288 K"
          fontSize={15}
        />
        <AromaticRing
          cx={286}
          cy={118}
          r={26}
          substituents={[
            { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
            { pos: 4, label: 'NO₂', color: 'var(--atom-o)' },
          ]}
          name="para"
          sublabel="51%"
          nameY={204}
          fontSize={15}
        />
        <text
          x={354}
          y={118}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={18}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--fg-muted)"
        >
          +
        </text>
        <AromaticRing
          cx={418}
          cy={118}
          r={26}
          substituents={[
            { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
            { pos: 3, label: 'NO₂', color: 'var(--atom-o)' },
          ]}
          name="meta"
          sublabel="47%"
          nameY={204}
          fontSize={15}
        />
        <text
          x={498}
          y={118}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={18}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--fg-muted)"
        >
          +
        </text>
        <AromaticRing
          cx={560}
          cy={118}
          r={26}
          substituents={[
            { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
            { pos: 2, label: 'NO₂', color: 'var(--atom-o)' },
          ]}
          name="ortho"
          sublabel="2%"
          nameY={204}
          fontSize={15}
        />
      </svg>
    )
  }

  // 4. Protected Nitration (3 steps)
  if (reaction === 'nitration' && mode === 'protected') {
    if (stepIndex === 0) {
      return (
        <svg
          viewBox={`0 0 ${STAGE_W} ${MAIN_H}`}
          role="img"
          aria-label="Step 1: Acetylation of aniline to acetanilide prevents protonation"
          className={styles.svg}
        >
          <AromaticRing
            cx={146}
            cy={122}
            r={38}
            showLonePair
            substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
            name="Aniline"
            nameY={198}
          />
          <ReactionArrow
            x1={222}
            x2={402}
            y={122}
            above="(CH₃CO)₂O"
            below="Pyridine"
          />
          <AromaticRing
            cx={492}
            cy={122}
            r={38}
            substituents={[{ pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' }]}
            name="Acetanilide"
            sublabel="Resists protonation"
            nameY={198}
          />
        </svg>
      )
    }
    if (stepIndex === 1) {
      return (
        <svg
          viewBox={`0 0 ${STAGE_W} ${MAIN_H}`}
          role="img"
          aria-label="Step 2: Nitration of acetanilide with HNO3 and H2SO4 at 288 K yields p-nitroacetanilide"
          className={styles.svg}
        >
          <AromaticRing
            cx={146}
            cy={116}
            r={36}
            stericShield
            substituents={[{ pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' }]}
            name="Acetanilide"
            nameY={192}
          />
          <ReactionArrow
            x1={224}
            x2={402}
            y={116}
            above="HNO₃, H₂SO₄"
            below="288 K"
          />
          <AromaticRing
            cx={492}
            cy={116}
            r={36}
            substituents={[
              { pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' },
              { pos: 4, label: 'NO₂', color: 'var(--atom-o)' },
            ]}
            name="p-Nitroacetanilide"
            sublabel="Major product"
            nameY={214}
          />
        </svg>
      )
    }
    return (
      <svg
        viewBox={`0 0 ${STAGE_W} ${MAIN_H}`}
        role="img"
        aria-label="Step 3: Hydrolysis of p-nitroacetanilide gives pure p-nitroaniline"
        className={styles.svg}
      >
        <AromaticRing
          cx={146}
          cy={116}
          r={36}
          substituents={[
            { pos: 1, label: 'NHCOCH₃', color: 'var(--atom-n)', anchor: 'start' },
            { pos: 4, label: 'NO₂', color: 'var(--atom-o)' },
          ]}
          name="p-Nitroacetanilide"
          nameY={214}
        />
        <ReactionArrow
          x1={226}
          x2={402}
          y={116}
          above="OH⁻ or H⁺"
          below="Hydrolysis"
        />
        <AromaticRing
          cx={492}
          cy={116}
          r={36}
          substituents={[
            { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
            { pos: 4, label: 'NO₂', color: 'var(--atom-o)' },
          ]}
          name="p-Nitroaniline"
          sublabel="Clean para derivative"
          nameY={214}
        />
      </svg>
    )
  }

  // 5. Sulphonation (3 steps)
  if (reaction === 'sulphonation') {
    if (stepIndex === 0) {
      return (
        <svg
          viewBox={`0 0 ${STAGE_W} ${MAIN_H}`}
          role="img"
          aria-label="Step 1: Aniline reacts with concentrated H2SO4 to form anilinium hydrogensulphate"
          className={styles.svg}
        >
          <AromaticRing
            cx={146}
            cy={122}
            r={38}
            showLonePair
            substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
            name="Aniline"
            nameY={198}
          />
          <ReactionArrow
            x1={222}
            x2={402}
            y={122}
            above="Conc. H₂SO₄"
            below="Acid-base salt"
          />
          <AromaticRing
            cx={492}
            cy={122}
            r={38}
            deactivated
            substituents={[{ pos: 1, label: 'NH₃⁺', counterion: 'HSO₄⁻', color: 'var(--acid)', anchor: 'start' }]}
            name="Anilinium hydrogensulphate"
            nameY={198}
          />
        </svg>
      )
    }
    if (stepIndex === 1) {
      return (
        <svg
          viewBox={`0 0 ${STAGE_W} ${MAIN_H}`}
          role="img"
          aria-label="Step 2: Heating anilinium hydrogensulphate at 453 to 473 K gives sulphanilic acid"
          className={styles.svg}
        >
          <AromaticRing
            cx={146}
            cy={116}
            r={36}
            deactivated
            substituents={[{ pos: 1, label: 'NH₃⁺', counterion: 'HSO₄⁻', color: 'var(--acid)', anchor: 'start' }]}
            name="Anilinium hydrogensulphate"
            nameY={198}
          />
          <ReactionArrow
            x1={232}
            x2={402}
            y={116}
            above="H₂SO₄"
            below="453-473 K"
          />
          <AromaticRing
            cx={492}
            cy={116}
            r={36}
            substituents={[
              { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
              { pos: 4, label: 'SO₃H', color: 'var(--atom-s)' },
            ]}
            name="Sulphanilic acid"
            sublabel="p-Aminobenzenesulphonic acid"
            nameY={214}
          />
        </svg>
      )
    }
    return (
      <svg
        viewBox={`0 0 ${STAGE_W} ${MAIN_H}`}
        role="img"
        aria-label="Step 3: Sulphanilic acid equilibrates with its dipolar zwitterion by internal proton transfer"
        className={styles.svg}
      >
        <AromaticRing
          cx={156}
          cy={116}
          r={36}
          substituents={[
            { pos: 1, label: 'NH₂', color: 'var(--atom-n)' },
            { pos: 4, label: 'SO₃H', color: 'var(--atom-s)' },
          ]}
          name="Sulphanilic acid"
          sublabel="Neutral form"
          nameY={214}
        />
        <ReactionArrow
          x1={238}
          x2={398}
          y={116}
          above="Internal H⁺ shift"
          below="Equilibrium"
          equilibrium
        />
        <AromaticRing
          cx={484}
          cy={116}
          r={36}
          substituents={[
            { pos: 1, label: 'NH₃⁺', color: 'var(--atom-n)' },
            { pos: 4, label: 'SO₃⁻', color: 'var(--atom-s)' },
          ]}
          name="Zwitterion"
          sublabel="Dipolar ion"
          nameY={214}
        />
      </svg>
    )
  }

  // 6. Friedel-Crafts Failure
  return (
    <svg
      viewBox={`0 0 ${STAGE_W} ${MAIN_H}`}
      role="img"
      aria-label="Aniline forms a salt with anhydrous AlCl3 placing a positive charge on nitrogen and blocking Friedel-Crafts alkylation or acetylation"
      className={styles.svg}
    >
      <AromaticRing
        cx={96}
        cy={124}
        r={34}
        showLonePair
        substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
        name="Aniline"
        sublabel="Lewis base"
        nameY={190}
      />
      <text
        x={182}
        y={104}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--caution)"
      >
        + AlCl₃
      </text>
      <ReactionArrow x1={222} x2={304} y={124} above="Salt" />
      <AromaticRing
        cx={386}
        cy={124}
        r={34}
        deactivated
        substituents={[{ pos: 1, label: 'NH₂⁺-AlCl₃⁻', color: 'var(--acid)', anchor: 'start' }]}
        name="Aniline-AlCl₃ salt"
        sublabel="Strong deactivation"
        nameY={190}
      />
      <ReactionArrow
        x1={466}
        x2={606}
        y={124}
        above="R-X / RCOCl"
        below="Reaction blocked"
        blocked
      />
    </svg>
  )
}

function DetailStage({
  reaction,
  mode,
  showElectronic,
}: {
  reaction: AnilineReactionId
  mode: ProtectionMode
  showElectronic: boolean
}) {
  if (!showElectronic && reaction === 'nitration' && mode === 'direct') {
    return (
      <div className={styles.svgCard}>
        <svg
          viewBox={`0 0 ${STAGE_W} ${DETAIL_H}`}
          role="img"
          aria-label="Direct nitration isomer percentages: 51 percent para, 47 percent meta, 2 percent ortho"
          className={styles.svg}
        >
          <text
            x={STAGE_W / 2}
            y={22}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={16}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--fg)"
          >
            NCERT Direct Nitration Distribution at 288 K
          </text>
          <NitrationBarChart x={56} y={42} width={528} />
        </svg>
      </div>
    )
  }

  if (!showElectronic) return null

  // Electronic State views
  if (mode === 'protected' && (reaction === 'bromination' || reaction === 'nitration')) {
    return (
      <div className={styles.svgCard}>
        <svg
          viewBox={`0 0 ${STAGE_W} ${DETAIL_H}`}
          role="img"
          aria-label="Electronic state of acetanilide: amide resonance shares nitrogen lone pair with carbonyl oxygen"
          className={styles.svg}
        >
          <text
            x={STAGE_W / 2}
            y={22}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={16}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--fg)"
          >
            Electronic State: Amide Resonance Moderates Activation
          </text>
          <AmideResonanceDiagram x={64} y={46} width={512} />
        </svg>
      </div>
    )
  }

  if (reaction === 'bromination' && mode === 'direct') {
    return (
      <div className={styles.svgCard}>
        <svg
          viewBox={`0 0 ${STAGE_W} ${DETAIL_H}`}
          role="img"
          aria-label="Electronic state of aniline: strong +R donation from NH2 creates delta minus electron density at ortho and para carbons"
          className={styles.svg}
        >
          <text
            x={STAGE_W / 2}
            y={22}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={16}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--fg)"
          >
            Electronic State: +R Donation Concentrates Density at C-2, C-4, C-6
          </text>
          <AromaticRing
            cx={126}
            cy={114}
            r={30}
            pattern="quinoid-o1"
            negativeAt={2}
            substituents={[{ pos: 1, label: 'NH₂⁺', color: 'var(--atom-n)', doubleBond: true }]}
            fontSize={15}
          />
          <AromaticRing
            cx={320}
            cy={114}
            r={30}
            pattern="quinoid-p"
            negativeAt={4}
            substituents={[{ pos: 1, label: 'NH₂⁺', color: 'var(--atom-n)', doubleBond: true }]}
            fontSize={15}
          />
          <AromaticRing
            cx={514}
            cy={114}
            r={30}
            pattern="quinoid-o2"
            negativeAt={6}
            substituents={[{ pos: 1, label: 'NH₂⁺', color: 'var(--atom-n)', doubleBond: true }]}
            fontSize={15}
          />
        </svg>
      </div>
    )
  }

  if (reaction === 'nitration' && mode === 'direct') {
    return (
      <div className={styles.svgCard}>
        <svg
          viewBox={`0 0 ${STAGE_W} ${DETAIL_H}`}
          role="img"
          aria-label="Electronic state in strong acid: protonation turns o/p-directing aniline into meta-directing anilinium ion"
          className={styles.svg}
        >
          <text
            x={STAGE_W / 2}
            y={22}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={16}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--fg)"
          >
            Electronic State: Protonation Flips Orientation to Meta
          </text>
          <AromaticRing
            cx={164}
            cy={112}
            r={30}
            highlightOP
            showLonePair
            substituents={[{ pos: 1, label: 'NH₂', color: 'var(--atom-n)' }]}
            name="o/p-directing"
            nameY={168}
            fontSize={15}
          />
          <ReactionArrow x1={236} x2={404} y={112} above="+ H⁺ (strong acid)" below="No lone pair left" />
          <AromaticRing
            cx={476}
            cy={112}
            r={30}
            deactivated
            highlightMeta
            substituents={[{ pos: 1, label: 'NH₃⁺', color: 'var(--acid)' }]}
            name="meta-directing (47%)"
            nameY={168}
            fontSize={15}
          />
        </svg>
      </div>
    )
  }

  if (reaction === 'sulphonation') {
    return (
      <div className={styles.svgCard}>
        <svg
          viewBox={`0 0 ${STAGE_W} ${DETAIL_H}`}
          role="img"
          aria-label="Electronic state of sulphanilic acid: internal proton transfer from acidic SO3H to basic NH2 forms dipolar zwitterion"
          className={styles.svg}
        >
          <text
            x={STAGE_W / 2}
            y={22}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={16}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--fg)"
          >
            Electronic State: Internal Acid-Base Proton Transfer
          </text>
          <rect
            x={56}
            y={52}
            width={528}
            height={116}
            rx={12}
            fill="var(--surface-raised)"
            stroke="var(--border)"
            strokeWidth={1.5}
          />
          <text
            x={STAGE_W / 2}
            y={94}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={16}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--fg)"
          >
            H₂N-C₆H₄-SO₃H  ⇌  ⁺H₃N-C₆H₄-SO₃⁻ (Zwitterion)
          </text>
          <text
            x={STAGE_W / 2}
            y={132}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={15}
            fontFamily="var(--font-sans)"
            fill="var(--fg-muted)"
          >
            Basic -NH₂ accepts H⁺ donated by the acidic -SO₃H group on the same molecule
          </text>
        </svg>
      </div>
    )
  }

  return (
    <div className={styles.svgCard}>
      <svg
        viewBox={`0 0 ${STAGE_W} ${DETAIL_H}`}
        role="img"
        aria-label="Electronic state in Friedel-Crafts: Lewis acid AlCl3 accepts nitrogen lone pair forming a positively charged deactivating group"
        className={styles.svg}
      >
        <text
          x={STAGE_W / 2}
          y={22}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--fg)"
        >
          Electronic State: Lewis Acid-Base Salt Locks the Ring
        </text>
        <rect
          x={56}
          y={52}
          width={528}
          height={116}
          rx={12}
          fill="var(--surface-raised)"
          stroke="var(--acid)"
          strokeWidth={1.5}
        />
        <text
          x={STAGE_W / 2}
          y={94}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--acid)"
        >
          C₆H₅-N̈H₂ + AlCl₃  →  C₆H₅-NH₂⁺-AlCl₃⁻ (Deactivated)
        </text>
        <text
          x={STAGE_W / 2}
          y={132}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontFamily="var(--font-sans)"
          fill="var(--fg-muted)"
        >
          Nitrogen gains a positive charge, withdrawing electrons and halting EAS
        </text>
      </svg>
    </div>
  )
}

export function AnilineEasLab({ reducedMotion: _reducedMotion }: SimulationProps) {
  const [reaction, setReaction] = useState<AnilineReactionId>('bromination')
  const [mode, setMode] = useState<ProtectionMode>('direct')
  const [stepIndex, setStepIndex] = useState<0 | 1 | 2>(0)
  const [showElectronic, setShowElectronic] = useState(false)

  const outcome = resolveAnilineLabOutcome(reaction, mode)
  const activeStep = outcome.hasMultiStep ? outcome.steps[stepIndex] : null

  const handleReactionChange = (next: AnilineReactionId) => {
    setReaction(next)
    setStepIndex(0)
  }

  const handleModeChange = (next: ProtectionMode) => {
    setMode(next)
    setStepIndex(0)
  }

  return (
    <div className={styles.wrap}>
      {/* Active state badges */}
      <div className={styles.badgeRow}>
        <span className={`${styles.badge} ${badgeToneClass(outcome.nitrogenStateTone)}`}>
          {outcome.nitrogenStateBadge}
        </span>
        <span className={styles.badge}>{outcome.conditionsBadge}</span>
      </div>

      {/* Primary Reaction SVG Stage */}
      <div className={styles.svgCard}>
        <PrimaryReactionStage reaction={reaction} mode={outcome.mode} stepIndex={stepIndex} />
      </div>

      {/* Step scrubber for multi-step pathways */}
      {outcome.hasMultiStep ? (
        <div className={styles.stepBar} role="group" aria-label="Reaction pathway steps">
          <span className={styles.stepBarLabel}>Step:</span>
          {outcome.steps.map((st) => (
            <button
              key={st.stepIndex}
              type="button"
              className={`${styles.stepBtn} ${stepIndex === st.stepIndex ? styles.stepBtnActive : ''}`}
              aria-pressed={stepIndex === st.stepIndex}
              onClick={() => setStepIndex(st.stepIndex)}
            >
              {st.shortLabel}
            </button>
          ))}
          {activeStep ? <p className={styles.stepNote}>{activeStep.explanation}</p> : null}
        </div>
      ) : null}

      {/* Secondary Detail SVG Stage (51/47/2 chart or Electronic State view) */}
      <DetailStage reaction={reaction} mode={outcome.mode} showElectronic={showElectronic} />

      {/* Readouts */}
      <div className={styles.readoutGrid}>
        <div className={styles.readoutCard}>
          <span className={styles.readoutTitle}>Major Product</span>
          <span className={styles.readoutValue}>{outcome.majorProduct}</span>
        </div>
        <div className={styles.readoutCard}>
          <span className={styles.readoutTitle}>By-products / Selectivity</span>
          <span className={styles.readoutValue}>{outcome.byProductsOrYield}</span>
        </div>
        <div className={styles.readoutCard}>
          <span className={styles.readoutTitle}>Observation &amp; Mechanism</span>
          <span className={styles.readoutValue}>{outcome.observation}</span>
        </div>
      </div>

      <SimulationControls>
        <div className={styles.controlsRow}>
          <div className={styles.controlGroup} role="group" aria-label="Reaction pathway">
            <span className={styles.controlLabel}>Reaction</span>
            <div className={styles.tabGroup}>
              {REACTION_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  data-reaction={tab.id}
                  className={`${styles.tabBtn} ${reaction === tab.id ? styles.tabBtnActive : ''}`}
                  aria-pressed={reaction === tab.id}
                  onClick={() => handleReactionChange(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {outcome.supportsProtection ? (
            <div className={styles.controlGroup} role="group" aria-label="Protection route">
              <span className={styles.controlLabel}>Route</span>
              <div className={styles.tabGroup}>
                <button
                  type="button"
                  data-route="direct"
                  className={`${styles.tabBtn} ${mode === 'direct' ? styles.tabBtnActive : ''}`}
                  aria-pressed={mode === 'direct'}
                  onClick={() => handleModeChange('direct')}
                >
                  Direct (-NH₂)
                </button>
                <button
                  type="button"
                  data-route="protected"
                  className={`${styles.tabBtn} ${mode === 'protected' ? styles.tabBtnActive : ''}`}
                  aria-pressed={mode === 'protected'}
                  onClick={() => handleModeChange('protected')}
                >
                  Protected (Acetanilide)
                </button>
              </div>
            </div>
          ) : null}

          <div className={styles.controlGroup}>
            <Toggle
              label="Show Electronic State"
              checked={showElectronic}
              onChange={setShowElectronic}
            />
          </div>
        </div>
      </SimulationControls>
    </div>
  )
}
