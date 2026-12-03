import { ImageResponse } from 'next/og'
import { BRAND, BRAND_PARTS } from '@/lib/brand'

export const alt = `${BRAND} — Class 11 & 12 Chemistry, made visible with interactive Animations and Simulations`
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

const PALETTE = {
  bg: '#FAF7F2',
  surface: '#FFFFFF',
  border: 'rgba(44, 38, 30, 0.12)',
  fg: '#1F2023',
  fgMuted: '#5C5B56',
  fgSubtle: '#8C8A82',
  accent: '#2563EB',
  accentSoft: 'rgba(37, 99, 235, 0.08)',
  accentBorder: 'rgba(37, 99, 235, 0.22)',
  accentFg: '#FFFFFF',
  electron: '#2F6FEB',
  proton: '#E05252',
  nucleusGlow: 'rgba(224, 82, 82, 0.16)',
  orbit: 'rgba(31, 32, 35, 0.18)',
  orbitalPos: '#E0653F',
  orbitalNeg: '#17938A',
  success: '#1E7A4C',
  spectrumTrack: '#1B1D21',
} as const

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: PALETTE.bg,
          color: PALETTE.fg,
          padding: '52px 64px 44px',
        }}
      >
        {/* Top bar: periodic-tile mark + two-tone wordmark + syllabus pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 11,
                backgroundColor: PALETTE.accent,
                color: PALETTE.accentFg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                letterSpacing: '-0.03em',
              }}
            >
              Nc
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                fontSize: 28,
                letterSpacing: '0.05em',
              }}
            >
              <span style={{ color: PALETTE.fg }}>{BRAND_PARTS[0]}</span>
              <span style={{ color: PALETTE.accent }}>{BRAND_PARTS[1]}</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px 18px',
              borderRadius: 999,
              backgroundColor: PALETTE.accentSoft,
              border: `1px solid ${PALETTE.accentBorder}`,
              color: PALETTE.accent,
              fontSize: 18,
            }}
          >
            Class 11 &amp; 12 · NCERT Syllabus
          </div>
        </div>

        {/* Center: Editorial headline + Bohr atom card */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            gap: 44,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: 696,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                fontSize: 58,
                lineHeight: 1.12,
                letterSpacing: '-0.03em',
                color: PALETTE.fg,
              }}
            >
              <span>Class 11 &amp; 12 Chemistry,</span>
              <span style={{ color: PALETTE.accent }}>made visible.</span>
            </div>

            <div
              style={{
                display: 'flex',
                marginTop: 24,
                fontSize: 22,
                lineHeight: 1.5,
                color: PALETTE.fgMuted,
              }}
            >
              Interactive Animations &amp; Simulations mapped Section by Section to{'\u00A0'}NCERT · Free Sections open with no Account needed
            </div>
          </div>

          {/* Bohr atom + Balmer spectrum editorial plate */}
          <div
            style={{
              width: 340,
              height: 356,
              borderRadius: 20,
              backgroundColor: PALETTE.surface,
              border: `1px solid ${PALETTE.border}`,
              padding: '20px 24px 22px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 14px 36px rgba(44, 38, 30, 0.06)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                fontSize: 13,
                letterSpacing: '0.08em',
                color: PALETTE.fgSubtle,
              }}
            >
              <span>BOHR ATOM</span>
              <span>SECTION 2.4</span>
            </div>

            <svg
              width="244"
              height="244"
              viewBox="0 0 244 244"
              fill="none"
            >
              {/* Concentric energy levels n=1, n=2, n=3 */}
              <circle
                cx="122"
                cy="122"
                r="104"
                stroke={PALETTE.orbit}
                strokeWidth="1.5"
              />
              <circle
                cx="122"
                cy="122"
                r="72"
                stroke={PALETTE.electron}
                strokeWidth="2"
                strokeDasharray="6 5"
              />
              <circle
                cx="122"
                cy="122"
                r="40"
                stroke={PALETTE.orbit}
                strokeWidth="1.5"
              />

              {/* Nucleus halo and proton core */}
              <circle
                cx="122"
                cy="122"
                r="24"
                fill={PALETTE.nucleusGlow}
              />
              <circle cx="122" cy="122" r="12" fill={PALETTE.proton} />
              <circle cx="118" cy="118" r="3.5" fill="rgba(255, 255, 255, 0.55)" />

              {/* Electron transition arrow from n=3 to n=2 */}
              <line
                x1="194"
                y1="50"
                x2="176"
                y2="68"
                stroke={PALETTE.orbitalPos}
                strokeWidth="2.5"
                strokeDasharray="4 4"
              />
              <circle
                cx="196"
                cy="48"
                r="13"
                fill="rgba(47, 111, 235, 0.14)"
              />
              <circle cx="196" cy="48" r="7.5" fill={PALETTE.electron} />
              <circle
                cx="173"
                cy="71"
                r="7"
                fill={PALETTE.surface}
                stroke={PALETTE.electron}
                strokeWidth="2"
              />

              {/* Emitted H-alpha photon wave */}
              <path
                d="M 188 76 Q 196 68 204 76 T 220 76 T 236 76"
                stroke="#E11D48"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />

              {/* Inner orbital electron accent */}
              <circle cx="88" cy="143" r="6" fill={PALETTE.orbitalNeg} />
            </svg>

            {/* Balmer spectral strip */}
            <div
              style={{
                width: '100%',
                height: 22,
                borderRadius: 6,
                backgroundColor: PALETTE.spectrumTrack,
                display: 'flex',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: '16%',
                  top: 0,
                  bottom: 0,
                  width: 3,
                  backgroundColor: '#7C3AED',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: '27%',
                  top: 0,
                  bottom: 0,
                  width: 3,
                  backgroundColor: '#2563EB',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: '44%',
                  top: 0,
                  bottom: 0,
                  width: 3.5,
                  backgroundColor: '#06B6D4',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: '81%',
                  top: 0,
                  bottom: 0,
                  width: 4,
                  backgroundColor: '#E11D48',
                }}
              />
            </div>
          </div>
        </div>

        {/* Bottom strip: pedagogy items + domain */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            borderTop: `1px solid ${PALETTE.border}`,
            paddingTop: 20,
            fontSize: 18,
            color: PALETTE.fgMuted,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: PALETTE.accent,
                }}
              />
              <span>Scrolly Animations</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: PALETTE.orbitalNeg,
                }}
              />
              <span>Interactive Simulations</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: PALETTE.success,
                }}
              />
              <span>Ungraded Checks</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              color: PALETTE.fg,
              letterSpacing: '0.02em',
            }}
          >
            ncertchem.com
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
