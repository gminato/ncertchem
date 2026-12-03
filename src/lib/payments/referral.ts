/**
 * Privacy-safe creator/Teacher referral code helpers and WhatsApp parent-share link builder.
 *
 * Referral codes are never stored in cookies, `localStorage`, or cross-site trackers.
 * This module contains pure helpers safe to import in both Server and Client Components.
 */

export const PRICING_PUBLIC_URL = 'https://ncertchem.com/pricing'

/**
 * Matches a normalized referral code: 2–32 ASCII uppercase letters, digits, hyphens,
 * or underscores, starting with a letter or digit.
 * Mirrors the CHECK constraint in `supabase/migrations/20261130000000_referral_code.sql`.
 */
export const REFERRAL_CODE_PATTERN = /^[A-Z0-9][A-Z0-9_-]{1,31}$/

export type ReferralCodeParseResult =
  | { ok: true; code: string | null }
  | { ok: false; error: string }

/**
 * Parses and normalizes an optional creator or Teacher referral code.
 *
 * - Blank / null / undefined / whitespace-only -> `{ ok: true, code: null }`
 * - Non-string -> `{ ok: false, error: 'Referral code must be text.' }`
 * - Trims and uppercases; validates against `REFERRAL_CODE_PATTERN`.
 */
export function parseReferralCode(raw: unknown): ReferralCodeParseResult {
  if (raw === null || raw === undefined) {
    return { ok: true, code: null }
  }

  if (typeof raw !== 'string') {
    return { ok: false, error: 'Referral code must be text.' }
  }

  const normalized = raw.trim().toUpperCase()
  if (normalized === '') {
    return { ok: true, code: null }
  }

  if (!REFERRAL_CODE_PATTERN.test(normalized)) {
    return {
      ok: false,
      error: 'Use 2–32 letters, numbers, hyphens, or underscores.',
    }
  }

  return { ok: true, code: normalized }
}

/**
 * Reads an optional `?code=` or `?ref=` query parameter from a URL search string,
 * returning the normalized referral code or `null` if absent or invalid.
 */
export function readReferralCodeFromSearch(search: string): string | null {
  if (!search) return null
  const params = new URLSearchParams(search)
  for (const key of ['code', 'ref'] as const) {
    const raw = params.get(key)
    if (raw === null || raw.trim() === '') continue
    const parsed = parseReferralCode(raw)
    if (parsed.ok && parsed.code) return parsed.code
  }
  return null
}

export interface BuildParentWhatsAppUrlOptions {
  sectionTitle?: string
  referralCode?: string | null
}

/**
 * Builds a `https://wa.me/?text=...` link with a concise, reassuring message a Learner
 * can send to a parent or guardian to review and complete the ₹999 one-time Subscription.
 */
export function buildParentWhatsAppUrl(options?: BuildParentWhatsAppUrlOptions): string {
  const cleanSection = options?.sectionTitle?.trim() ?? ''
  const parsedCode = parseReferralCode(options?.referralCode)
  const validCode = parsedCode.ok ? parsedCode.code : null

  const pricingUrl = validCode
    ? `${PRICING_PUBLIC_URL}?code=${encodeURIComponent(validCode)}`
    : PRICING_PUBLIC_URL

  const intro = cleanSection
    ? `Hi! I am studying "${cleanSection}" on NCERTCHEM (visual Class 11 & 12 NCERT Chemistry with Animations and Simulations).`
    : 'Hi! I am studying on NCERTCHEM (visual Class 11 & 12 NCERT Chemistry with Animations and Simulations).'

  const body = cleanSection
    ? 'Can we unlock this Section and all Paid Sections? It is a ₹999 one-time payment for 365 days (no auto-debit, no ads or tracking, UPI QR supported).'
    : 'Can we unlock all Paid Sections? It is a ₹999 one-time payment for 365 days (no auto-debit, no ads or tracking, UPI QR supported).'

  const message = `${intro}\n\n${body}\n\nDetails: ${pricingUrl}`

  return `https://wa.me/?text=${encodeURIComponent(message)}`
}
