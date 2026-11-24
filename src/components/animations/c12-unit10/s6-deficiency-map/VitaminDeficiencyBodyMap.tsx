'use client'

import {
  DEFICIENCY_SCROLLY_STEPS,
  clampStep,
} from '@/lib/chem/c12-u10-s6-vitamins'
import styles from '../s6-solubility-storage/VitaminScrolly.module.css'
import { SourceIcon, TargetOrganArt } from './VitaminTargetArt'

export interface VitaminDeficiencyBodyMapProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 560
const H = 450
const FONT = 'var(--font-sans)'

const STEP_ALT = [
  'Vitamin A deficiency causing xerophthalmia corneal hardening and night blindness compared with Vitamin B2 riboflavin deficiency causing cheilosis lip-corner fissures, digestive disorders, and burning skin',
  'Vitamin B1 thiamine deficiency causing beri beri appetite loss and retarded growth compared with Vitamin B6 pyridoxine deficiency causing neural convulsions',
  'Quad panel separating Vitamin B12 pernicious anaemia with low-haemoglobin RBCs, Vitamin E RBC fragility and muscular weakness, Vitamin C scurvy bleeding gums, and Vitamin K increased blood clotting time',
  'Vitamin D synthesis from sunlight, fish, and egg yolk, contrasting rickets bone deformities in children with osteomalacia soft bones and joint pain in adults',
] as const

function Step0OcularEpithelial() {
  return (
    <>
      <text x={W / 2} y={22} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Ocular &amp; Epithelial Deficiencies (A vs B₂)
      </text>
      <text x={W / 2} y={46} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        Eye cornea &amp; vision vs mouth corners, digestion &amp; skin
      </text>

      {/* Left card: Vitamin A */}
      <rect x={18} y={66} width={252} height={330} rx={14} fill="var(--surface-raised)" stroke="var(--caution)" strokeWidth={1.6} />
      <text x={144} y={88} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Vitamin A
      </text>
      <text x={144} y={110} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--caution)">
        Fat-soluble
      </text>

      <TargetOrganArt organ="eye" state="deficiency" cx={144} cy={176} scale={1.14} />

      <text x={144} y={246} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        Xerophthalmia
      </text>
      <text x={144} y={268} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        (hardening of eye cornea)
      </text>
      <text x={144} y={294} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
        Night blindness
      </text>

      <rect x={30} y={322} width={228} height={58} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={144} y={341} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        Fish liver oil, carrots,
      </text>
      <text x={144} y={363} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        butter, and milk
      </text>

      {/* Right card: Vitamin B2 (Riboflavin) */}
      <rect x={290} y={66} width={252} height={330} rx={14} fill="var(--surface-raised)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={416} y={88} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Vitamin B₂ (Riboflavin)
      </text>
      <text x={416} y={110} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--accent)">
        Water-soluble
      </text>

      <TargetOrganArt organ="epithelium" state="deficiency" cx={416} cy={176} scale={1.12} />

      <text x={416} y={246} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        Cheilosis
      </text>
      <text x={416} y={268} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        (fissured mouth/lip corners)
      </text>
      <text x={416} y={294} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--heat)">
        GI distress &amp; burning skin
      </text>

      <rect x={302} y={322} width={228} height={58} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={416} y={341} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        Milk, eggwhite,
      </text>
      <text x={416} y={363} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        liver, and kidney
      </text>

      <text x={W / 2} y={424} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        Table 10.3 separates eye health (A) from mouth &amp; skin (B₂).
      </text>
    </>
  )
}

function Step1GrowthNeural() {
  return (
    <>
      <text x={W / 2} y={22} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Growth &amp; Neural Control (B₁ vs B₆)
      </text>
      <text x={W / 2} y={46} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        Two unstored B vitamins sharing yeast, milk, and cereal sources
      </text>

      {/* Left card: Vitamin B1 (Thiamine) */}
      <rect x={18} y={66} width={252} height={330} rx={14} fill="var(--surface-raised)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={144} y={88} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Vitamin B₁ (Thiamine)
      </text>
      <text x={144} y={110} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--accent)">
        Water-soluble (not stored)
      </text>

      <TargetOrganArt organ="growth" state="deficiency" cx={144} cy={176} scale={1.14} />

      <text x={144} y={248} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        Beri beri
      </text>
      <text x={144} y={272} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        Loss of appetite
      </text>
      <text x={144} y={294} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        Retarded growth
      </text>

      <rect x={30} y={322} width={228} height={58} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={144} y={341} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        Yeast, milk, green
      </text>
      <text x={144} y={363} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        vegetables, and cereals
      </text>

      {/* Right card: Vitamin B6 (Pyridoxine) */}
      <rect x={290} y={66} width={252} height={330} rx={14} fill="var(--surface-raised)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={416} y={88} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Vitamin B₆ (Pyridoxine)
      </text>
      <text x={416} y={110} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--accent)">
        Water-soluble (not stored)
      </text>

      <TargetOrganArt organ="nerve" state="deficiency" cx={416} cy={176} scale={1.12} />

      <text x={416} y={248} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        Convulsions
      </text>
      <text x={416} y={272} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        Erratic neural firing
      </text>
      <text x={416} y={294} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        (acute neurological deficit)
      </text>

      <rect x={302} y={322} width={228} height={58} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={416} y={341} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        Yeast, milk, egg yolk,
      </text>
      <text x={416} y={363} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        cereals, and grams
      </text>

      <text x={W / 2} y={424} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        B₁ governs appetite &amp; growth; B₆ prevents neurological convulsions.
      </text>
    </>
  )
}

interface QuadTileProps {
  x: number
  y: number
  title: string
  badgeColor: string
  organ: 'rbc-hb' | 'rbc-muscle' | 'gums' | 'clotting'
  line1: string
  line2: string
  sources: string
}

function QuadTile({
  x,
  y,
  title,
  badgeColor,
  organ,
  line1,
  line2,
  sources,
}: QuadTileProps) {
  const w = 254
  const h = 164
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} fill="var(--surface-raised)" stroke={badgeColor} strokeWidth={1.6} />
      <text x={x + w / 2} y={y + 20} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        {title}
      </text>

      <TargetOrganArt organ={organ} state="deficiency" cx={x + 56} cy={y + 76} scale={0.68} />

      <text x={x + 114} y={y + 62} textAnchor="start" dominantBaseline="central" fontSize={14.5} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        {line1}
      </text>
      <text x={x + 114} y={y + 86} textAnchor="start" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        {line2}
      </text>

      <rect x={x + 10} y={y + 120} width={w - 20} height={32} rx={8} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.1} />
      <text x={x + w / 2} y={y + 136} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        {sources}
      </text>
    </g>
  )
}

function Step2HaematologyQuad() {
  return (
    <>
      <text x={W / 2} y={22} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Blood Cells, Gums &amp; Clotting (B₁₂, E, C, K)
      </text>
      <text x={W / 2} y={44} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        Four distinct haematology and vascular syndromes in Table 10.3
      </text>

      <QuadTile
        x={18}
        y={62}
        title="Vit B₁₂ (Stored exception)"
        badgeColor="var(--fwd)"
        organ="rbc-hb"
        line1="Pernicious"
        line2="anaemia (low Hb)"
        sources="Meat, fish, egg, curd"
      />

      <QuadTile
        x={288}
        y={62}
        title="Vit E (Fat-soluble)"
        badgeColor="var(--caution)"
        organ="rbc-muscle"
        line1="RBC fragility &"
        line2="muscle weakness"
        sources="Wheat germ, sunflower oil"
      />

      <QuadTile
        x={18}
        y={238}
        title="Vit C (Ascorbic acid)"
        badgeColor="var(--accent)"
        organ="gums"
        line1="Scurvy"
        line2="(bleeding gums)"
        sources="Citrus, amla, leafy veg"
      />

      <QuadTile
        x={288}
        y={238}
        title="Vit K (Fat-soluble)"
        badgeColor="var(--caution)"
        organ="clotting"
        line1="Increased blood"
        line2="clotting time"
        sources="Green leafy vegetables"
      />

      <text x={W / 2} y={424} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        Four distinct targets: Hb (B₁₂), RBC wall (E), gums (C), fibrin (K).
      </text>
    </>
  )
}

function Step3SunlightSkeleton() {
  return (
    <>
      <text x={W / 2} y={22} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Sunlight &amp; Bone Mineralisation (Vitamin D)
      </text>
      <text x={W / 2} y={46} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        Fat-soluble vitamin formed by sunlight + dietary fish and egg yolk
      </text>

      {/* Top Sources Strip */}
      <rect x={18} y={66} width={524} height={54} rx={12} fill="var(--surface-raised)" stroke="var(--caution)" strokeWidth={1.6} />
      <SourceIcon icon="sunlight" cx={64} cy={93} />
      <text x={84} y={93} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Sunlight
      </text>
      <text x={176} y={93} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        +
      </text>
      <SourceIcon icon="fish" cx={216} cy={93} />
      <text x={236} y={93} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Fish
      </text>
      <text x={304} y={93} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        +
      </text>
      <SourceIcon icon="egg" cx={340} cy={93} />
      <text x={360} y={93} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Egg yolk
      </text>
      <text x={486} y={93} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
        → Vit D
      </text>

      {/* Left Card: Children - Rickets */}
      <rect x={18} y={136} width={252} height={260} rx={14} fill="var(--surface-raised)" stroke="var(--caution)" strokeWidth={1.6} />
      <text x={144} y={160} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Children: Rickets
      </text>

      {/* Bowed long bones (rickets) */}
      <g transform="translate(144, 244)">
        <path
          d="M -38 -42 C -54 -14 -54 14 -38 42 L -22 42 C -36 14 -36 -14 -22 -42 Z"
          fill="var(--caution-soft)"
          stroke="var(--caution)"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <path
          d="M 22 -42 C 36 -14 36 14 22 42 L 38 42 C 54 14 54 -14 38 -42 Z"
          fill="var(--caution-soft)"
          stroke="var(--caution)"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <circle cx={-30} cy={-44} r={7} fill="var(--surface)" stroke="var(--caution)" strokeWidth={2} />
        <circle cx={-30} cy={44} r={7} fill="var(--surface)" stroke="var(--caution)" strokeWidth={2} />
        <circle cx={30} cy={-44} r={7} fill="var(--surface)" stroke="var(--caution)" strokeWidth={2} />
        <circle cx={30} cy={44} r={7} fill="var(--surface)" stroke="var(--caution)" strokeWidth={2} />
      </g>

      <text x={144} y={332} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        Bone deformities
      </text>
      <text x={144} y={356} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        Growing skeleton fails to harden
      </text>

      {/* Right Card: Adults - Osteomalacia */}
      <rect x={290} y={136} width={252} height={260} rx={14} fill="var(--surface-raised)" stroke="var(--acid)" strokeWidth={1.6} />
      <text x={416} y={160} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Adults: Osteomalacia
      </text>

      {/* Porous bone matrix + joint pain halo */}
      <g transform="translate(416, 244)">
        <rect x={-44} y={-44} width={88} height={88} rx={16} fill="var(--caution-soft)" stroke="var(--acid)" strokeWidth={2.2} />
        <circle cx={-18} cy={-18} r={9} fill="var(--bg)" stroke="var(--acid)" strokeWidth={1.6} />
        <circle cx={16} cy={-14} r={11} fill="var(--bg)" stroke="var(--acid)" strokeWidth={1.6} />
        <circle cx={-14} cy={18} r={11} fill="var(--bg)" stroke="var(--acid)" strokeWidth={1.6} />
        <circle cx={18} cy={18} r={8.5} fill="var(--bg)" stroke="var(--acid)" strokeWidth={1.6} />
        <circle cx={0} cy={0} r={28} fill="none" stroke="var(--acid)" strokeWidth={1.8} strokeDasharray="5 4" />
      </g>

      <text x={416} y={332} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        Soft bones &amp; joint pain
      </text>
      <text x={416} y={356} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        Demineralised adult matrix
      </text>

      <text x={W / 2} y={424} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fontFamily={FONT} fill="var(--fg-muted)">
        Deficiency causes rickets (children) &amp; osteomalacia (adults).
      </text>
    </>
  )
}

export function VitaminDeficiencyBodyMap({
  step,
  reducedMotion,
}: VitaminDeficiencyBodyMapProps) {
  const s = clampStep(step, DEFICIENCY_SCROLLY_STEPS)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={STEP_ALT[s]}
      className={styles.drawing}
    >
      <g key={s} className={reducedMotion ? undefined : styles.enter}>
        {s === 0 && <Step0OcularEpithelial />}
        {s === 1 && <Step1GrowthNeural />}
        {s === 2 && <Step2HaematologyQuad />}
        {s === 3 && <Step3SunlightSkeleton />}
      </g>
    </svg>
  )
}
