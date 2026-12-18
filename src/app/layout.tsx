import type { Metadata } from "next"
import { Space_Grotesk, Syne, DM_Mono } from "next/font/google"
import "./globals.css"

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" })
const syne = Syne({ subsets: ["latin"], variable: "--font-syne" })
const dmMono = DM_Mono({ weight: ["300", "400", "500"], subsets: ["latin"], variable: "--font-dm-mono" })

export const metadata: Metadata = {
  title: "Pulse — Analytics Dashboard | Zolentix",
  description: "Real-time analytics dashboard by Zolentix. KPIs, conversion funnels, channel insights.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${spaceGrotesk.variable} ${syne.variable} ${dmMono.variable} font-body antialiased`}>
        {children}
      </body>
    </html>
  )
}
