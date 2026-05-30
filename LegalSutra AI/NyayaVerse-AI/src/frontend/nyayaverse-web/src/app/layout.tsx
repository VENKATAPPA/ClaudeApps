import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display, Noto_Sans_Devanagari } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })
const devanagari = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--font-devanagari', weight: ['400', '500', '600', '700'] })

export const metadata: Metadata = {
  title: { default: 'NyayaVerse AI — न्यायवर्स एआई', template: '%s | NyayaVerse AI' },
  description: 'AI-powered Legal Intelligence Platform for India — Constitution, Laws, Case Analysis, Legal Drafting',
  keywords: ['Indian law', 'legal AI', 'Supreme Court', 'Constitution of India', 'IPC', 'BNS', 'legal assistant'],
  authors: [{ name: 'NyayaVerse AI' }],
  metadataBase: new URL('https://nyayaverse.in'),
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://nyayaverse.in',
    title: 'NyayaVerse AI — न्यायवर्स एआई',
    description: 'Enterprise-grade AI Legal Intelligence Platform for India',
    siteName: 'NyayaVerse AI',
  },
  manifest: '/manifest.json',
  icons: { icon: '/favicon.ico', apple: '/apple-touch-icon.png' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#4f46e5' }, { media: '(prefers-color-scheme: dark)', color: '#1e1b4b' }],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${playfair.variable} ${devanagari.variable} font-sans antialiased`}>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              className: 'dark:bg-gray-800 dark:text-white',
              duration: 4000,
              style: { borderRadius: '8px', fontSize: '14px' },
            }}
          />
        </Providers>
      </body>
    </html>
  )
}
