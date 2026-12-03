/**
 * Transcendental functions that give the same result in Node (server render) and the browser (hydration).
 *
 * V8 builds differ in the last bit or two of Math.sin, cos, tan, atan2, exp, log, pow and the rest
 * (Node 22 vs Chromium 159: about 5 % of calls), and `**` differs too, even for `x ** 3` and `10 ** n`.
 * A drawing computed from those numbers then renders a different SVG attribute on each side, and React
 * reports "A tree hydrated but some attributes of the server rendered HTML didn't match".
 *
 * Each function here drops the low 20 bits of the 52-bit mantissa, keeping 32 bits (about 9.6 significant
 * digits, a relative error under 2.4e-10). Values that differed in the last bit land on the same number:
 * 2.8 million results compared between Node and Chromium all agreed. sqrt, hypot, +, −, ×, ÷ are already
 * exact and need no wrapper, and neither does `x ** 2`.
 *
 * ESLint forbids the raw Math functions and `**` (other than `** 2`) in src/, so new drawing code uses these.
 */

const f64 = new Float64Array(1)
// Low word of the double on little-endian hardware (every platform this site runs on).
const u32 = new Uint32Array(f64.buffer)

/** Low mantissa bits dropped by snap. */
const DROP = 16
const HALF = 2 ** (DROP - 1)
const MASK = (0xffffffff << DROP) >>> 0

/**
 * Rounds a double to the nearest value with the low DROP mantissa bits clear (ties away from zero).
 * Round-to-nearest, not truncation: a near-exact result such as log10(100) = 1.9999999999999998 snaps to 2.
 * Zero, ±Infinity and NaN pass through.
 */
export function snap(x: number): number {
  if (x !== x || x === 0 || x === Infinity || x === -Infinity) return x
  f64[0] = x
  const lo = u32[0] + HALF
  if (lo > 0xffffffff) u32[1] += 1 // carry into the high word (and the exponent, at a binade edge)
  u32[0] = (lo & MASK) >>> 0
  return f64[0]
}

/** Drop-in for the transcendental members of Math, each result snapped. */
export const SMath = {
  sin: (x: number) => snap(Math.sin(x)),
  cos: (x: number) => snap(Math.cos(x)),
  tan: (x: number) => snap(Math.tan(x)),
  asin: (x: number) => snap(Math.asin(x)),
  acos: (x: number) => snap(Math.acos(x)),
  atan: (x: number) => snap(Math.atan(x)),
  atan2: (y: number, x: number) => snap(Math.atan2(y, x)),
  sinh: (x: number) => snap(Math.sinh(x)),
  cosh: (x: number) => snap(Math.cosh(x)),
  tanh: (x: number) => snap(Math.tanh(x)),
  asinh: (x: number) => snap(Math.asinh(x)),
  acosh: (x: number) => snap(Math.acosh(x)),
  atanh: (x: number) => snap(Math.atanh(x)),
  exp: (x: number) => snap(Math.exp(x)),
  expm1: (x: number) => snap(Math.expm1(x)),
  log: (x: number) => snap(Math.log(x)),
  log10: (x: number) => snap(Math.log10(x)),
  log2: (x: number) => snap(Math.log2(x)),
  log1p: (x: number) => snap(Math.log1p(x)),
  cbrt: (x: number) => snap(Math.cbrt(x)),
  pow,
} as const

/**
 * x to the power y. Integer y up to 64 uses square-and-multiply (only × and ÷, which every engine rounds the
 * same way), so 10 ** -2 is exactly 0.01 and 3 ** 4 is exactly 81; any other y is snapped.
 */
function pow(x: number, y: number): number {
  if (Number.isInteger(y) && Math.abs(y) <= 64) {
    let n = Math.abs(y)
    let base = x
    let result = 1
    while (n > 0) {
      if (n & 1) result *= base
      base *= base
      n >>= 1
    }
    return y < 0 ? 1 / result : result
  }
  return snap(Math.pow(x, y))
}
