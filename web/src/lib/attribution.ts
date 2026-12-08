'use client';

export interface AttributionRecord {
  firstSource?: string;
  firstMedium?: string;
  firstCampaign?: string;
  lastSource?: string;
  lastMedium?: string;
  lastCampaign?: string;
  lastContent?: string;
  ref?: string;
  promo?: string;
  capturedAt: string;
}

const ATTR_KEY = 'daimon_attribution_v1';
export const DEFAULT_LAUNCH_PROMO = 'DAIMON20';

function cleanToken(val: string | null, maxLen = 48): string | undefined {
  if (!val) return undefined;
  const cleaned = val.trim().replace(/[^A-Za-z0-9_.-]/g, '').slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : undefined;
}

export function getStoredAttribution(): AttributionRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(ATTR_KEY);
    return raw ? (JSON.parse(raw) as AttributionRecord) : null;
  } catch {
    return null;
  }
}

export function captureUrlAttribution(): AttributionRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const src = cleanToken(params.get('utm_source'));
    const med = cleanToken(params.get('utm_medium'));
    const cmp = cleanToken(params.get('utm_campaign'));
    const cnt = cleanToken(params.get('utm_content'));
    const ref = cleanToken(params.get('ref'));
    const promo = cleanToken(params.get('promo') || params.get('code'), 24)?.toUpperCase();

    const existing = getStoredAttribution();
    if (!src && !med && !cmp && !ref && !promo) {
      return existing;
    }

    const next: AttributionRecord = {
      firstSource: existing?.firstSource || src,
      firstMedium: existing?.firstMedium || med,
      firstCampaign: existing?.firstCampaign || cmp,
      lastSource: src || existing?.lastSource,
      lastMedium: med || existing?.lastMedium,
      lastCampaign: cmp || existing?.lastCampaign,
      lastContent: cnt || existing?.lastContent,
      ref: ref || existing?.ref,
      promo: promo || existing?.promo,
      capturedAt: existing?.capturedAt || new Date().toISOString(),
    };

    localStorage.setItem(ATTR_KEY, JSON.stringify(next));
    return next;
  } catch {
    return null;
  }
}

export function getActivePromoCode(): string {
  const stored = getStoredAttribution();
  return stored?.promo || DEFAULT_LAUNCH_PROMO;
}

export function setActivePromoCode(code: string): void {
  if (typeof window === 'undefined') return;
  const clean = cleanToken(code, 24)?.toUpperCase() || '';
  const existing = getStoredAttribution() || { capturedAt: new Date().toISOString() };
  try {
    localStorage.setItem(
      ATTR_KEY,
      JSON.stringify({
        ...existing,
        promo: clean || undefined,
      }),
    );
  } catch {
    // ignore
  }
}
