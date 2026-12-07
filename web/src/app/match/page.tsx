'use client';
import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function RedirectToBond() {
  const router = useRouter();
  const sp = useSearchParams();
  useEffect(() => {
    const q = sp.toString();
    router.replace(q ? `/bond?${q}` : '/bond');
  }, [router, sp]);
  return <main className="min-h-[100dvh] bg-pattern" />;
}

export default function LegacyMatchRedirect() {
  return <Suspense fallback={<main className="min-h-[100dvh] bg-pattern" />}><RedirectToBond /></Suspense>;
}
