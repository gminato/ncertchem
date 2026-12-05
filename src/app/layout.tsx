import type { Metadata, Viewport } from 'next'
import { Newsreader, Inter, JetBrains_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AccountStart } from '@/components/account/AccountStart'
import { NavigationProgress } from '@/components/ui/NavigationProgress'
import { ThemeScript } from '@/components/ui/ThemeScript'
import { BRAND, SITE_URL } from '@/lib/brand'
import { HOME_DESCRIPTION, HOME_TITLE } from '@/lib/seo'
import './globals.css'
import 'katex/dist/katex.min.css'

const newsreader = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF7F2' },
    { media: '(prefers-color-scheme: dark)', color: '#0D1117' },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: BRAND,
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  keywords: [
    'NCERT Chemistry',
    'Class 11 Chemistry',
    'Class 12 Chemistry',
    'CBSE Chemistry',
    'interactive chemistry animations',
    'chemistry simulations',
    'NCERTCHEM',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: BRAND,
  },
  twitter: {
    card: 'summary_large_image',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning>
        <ThemeScript />
        <NavigationProgress />
        <AccountStart />
        {children}
        <Analytics />
      </body>
    </html>
  )
}
