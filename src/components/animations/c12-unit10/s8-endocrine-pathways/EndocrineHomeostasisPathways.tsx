'use client'

import {
  ENDOCRINE_PATHWAYS_STEP_COUNT,
  ENDOCRINE_PATHWAYS_STEP_TITLES,
  clampStep,
} from '@/lib/chem/c12-u10-s8-hormones'
import {
  HormoneBadgeText,
  KidneyAdrenalCap,
  PancreasLobule,
  ScrollyFrame,
  SteroidRingSkeleton,
  ThyroidButterfly,
} from '../s8-shared/HormoneArt'
import styles from './EndocrineHomeostasisPathways.module.css'

export interface EndocrineHomeostasisPathwaysProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 600
const H = 500

function Step0GlucoseSeesaw({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Insulin and glucagon hold blood glucose in a narrow limit"
      caption="Opposing pancreatic peptides correct rapid post-meal rises and fasting dips."
    >
      {/* Top Glucose Gauge Bar */}
      <rect x={16} y={46} width={568} height={154} rx={14} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <HormoneBadgeText x={118} y={76} label="Low (fasting)" tone="caution" size={15.5} weight={700} />
      <HormoneBadgeText x={300} y={76} label="Narrow Target Limit" tone="success" size={16} weight={700} />
      <HormoneBadgeText x={482} y={76} label="Rise (C₆H₁₂O₆)" tone="proton" size={15.5} weight={700} />

      {/* 3-zone glucose scale */}
      <rect x={46} y={98} width={164} height={32} rx={8} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.2} />
      <rect x={216} y={94} width={168} height={40} rx={10} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={2} />
      <rect x={390} y={98} width={164} height={32} rx={8} fill="var(--nucleus-glow)" stroke="var(--proton)" strokeWidth={1.2} />

      {/* Center balanced needle */}
      <circle cx={300} cy={114} r={9} fill="var(--success)">
        {!reducedMotion ? (
          <animate attributeName="cx" values="286;314;286" dur="3.4s" repeatCount="indefinite" />
        ) : null}
      </circle>

      {/* Opposing restoration arrows below bar */}
      <line x1={124} y1={154} x2={244} y2={154} stroke="var(--work)" strokeWidth={2.6} strokeLinecap="round" />
      <polygon points="254,154 242,148 242,160" fill="var(--work)" />
      <HormoneBadgeText x={162} y={178} label="Glucagon pushes UP" tone="fg" size={15.5} weight={600} />

      <line x1={476} y1={154} x2={356} y2={154} stroke="var(--accent)" strokeWidth={2.6} strokeLinecap="round" />
      <polygon points="346,154 358,148 358,160" fill="var(--accent)" />
      <HormoneBadgeText x={438} y={178} label="Insulin pulls DOWN" tone="accent" size={15.5} weight={600} />

      {/* Bottom Left: Insulin */}
      <rect x={16} y={214} width={276} height={244} rx={14} fill="var(--surface-raised)" stroke="var(--accent)" strokeWidth={1.4} />
      <HormoneBadgeText x={154} y={238} label="Insulin (Polypeptide)" tone="accent" size={16.5} weight={700} />
      <PancreasLobule cx={154} cy={292} scale={1.1} />
      <rect x={34} y={332} width={240} height={34} rx={8} fill="var(--accent-soft)" />
      <HormoneBadgeText x={154} y={349} label="51 amino acids (Pancreas)" tone="accent" size={15.5} weight={600} />
      <HormoneBadgeText x={154} y={392} label="Secreted on rapid glucose rise" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={154} y={424} label="Lowers glucose into target band" tone="muted" size={15.5} weight={500} />

      {/* Bottom Right: Glucagon */}
      <rect x={308} y={214} width={276} height={244} rx={14} fill="var(--surface-raised)" stroke="var(--work)" strokeWidth={1.4} />
      <HormoneBadgeText x={446} y={238} label="Glucagon (Polypeptide)" tone="success" size={16.5} weight={700} />
      {/* Upward glucose-boosting bars + bold upward arrow */}
      <rect x={402} y={294} width={16} height={22} rx={3} fill="var(--work)" opacity={0.35} />
      <rect x={426} y={282} width={16} height={34} rx={3} fill="var(--work)" opacity={0.6} />
      <line x1={468} y1={316} x2={468} y2={276} stroke="var(--work)" strokeWidth={3.6} strokeLinecap="round" />
      <polygon points="468,264 456,282 480,282" fill="var(--work)" />
      <rect x={326} y={332} width={240} height={34} rx={8} fill="var(--success-soft)" />
      <HormoneBadgeText x={446} y={349} label="Opposing partner (Pancreas)" tone="success" size={15.5} weight={600} />
      <HormoneBadgeText x={446} y={392} label="Released when glucose dips" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={446} y={424} label="Tends to raise blood glucose" tone="muted" size={15.5} weight={500} />
    </ScrollyFrame>
  )
}

function Step1RapidVsGrowth({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Rapid stimulus alerts vs long-term growth hormones"
      caption="Epinephrine acts fast; growth and sex hormones pace development."
    >
      {/* Top Track: Rapid Response */}
      <rect x={16} y={48} width={568} height={194} rx={14} fill="var(--surface-raised)" stroke="var(--heat)" strokeWidth={1.5} />
      <rect x={30} y={62} width={286} height={30} rx={15} fill="var(--caution-soft)" />
      <HormoneBadgeText x={173} y={77} label="Rapid Timescale (Seconds)" tone="caution" size={15.5} weight={700} />

      {/* Stimulus spark */}
      <polygon
        points="78,110 56,144 74,144 64,178 96,136 78,136"
        fill="var(--heat)"
        stroke="var(--heat)"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <HormoneBadgeText x={76} y={206} label="External Cue" tone="fg" size={15.5} weight={700} />

      {/* Fast pulse wave */}
      <polyline
        points="132,146 168,146 182,114 198,176 214,124 228,158 242,146 344,146"
        fill="none"
        stroke="var(--heat)"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={292} cy={146} r={6} fill="var(--heat)">
        {!reducedMotion ? (
          <animate attributeName="cx" values="244;340;244" dur="1.8s" repeatCount="indefinite" />
        ) : null}
      </circle>
      <polygon points="354,146 340,140 340,152" fill="var(--heat)" />

      {/* Right info box */}
      <rect x={368} y={102} width={202} height={122} rx={11} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} />
      <HormoneBadgeText x={469} y={126} label="Epinephrine &" tone="fg" size={16} weight={700} />
      <HormoneBadgeText x={469} y={150} label="Norepinephrine" tone="fg" size={16} weight={700} />
      <HormoneBadgeText x={469} y={180} label="Amino acid derivatives" tone="accent" size={15.5} weight={600} />
      <HormoneBadgeText x={469} y={206} label="Immediate response" tone="muted" size={15.5} weight={500} />

      {/* Bottom Track: Long-term Growth & Sex Hormones */}
      <rect x={16} y={258} width={568} height={200} rx={14} fill="var(--surface-raised)" stroke="var(--accent)" strokeWidth={1.5} />
      <rect x={30} y={272} width={334} height={30} rx={15} fill="var(--accent-soft)" />
      <HormoneBadgeText x={197} y={287} label="Long-term developmental pacing" tone="accent" size={15.5} weight={700} />

      {/* Ascending developmental curve */}
      <line x1={46} y1={414} x2={346} y2={414} stroke="var(--border)" strokeWidth={1.8} />
      <path
        d="M 52 406 C 126 402 184 358 258 334 C 294 322 320 318 342 316"
        fill="none"
        stroke="var(--accent)"
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      {[
        { x: 76, y: 402 },
        { x: 162, y: 374 },
        { x: 254, y: 335 },
        { x: 336, y: 317 },
      ].map((pt, i) => (
        <circle key={`gp-${i}`} cx={pt.x} cy={pt.y} r={5.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
      ))}
      <HormoneBadgeText x={196} y={436} label="Sustained tissue maturation" tone="muted" size={15.5} weight={500} />

      <rect x={368} y={314} width={202} height={124} rx={11} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} />
      <HormoneBadgeText x={469} y={340} label="Growth Hormones &" tone="fg" size={16} weight={700} />
      <HormoneBadgeText x={469} y={366} label="Sex Hormones" tone="fg" size={16} weight={700} />
      <HormoneBadgeText x={469} y={396} label="Drive growth &" tone="accent" size={15.5} weight={600} />
      <HormoneBadgeText x={469} y={420} label="development" tone="accent" size={15.5} weight={600} />
    </ScrollyFrame>
  )
}

function Step2ThyroidAndIodine() {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Thyroxine depends on tyrosine and dietary iodine (NaI)"
      caption="Low iodine enlarges the thyroid; NaI salt prevents hypothyroidism."
    >
      {/* Top synthesis bar */}
      <rect x={16} y={46} width={568} height={82} rx={13} fill="var(--surface-raised)" stroke="var(--el-I)" strokeWidth={1.4} />
      <rect x={30} y={62} width={192} height={50} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.1} />
      <HormoneBadgeText x={126} y={76} label="Tyrosine + I⁻" tone="fg" size={15.5} weight={700} />
      <HormoneBadgeText x={126} y={98} label="(from NaI salt)" tone="i" size={15.5} weight={600} />

      <line x1={228} y1={87} x2={258} y2={87} stroke="var(--el-I)" strokeWidth={2.4} />
      <polygon points="266,87 254,82 254,92" fill="var(--el-I)" />

      <rect x={272} y={62} width={144} height={50} rx={10} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.1} />
      <HormoneBadgeText x={344} y={76} label="Thyroid" tone="accent" size={15.5} weight={700} />
      <HormoneBadgeText x={344} y={98} label="gland" tone="accent" size={15.5} weight={600} />

      <line x1={422} y1={87} x2={450} y2={87} stroke="var(--el-I)" strokeWidth={2.4} />
      <polygon points="458,87 446,82 446,92" fill="var(--el-I)" />

      <rect x={464} y={62} width={106} height={50} rx={10} fill="var(--surface)" stroke="var(--el-I)" strokeWidth={1.2} />
      <HormoneBadgeText x={517} y={76} label="Thyroxine" tone="i" size={15.5} weight={700} />
      <HormoneBadgeText x={517} y={98} label="AA deriv." tone="muted" size={15.5} weight={500} />

      {/* 3 Thyroid State Cards */}
      {/* Left: Low Iodine / Hypothyroidism */}
      <rect x={16} y={142} width={178} height={316} rx={13} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.4} />
      <HormoneBadgeText x={105} y={168} label="Low Thyroxine" tone="caution" size={16} weight={700} />
      <ThyroidButterfly cx={105} cy={246} scale={0.95} enlarged />
      <HormoneBadgeText x={105} y={326} label="Hypothyroidism" tone="caution" size={15.5} weight={700} />
      <HormoneBadgeText x={105} y={358} label="Lethargy, obesity" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={105} y={390} label="Gland enlarges" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={105} y={426} label="Low dietary iodine" tone="muted" size={15.5} weight={500} />

      {/* Center: Iodised Salt (+NaI) */}
      <rect x={211} y={142} width={178} height={316} rx={13} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.5} />
      <HormoneBadgeText x={300} y={168} label="Iodised (+NaI)" tone="success" size={16} weight={700} />
      <ThyroidButterfly cx={300} cy={246} scale={0.95} enlarged={false} />
      <HormoneBadgeText x={300} y={326} label="Normal Balance" tone="success" size={15.5} weight={700} />
      <HormoneBadgeText x={300} y={358} label="NaI in table salt" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={300} y={390} label="Supplies iodide I⁻" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={300} y={426} label="Prevents goitre" tone="success" size={15.5} weight={600} />

      {/* Right: Hyperthyroidism */}
      <rect x={406} y={142} width={178} height={316} rx={13} fill="var(--surface-raised)" stroke="var(--heat)" strokeWidth={1.4} />
      <HormoneBadgeText x={495} y={168} label="High Thyroxine" tone="proton" size={16} weight={700} />
      <ThyroidButterfly cx={495} cy={246} scale={0.95} hyperactive />
      <HormoneBadgeText x={495} y={326} label="Hyperthyroidism" tone="proton" size={15.5} weight={700} />
      <HormoneBadgeText x={495} y={358} label="Increased level" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={495} y={390} label="Overactive gland" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={495} y={426} label="Excess signalling" tone="muted" size={15.5} weight={500} />
    </ScrollyFrame>
  )
}

function Step3AdrenalAddison() {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Adrenal cortex steroids and Addison's disease"
      caption="Cortical failure causes Addison's; both steroids are required."
    >
      {/* Top organ-to-pathway diagram */}
      <rect x={16} y={46} width={568} height={234} rx={14} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />

      <HormoneBadgeText x={92} y={74} label="Adrenal Cortex" tone="caution" size={15.5} weight={700} />
      <KidneyAdrenalCap cx={92} cy={170} scale={1.45} cortexHealthy />
      <HormoneBadgeText x={92} y={258} label="Kidney below" tone="muted" size={15.5} weight={500} />

      {/* Branching arrows */}
      <path d="M 122 120 Q 158 106 184 106" fill="none" stroke="var(--accent)" strokeWidth={2.5} />
      <polygon points="192,106 180,101 180,111" fill="var(--accent)" />

      <path d="M 122 132 Q 156 218 184 218" fill="none" stroke="var(--work)" strokeWidth={2.5} />
      <polygon points="192,218 180,213 180,223" fill="var(--work)" />

      {/* Glucocorticoids branch card */}
      <rect x={198} y={60} width={372} height={96} rx={11} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.3} />
      <HormoneBadgeText x={214} y={84} label="Glucocorticoids (Steroid)" tone="accent" size={16} weight={700} anchor="start" />
      <HormoneBadgeText x={214} y={114} label="Carbohydrate metabolism" tone="fg" size={15.5} weight={600} anchor="start" />
      <HormoneBadgeText x={214} y={140} label="Inflammatory modulation & stress reactions" tone="muted" size={15.5} weight={500} anchor="start" />

      {/* Mineralocorticoids branch card */}
      <rect x={198} y={168} width={372} height={96} rx={11} fill="var(--surface)" stroke="var(--work)" strokeWidth={1.3} />
      <HormoneBadgeText x={214} y={192} label="Mineralocorticoids (Steroid)" tone="success" size={16} weight={700} anchor="start" />
      <HormoneBadgeText x={214} y={222} label="Kidney excretion of water (H₂O)" tone="fg" size={15.5} weight={600} anchor="start" />
      <HormoneBadgeText x={214} y={248} label="Kidney salt (Na⁺) regulation" tone="muted" size={15.5} weight={500} anchor="start" />

      {/* Bottom Addison's disease box */}
      <rect x={16} y={292} width={568} height={166} rx={14} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.5} />
      <HormoneBadgeText
        x={300}
        y={316}
        label="Adrenal Cortex Malfunction → Addison's Disease"
        tone="caution"
        size={16.5}
        weight={700}
      />

      {[
        { x: 30, label: 'Hypoglycemia' },
        { x: 214, label: 'Weakness' },
        { x: 398, label: 'Stress risk' },
      ].map((pill) => (
        <g key={pill.label}>
          <rect x={pill.x} y={338} width={172} height={42} rx={9} fill="var(--surface)" stroke="var(--caution)" strokeWidth={1.2} />
          <HormoneBadgeText x={pill.x + 86} y={359} label={pill.label} tone="fg" size={15.5} weight={700} />
        </g>
      ))}

      <rect x={30} y={394} width={540} height={50} rx={10} fill="var(--surface)" stroke="var(--success)" strokeWidth={1.4} />
      <HormoneBadgeText
        x={300}
        y={419}
        label="Fatal unless treated with glucocorticoids + mineralocorticoids"
        tone="success"
        size={15.5}
        weight={700}
      />
    </ScrollyFrame>
  )
}

function Step4GonadsTrio() {
  return (
    <ScrollyFrame
      width={W}
      height={H}
      title="Gonadal steroid hormones govern reproductive roles"
      caption="Testes produce testosterone; ovaries produce estradiol and progesterone."
    >
      {/* Left Column: Testes -> Testosterone */}
      <rect x={16} y={48} width={274} height={410} rx={14} fill="var(--surface-raised)" stroke="var(--accent)" strokeWidth={1.4} />
      <HormoneBadgeText x={153} y={74} label="Testes (Male Gonads)" tone="fg" size={16.5} weight={700} />

      <SteroidRingSkeleton cx={153} cy={128} bondLen={13} stroke="var(--accent)" showRingLetters={false} />
      <HormoneBadgeText x={153} y={182} label="Testosterone (Androgen)" tone="accent" size={16} weight={700} />
      <HormoneBadgeText x={153} y={208} label="Major male steroid hormone" tone="muted" size={15.5} weight={500} />

      {[
        { y: 232, label: 'Deep voice' },
        { y: 292, label: 'Facial hair' },
        { y: 352, label: 'General physical constitution' },
      ].map((t) => (
        <g key={t.label}>
          <rect x={32} y={t.y} width={242} height={44} rx={10} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.2} />
          <HormoneBadgeText x={153} y={t.y + 22} label={t.label} tone="fg" size={15.5} weight={600} />
        </g>
      ))}
      <HormoneBadgeText x={153} y={432} label="Secondary male characteristics" tone="muted" size={15.5} weight={500} />

      {/* Right Column: Ovaries -> Estradiol + Progesterone */}
      <rect x={310} y={48} width={274} height={410} rx={14} fill="var(--surface-raised)" stroke="var(--rev)" strokeWidth={1.4} />
      <HormoneBadgeText x={447} y={74} label="Ovaries (Female Gonads)" tone="fg" size={16.5} weight={700} />

      {/* Estradiol sub-card */}
      <rect x={324} y={96} width={246} height={154} rx={11} fill="var(--surface)" stroke="var(--rev)" strokeWidth={1.2} />
      <HormoneBadgeText x={447} y={122} label="Estradiol (Estrogen)" tone="proton" size={16} weight={700} />
      <HormoneBadgeText x={447} y={156} label="Secondary female traits" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={447} y={188} label="Menstrual cycle control" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={447} y={224} label="Main female sex hormone" tone="muted" size={15.5} weight={500} />

      {/* Progesterone sub-card with uterine preparation graphic */}
      <rect x={324} y={264} width={246} height={178} rx={11} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.2} />
      <HormoneBadgeText x={447} y={290} label="Progesterone (Steroid)" tone="accent" size={16} weight={700} />

      {/* Clean uterine cavity lining cross-section + fertilised egg */}
      <path
        d="M 382 314 C 382 356 410 364 447 364 C 484 364 512 356 512 314"
        fill="var(--nucleus-glow)"
        stroke="var(--proton)"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle cx={447} cy={340} r={8.5} fill="var(--success)" stroke="var(--surface)" strokeWidth={1.5} />

      <HormoneBadgeText x={447} y={392} label="Prepares uterus for" tone="fg" size={15.5} weight={600} />
      <HormoneBadgeText x={447} y={420} label="fertilised egg implantation" tone="success" size={15.5} weight={700} />
    </ScrollyFrame>
  )
}

/**
 * 5-step Scrolly animation illustrating physiological endocrine feedback loops and clinical
 * consequences (NCERT Class 12 Part II Unit 10 Section 10.6).
 */
export function EndocrineHomeostasisPathways({ step, reducedMotion }: EndocrineHomeostasisPathwaysProps) {
  const index = clampStep(step, ENDOCRINE_PATHWAYS_STEP_COUNT)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Endocrine homeostasis pathways, Step ${index + 1} of ${ENDOCRINE_PATHWAYS_STEP_COUNT}: ${ENDOCRINE_PATHWAYS_STEP_TITLES[index]}`}
      className={styles.drawing}
      data-step={index}
    >
      <g key={index} className={reducedMotion ? undefined : styles.enter}>
        {index === 0 ? <Step0GlucoseSeesaw reducedMotion={reducedMotion} /> : null}
        {index === 1 ? <Step1RapidVsGrowth reducedMotion={reducedMotion} /> : null}
        {index === 2 ? <Step2ThyroidAndIodine /> : null}
        {index === 3 ? <Step3AdrenalAddison /> : null}
        {index === 4 ? <Step4GonadsTrio /> : null}
      </g>
    </svg>
  )
}
