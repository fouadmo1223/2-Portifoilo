import { Geist, JetBrains_Mono } from 'next/font/google'
import './admin.css'

const geist = Geist({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-geist', display: 'swap' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-jetbrains', display: 'swap' })

export const metadata = { title: 'Admin', robots: { index: false, follow: false } }
export const viewport = { themeColor: '#05070c', colorScheme: 'dark' }

export default function AdminRoot({ children }) {
  return <div className={`admin-root ${geist.variable} ${jetbrains.variable}`}>{children}</div>
}
