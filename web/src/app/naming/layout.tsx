import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '八字起名 · BaZi Naming — Daimon',
  description: 'Given names chosen from your child’s actual favorable elements (喜用神), each explained — not templated five-grid lookups.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
