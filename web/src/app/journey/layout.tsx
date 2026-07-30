import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '我的旅程 — Daimon',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
