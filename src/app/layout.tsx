import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
  title: {
    default: 'HopeFoundAgain',
    template: '%s | HopeFoundAgain',
  },
  description:
    'A privacy-first lost-and-found platform that reunites people with their lost belongings through trust, verification, and community.',
  keywords: ['lost and found', 'lost items', 'found items', 'privacy', 'community'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
