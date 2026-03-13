import type { Metadata } from 'next'
import { Urbanist, DM_Sans, Outfit } from 'next/font/google'
import './globals.css'

const urbanist = Urbanist({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['700', '800'],
})

const dmSans = DM_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

const outfit = Outfit({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['700'],
})

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? 'https://musicmatch.app'
  ),
  title: 'MusicMatch - 探索你的音樂品味',
  description:
    '透過 Spotify 分析你的聽歌紀錄，跟朋友比較音樂品味，產生有趣的視覺化報告。',
  openGraph: {
    title: 'MusicMatch - 探索你的音樂品味',
    description:
      '透過 Spotify 分析你的聽歌紀錄，跟朋友比較音樂品味，產生有趣的視覺化報告。',
    siteName: 'MusicMatch',
    locale: 'zh_TW',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MusicMatch - 探索你的音樂品味',
    description:
      '透過 Spotify 分析你的聽歌紀錄，跟朋友比較音樂品味，產生有趣的視覺化報告。',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-Hant">
      <body
        className={`${urbanist.variable} ${dmSans.variable} ${outfit.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  )
}
