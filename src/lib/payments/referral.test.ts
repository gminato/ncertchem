import { describe, expect, it } from 'vitest'
import {
  PRICING_PUBLIC_URL,
  buildParentWhatsAppUrl,
  parseReferralCode,
  readReferralCodeFromSearch,
} from './referral'

describe('parseReferralCode', () => {
  it('returns null code for blank, null, undefined, or whitespace-only values', () => {
    expect(parseReferralCode(null)).toEqual({ ok: true, code: null })
    expect(parseReferralCode(undefined)).toEqual({ ok: true, code: null })
    expect(parseReferralCode('')).toEqual({ ok: true, code: null })
    expect(parseReferralCode('   \t\n  ')).toEqual({ ok: true, code: null })
  })

  it('rejects non-string values', () => {
    expect(parseReferralCode(12345)).toEqual({ ok: false, error: 'Referral code must be text.' })
    expect(parseReferralCode(true)).toEqual({ ok: false, error: 'Referral code must be text.' })
    expect(parseReferralCode({})).toEqual({ ok: false, error: 'Referral code must be text.' })
    expect(parseReferralCode(['CODE'])).toEqual({ ok: false, error: 'Referral code must be text.' })
  })

  it('trims, uppercases, and accepts valid 2-32 character codes', () => {
    expect(parseReferralCode('  sharma_sir  ')).toEqual({ ok: true, code: 'SHARMA_SIR' })
    expect(parseReferralCode('chem-12')).toEqual({ ok: true, code: 'CHEM-12' })
    expect(parseReferralCode('ab')).toEqual({ ok: true, code: 'AB' })
    expect(parseReferralCode('9_a')).toEqual({ ok: true, code: '9_A' })

    const maxLen = `A${'1'.repeat(31)}`
    expect(maxLen).toHaveLength(32)
    expect(parseReferralCode(maxLen)).toEqual({ ok: true, code: maxLen })
  })

  it('rejects codes that violate length, starting character, or allowed characters', () => {
    const expectedError = {
      ok: false,
      error: 'Use 2–32 letters, numbers, hyphens, or underscores.',
    }

    expect(parseReferralCode('A')).toEqual(expectedError)
    expect(parseReferralCode(`A${'1'.repeat(32)}`)).toEqual(expectedError)
    expect(parseReferralCode('-SHARMA')).toEqual(expectedError)
    expect(parseReferralCode('_SHARMA')).toEqual(expectedError)
    expect(parseReferralCode('SHARMA SIR')).toEqual(expectedError)
    expect(parseReferralCode('SHARMA.SIR')).toEqual(expectedError)
    expect(parseReferralCode('SHARMA@1')).toEqual(expectedError)
    expect(parseReferralCode('CODE/12')).toEqual(expectedError)
  })
})

describe('readReferralCodeFromSearch', () => {
  it('reads and normalizes ?code= and ?ref= query parameters', () => {
    expect(readReferralCodeFromSearch('?code=sharma_sir')).toBe('SHARMA_SIR')
    expect(readReferralCodeFromSearch('?ref=chem-12')).toBe('CHEM-12')
    expect(readReferralCodeFromSearch('code=arjun10')).toBe('ARJUN10')
    expect(readReferralCodeFromSearch('?utm=none&ref=  teacher_99  ')).toBe('TEACHER_99')
  })

  it('prefers ?code= over ?ref= and falls back when ?code= is blank or invalid', () => {
    expect(readReferralCodeFromSearch('?code=first_1&ref=second_2')).toBe('FIRST_1')
    expect(readReferralCodeFromSearch('?code=&ref=fallback_2')).toBe('FALLBACK_2')
    expect(readReferralCodeFromSearch('?code=!&ref=valid_2')).toBe('VALID_2')
  })

  it('silently returns null when absent or invalid', () => {
    expect(readReferralCodeFromSearch('')).toBeNull()
    expect(readReferralCodeFromSearch('?foo=bar')).toBeNull()
    expect(readReferralCodeFromSearch('?code=a')).toBeNull()
    expect(readReferralCodeFromSearch('?ref=bad+code!')).toBeNull()
  })
})

describe('buildParentWhatsAppUrl', () => {
  function decodeWhatsAppMessage(url: string): string {
    expect(url.startsWith('https://wa.me/?text=')).toBe(true)
    const parsed = new URL(url)
    const text = parsed.searchParams.get('text')
    expect(text).not.toBeNull()
    return text ?? ''
  }

  it('builds a reassuring default WhatsApp share link with pricing details', () => {
    const url = buildParentWhatsAppUrl()
    const message = decodeWhatsAppMessage(url)

    expect(message).toContain('NCERTCHEM')
    expect(message).toContain('Class 11 & 12 NCERT Chemistry with Animations and Simulations')
    expect(message).toContain(
      '₹999 one-time payment for 365 days (no auto-debit, no ads or tracking, UPI QR supported)'
    )
    expect(message).toContain(PRICING_PUBLIC_URL)
    expect(message).not.toContain('?code=')
  })

  it('includes the Section title when provided', () => {
    const url = buildParentWhatsAppUrl({ sectionTitle: "Bohr's Model for Hydrogen Atom" })
    const message = decodeWhatsAppMessage(url)

    expect(message).toContain("Bohr's Model for Hydrogen Atom")
    expect(message).toContain('Section')
    expect(message).toContain('₹999 one-time payment for 365 days')
  })

  it('appends a normalized ?code= parameter when a valid referral code is given', () => {
    const url = buildParentWhatsAppUrl({
      sectionTitle: 'Hybridisation',
      referralCode: '  sharma_sir ',
    })
    const message = decodeWhatsAppMessage(url)

    expect(message).toContain(`${PRICING_PUBLIC_URL}?code=SHARMA_SIR`)
    expect(message).toContain('Hybridisation')
  })

  it('omits ?code= when the referral code is blank or invalid', () => {
    const blankUrl = buildParentWhatsAppUrl({ referralCode: '   ' })
    const invalidUrl = buildParentWhatsAppUrl({ referralCode: 'bad code!' })

    expect(decodeWhatsAppMessage(blankUrl)).not.toContain('?code=')
    expect(decodeWhatsAppMessage(invalidUrl)).not.toContain('?code=')
  })
})
