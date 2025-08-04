import type React from "react"
import type { Metadata } from "next"
import { ClientThemeProvider } from "@/components/ClientThemeProvider"
import { Inter } from "next/font/google"
import "../globals.css" // Import globals.css at the top of the file

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Bespoke Clothing Dashboard",
  description: "Dashboard for managing bespoke clothing customers and orders",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
      <ClientThemeProvider>{children}</ClientThemeProvider>    
      </body>
    </html>
  )
}






