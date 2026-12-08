'use client';

import { getAnonymousId } from './analytics';
import { recordVerifiedPurchase } from './entitlements-client';

export interface ClientLedgerEntry {
  id: string;
  delta: number;
  balanceAfter: number;
  reason: string;
  note: string | null;
  createdAt: string;
}

export interface ClientWalletSummary {
  balance: number;
  lifetimeEarned: number;
  lifetimeSpent: number;
  referralCount: number;
  referralCode: string | null;
  checkedInToday: boolean;
  recentLedger: ClientLedgerEntry[];
}

export interface CreditsApiResponse {
  ok: boolean;
  signedIn: boolean;
  user?: { id: string; email: string; locale: string };
  wallet?: ClientWalletSummary;
  entitlements?: Array<{ sku: string; orderId?: string }>;
  welcomeCredits: number;
  dailyCheckinCredits: number;
  referralCredits: number;
  skuRedeemCosts: Record<string, number>;
  skuPurchaseGrants: Record<string, number>;
}

export const WALLET_UPDATED_EVENT = 'daimon-wallet-updated';

export function notifyWalletUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(WALLET_UPDATED_EVENT));
  }
}

export async function fetchCreditsState(): Promise<CreditsApiResponse | null> {
  if (typeof window === 'undefined') return null;
  try {
    const anon = getAnonymousId();
    const qs = anon ? `?anonymousId=${encodeURIComponent(anon)}` : '';
    const res = await fetch(`/api/credits${qs}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as CreditsApiResponse;
    if (data.entitlements) {
      for (const e of data.entitlements) {
        if (e?.sku) recordVerifiedPurchase(e.sku, e.orderId);
      }
    }
    return data;
  } catch {
    return null;
  }
}
