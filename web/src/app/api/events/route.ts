import { NextRequest, NextResponse } from 'next/server';
import { guardRequest, isAnonymousId } from '@/lib/api-guard';
import { getDaimonDatabase } from '@/lib/server/database';

const ALLOWED_EVENTS = new Set([
  'landing_view',
  'profile_completed',
  'chart_opened',
  'daily_view',
  'relationship_view',
  'share_created',
  'paywall_viewed',
  'checkout_intent',
  'checkout_sheet_viewed',
  'checkout_initiated',
  'purchase_verified',
  'reading_calibrated',
  'daily_checkin',
  'journey_view',
  'feedback_submitted',
  'data_exported',
  'data_deleted',
  'analytics_consent',
  'account_registered',
  'account_signed_in',
  'credits_redeemed_sku',
]);

const ALLOWED_PROPERTIES = new Set([
  'has_profile',
  'source',
  'has_hour',
  'interest_count',
  'plan',
  'price',
  'sku',
  'order_id',
  'return_url',
  'result',
  'surface',
  'rating',
  'category',
  'streak',
  'enabled',
  'share_type',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'promo',
  'ref',
  'referral_applied',
  'cost',
  'credits_offset',
]);

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'events', 60);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    if (!ALLOWED_EVENTS.has(body.event) || !isAnonymousId(body.anonymousId)) {
      return NextResponse.json({ error: 'Invalid event' }, { status: 400 });
    }

    const properties = body.properties && typeof body.properties === 'object'
      ? Object.fromEntries(
          Object.entries(body.properties)
            .filter(([key, value]) => ALLOWED_PROPERTIES.has(key) && ['string', 'number', 'boolean'].includes(typeof value))
            .slice(0, 10),
        )
      : {};
    const path = typeof body.path === 'string' ? body.path.slice(0, 200) : '';
    const db = getDaimonDatabase();
    let stored = false;

    if (db) {
      await db.prepare(
        'INSERT INTO product_events (anonymous_id, event, path, properties) VALUES (?, ?, ?, ?)',
      ).bind(body.anonymousId, body.event, path, JSON.stringify(properties)).run();
      stored = true;
    }

    const projectKey = process.env.POSTHOG_API_KEY;
    if (!projectKey) {
      return NextResponse.json({ accepted: stored, stored, forwarded: false }, { status: stored ? 201 : 503 });
    }

    const host = process.env.POSTHOG_HOST || 'https://us.i.posthog.com';
    const upstream = await fetch(`${host.replace(/\/$/, '')}/i/v0/e/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: projectKey,
        event: body.event,
        distinct_id: body.anonymousId,
        properties: { ...properties, path },
      }),
    });

    const accepted = stored || upstream.ok;
    return NextResponse.json({ accepted, stored, forwarded: upstream.ok }, { status: accepted ? 202 : 502 });
  } catch {
    return NextResponse.json({ error: 'Invalid event payload' }, { status: 400 });
  }
}
