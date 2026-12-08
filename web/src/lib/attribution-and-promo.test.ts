import { describe, it, expect, beforeEach } from 'vitest';
import {
  captureUrlAttribution,
  getStoredAttribution,
  getActivePromoCode,
  setActivePromoCode,
  DEFAULT_LAUNCH_PROMO,
} from './attribution';
import { SKU_CATALOG } from './server/payments';

class MemStore {
  private m = new Map<string, string>();
  getItem(k: string) {
    return this.m.has(k) ? this.m.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, String(v));
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  clear() {
    this.m.clear();
  }
}

describe('Round 10 Commercial Paid Attribution, Promo Engine & StoreKit 2 SKU Parity', () => {
  let store: MemStore;

  beforeEach(() => {
    store = new MemStore();
    Object.defineProperty(globalThis, 'localStorage', {
      value: store,
      configurable: true,
      writable: true,
    });
  });

  it('captures first-touch and last-touch UTM parameters plus promo codes cleanly', () => {
    Object.defineProperty(globalThis, 'window', {
      value: {
        localStorage: store,
        location: { search: '?utm_source=xhs&utm_medium=paid&utm_campaign=fire2026&promo=daimon20' },
      },
      configurable: true,
      writable: true,
    });

    const first = captureUrlAttribution();
    expect(first?.firstSource).toBe('xhs');
    expect(first?.lastSource).toBe('xhs');
    expect(first?.promo).toBe('DAIMON20');
    expect(getActivePromoCode()).toBe('DAIMON20');

    // Second touch from X retargeting preserves firstSource='xhs' while updating lastSource='x_ads'
    Object.defineProperty(globalThis, 'window', {
      value: {
        localStorage: store,
        location: { search: '?utm_source=x_ads&utm_campaign=retarget_bond' },
      },
      configurable: true,
      writable: true,
    });

    const second = captureUrlAttribution();
    expect(second?.firstSource).toBe('xhs');
    expect(second?.lastSource).toBe('x_ads');
    expect(second?.lastCampaign).toBe('retarget_bond');
    expect(getStoredAttribution()?.promo).toBe('DAIMON20');

    setActivePromoCode('VIP30');
    expect(getActivePromoCode()).toBe('VIP30');
  });

  it('defaults to official launch promo code DAIMON20 and enforces 8-for-8 StoreKit 2 Product ID parity', () => {
    Object.defineProperty(globalThis, 'window', {
      value: { localStorage: store, location: { search: '' } },
      configurable: true,
      writable: true,
    });
    expect(getActivePromoCode()).toBe(DEFAULT_LAUNCH_PROMO);

    const expectedAppleIds: Record<string, string> = {
      'bond-deep': 'quest.daimon.unlock.bond.deep',
      'chat-pack': 'quest.daimon.unlock.chat.pack',
      'relationship-crossroads': 'quest.daimon.unlock.relationship.crossroads',
      'annual-pivot': 'quest.daimon.unlock.annual.pivot',
      'career-pivot': 'quest.daimon.unlock.career.pivot',
      'naming-atelier': 'quest.daimon.unlock.naming.atelier',
      'sanctuary-month': 'quest.daimon.sub.sanctuary.monthly',
      'sanctuary-year': 'quest.daimon.sub.sanctuary.yearly',
    };

    for (const [sku, appleId] of Object.entries(expectedAppleIds)) {
      expect(SKU_CATALOG[sku].appleProductId).toBe(appleId);
    }
  });
});
