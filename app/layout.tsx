import type { Metadata } from 'next'
import { Roboto, Space_Grotesk } from 'next/font/google'
import ThemeScript from './components/ThemeScript'
import './globals.css'

const roboto = Roboto({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-roboto',
  display: 'swap',
  fallback: ['Arial', 'sans-serif'],
  adjustFontFallback: false,
})

const wordmarkFont = Space_Grotesk({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-wordmark',
  display: 'swap',
})

export const metadata: Metadata = {
  title: '202One Studio | Mbarara Creative Studio',
  description: 'A creative studio for film, photography, graphics and sound in Mbarara, Uganda.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${roboto.variable} ${wordmarkFont.variable}`} suppressHydrationWarning>
      <body>
        <ThemeScript />
        {children}
      </body>
    </html>
  )
}
