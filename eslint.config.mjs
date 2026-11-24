import nextConfig from 'eslint-config-next'

const STABLE_MATH_FNS = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh', 'exp', 'expm1', 'log', 'log10', 'log2', 'log1p', 'cbrt', 'pow']

const config = [
  ...nextConfig,
  {
    ignores: [
      '.next/**',
      '.velite/**',
      'out/**',
      'build/**',
      'dist/**',
      'playwright-report/**',
      'test-results/**',
      '.claude/**',
    ],
  },
  {
    // Server render (Node) and hydration (browser) run different V8 builds whose transcendental functions differ
    // in the last bit, so SVG coordinates computed from them mismatch at hydration. See src/lib/stable-math.ts.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/**/*.test.{ts,tsx}', 'src/lib/stable-math.ts'],
    rules: {
      'no-restricted-properties': [
        'error',
        ...STABLE_MATH_FNS.map((property) => ({
          object: 'Math',
          property,
          message: `Use SMath.${property} from '@/lib/stable-math': Math.${property} differs between Node and the browser in the last bit and breaks hydration.`,
        })),
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "BinaryExpression[operator='**']:not([right.type='Literal'][right.value=2])",
          message: "Use SMath.pow from '@/lib/stable-math': ** differs between Node and the browser in the last bit and breaks hydration (only ** 2 is exact).",
        },
      ],
    },
  },
]

export default config
