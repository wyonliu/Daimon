'use client';

import { captureUrlAttribution, getStoredAttribution } from './attribution';

export type AnalyticsEvent =
  | 'landing_view'
  | 'profile_completed'
  | 'chart_opened'
  | 'daily_view'
  | 'relationship_view'
  | 'share_created'
  | 'paywall_viewed'
  | 'checkout_intent'
  | 'daily_checkin'
  | 'journey_view'
  | 'feedback_submitted'
  | 'reading_calibrated'
  | 'data_exported'
  | 'data_deleted'
  | 'analytics_consent'
  | 'bond_roster_saved'
  | 'bond_5s_complete'
  | 'momentary_oracle_cast'
  | 'blind_test_rated'
  | 'checkout_sheet_viewed'
  | 'checkout_initiated'
  | 'purchase_verified'
  | 'account_registered'
  | 'account_signed_in'
  | 'credits_redeemed_sku';

const ANON_KEY = 'daimon_anon_id';
const CONSENT_KEY = 'daimon_analytics_consent';

export type AnalyticsConsent = 'granted' | 'denied' | 'unknown';

export function getAnonymousId(): string {
  try {
    const current = localStorage.getItem(ANON_KEY);
    if (current) return current;
    const next = crypto.randomUUID();
    localStorage.setItem(ANON_KEY, next);
    return next;
  } catch {
    return 'anonymous';
  }
}

export function getAnalyticsConsent(): AnalyticsConsent {
  if (typeof window === 'undefined') return 'unknown';
  const value = localStorage.getItem(CONSENT_KEY);
  return value === 'granted' || value === 'denied' ? value : 'unknown';
}

export function setAnalyticsConsent(consent: Exclude<AnalyticsConsent, 'unknown'>): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CONSENT_KEY, consent);
}

export function track(event: AnalyticsEvent, properties: Record<string, string | number | boolean> = {}): void {
  if (typeof window === 'undefined' || navigator.doNotTrack === '1' || getAnalyticsConsent() === 'denied') return;
  const attr = captureUrlAttribution() || getStoredAttribution();
  const enriched: Record<string, string | number | boolean> = {
    ...(attr?.lastSource ? { utm_source: attr.lastSource } : {}),
    ...(attr?.lastMedium ? { utm_medium: attr.lastMedium } : {}),
    ...(attr?.lastCampaign ? { utm_campaign: attr.lastCampaign } : {}),
    ...(attr?.promo ? { promo: attr.promo } : {}),
    ...properties,
  };

  const payload = JSON.stringify({
    event,
    anonymousId: getAnonymousId(),
    path: window.location.pathname,
    properties: enriched,
  });
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/events', new Blob([payload], { type: 'application/json' }));
    return;
  }
  void fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true });
}
