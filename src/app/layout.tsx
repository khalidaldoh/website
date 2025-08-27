import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ClassSight - Classroom Analytics Dashboard',
  description: 'Advanced classroom occupancy and attention analytics platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gradient-to-br from-[#18181b] via-[#312e81] to-[#18181b] min-h-screen text-gray-200">
        <div className="max-w-7xl mx-auto p-6">
          {children}
        </div>
      </body>
    </html>
  )
}