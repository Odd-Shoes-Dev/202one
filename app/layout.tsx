import type { Metadata } from 'next'
import { Roboto, Space_Grotesk } from 'next/font/google'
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
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var t=localStorage.getItem('202one-theme');if(t==='light')document.documentElement.setAttribute('data-theme','light');})()`,
          }}
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  )
}
