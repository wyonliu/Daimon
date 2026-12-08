'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { captureUrlAttribution } from '@/lib/attribution';

export default function AttributionTracker() {
  const pathname = usePathname();

  useEffect(() => {
    captureUrlAttribution();
  }, [pathname]);

  return null;
}
