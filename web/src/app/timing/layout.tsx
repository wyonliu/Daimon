import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '择吉生子 · Auspicious Birth Timing — Daimon',
  description: 'Choose the most auspicious moment within a medically safe window. Every candidate time is a real, astronomically-computed BaZi chart, ranked by classical quality.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
