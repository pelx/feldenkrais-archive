import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Feldenkrais Archive',
  description: 'Amherst Training & Sussex 9 Archive',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
