// Unified Client Subscription, Chat Pack Quota & Referral Bonus Ledger

export interface UserPlan {
  plan: 'free' | 'pro' | 'master';
  freeReadingsUsed: number;
  maxFreeReadings: number;
  expiresAt?: string; // ISO date
  sessionId?: string;
  dayKey?: string; // "YYYY-MM-DD" for daily reset tracking
  chatTurnsUsedToday?: number;
  chatPackTurns?: number;
  chatDayKey?: string;
  hadPro?: boolean;
  creditedOrders?: string[];
  creditedBonuses?: string[];
}

const STORAGE_KEY = 'daimon_user_plan';
const REPORTS_KEY = 'daimon_reports';
const MAX_FREE_READINGS_PER_DAY = 2;
const MAX_FREE_CHAT_TURNS_PER_DAY = 3;
export const CHAT_PACK_TURNS_GRANT = 30;

function getCurrentDayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getDefaultPlan(): UserPlan {
  return {
    plan: 'free',
    freeReadingsUsed: 0,
    maxFreeReadings: MAX_FREE_READINGS_PER_DAY,
    dayKey: getCurrentDayKey(),
    chatTurnsUsedToday: 0,
    chatPackTurns: 0,
    chatDayKey: getCurrentDayKey(),
    creditedOrders: [],
    creditedBonuses: [],
  };
}

export function getUserPlan(): UserPlan {
  if (typeof window === 'undefined') return getDefaultPlan();

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return getDefaultPlan();

    const parsed: UserPlan = JSON.parse(stored);

    const currentDay = getCurrentDayKey();
    const needsReset = parsed.plan === 'free' && (
      parsed.dayKey !== currentDay ||
      (parsed.dayKey && parsed.dayKey.length <= 7)
    );
    if (needsReset) {
      parsed.freeReadingsUsed = 0;
      parsed.dayKey = currentDay;
      parsed.maxFreeReadings = MAX_FREE_READINGS_PER_DAY;
      setUserPlan(parsed);
    }

    if (parsed.chatDayKey !== currentDay) {
      parsed.chatTurnsUsedToday = 0;
      parsed.chatDayKey = currentDay;
      setUserPlan(parsed);
    }

    if (parsed.plan !== 'free' && parsed.expiresAt) {
      if (new Date(parsed.expiresAt) < new Date()) {
        const reset = getDefaultPlan();
        reset.hadPro = true;
        reset.chatPackTurns = parsed.chatPackTurns || 0;
        reset.creditedOrders = parsed.creditedOrders || [];
        reset.creditedBonuses = parsed.creditedBonuses || [];
        setUserPlan(reset);
        return reset;
      }
    }

    if (!parsed.maxFreeReadings) {
      parsed.maxFreeReadings = MAX_FREE_READINGS_PER_DAY;
    }

    return parsed;
  } catch {
    return getDefaultPlan();
  }
}

export function setUserPlan(plan: UserPlan): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
  } catch {
    // Storage full or unavailable
  }
}

export function activateSubscriptionPlan(tier: 'pro' | 'master', orderId?: string): void {
  if (typeof window === 'undefined') return;
  const current = getUserPlan();
  const days = tier === 'master' ? 366 : 32;
  const nextExpires = new Date(Date.now() + days * 86_400_000).toISOString();
  // Keep longer expiry if already active on annual
  const keepExistingMaster =
    current.plan === 'master'
    && tier === 'pro'
    && current.expiresAt
    && new Date(current.expiresAt) > new Date(nextExpires);

  const credited = new Set(current.creditedOrders || []);
  if (orderId) credited.add(orderId);

  setUserPlan({
    ...current,
    plan: keepExistingMaster ? 'master' : tier,
    expiresAt: keepExistingMaster ? current.expiresAt : nextExpires,
    hadPro: true,
    creditedOrders: Array.from(credited).slice(-50),
  });
}

export function creditChatPackOrder(orderId: string, turns = CHAT_PACK_TURNS_GRANT): boolean {
  if (typeof window === 'undefined') return false;
  const key = (orderId || 'chat-pack-default').trim();
  const current = getUserPlan();
  const credited = new Set(current.creditedOrders || []);
  if (credited.has(key)) return false;
  credited.add(key);
  setUserPlan({
    ...current,
    chatPackTurns: (current.chatPackTurns || 0) + turns,
    creditedOrders: Array.from(credited).slice(-50),
  });
  return true;
}

export function grantReferralBonusTurns(bonusKey: string, turns = 3): boolean {
  if (typeof window === 'undefined' || !bonusKey) return false;
  const current = getUserPlan();
  const bonuses = new Set(current.creditedBonuses || []);
  if (bonuses.has(bonusKey)) return false;
  bonuses.add(bonusKey);
  setUserPlan({
    ...current,
    chatPackTurns: (current.chatPackTurns || 0) + turns,
    creditedBonuses: Array.from(bonuses).slice(-50),
  });
  return true;
}

export function unlockLegacyReportKey(productKey: string): void {
  if (typeof window === 'undefined' || !productKey) return;
  try {
    const raw = localStorage.getItem(REPORTS_KEY);
    const owned: string[] = raw ? JSON.parse(raw) : [];
    if (!owned.includes(productKey)) {
      owned.push(productKey);
      localStorage.setItem(REPORTS_KEY, JSON.stringify(owned));
    }
  } catch {
    // ignore
  }
}

export function canUseReading(): boolean {
  const plan = getUserPlan();
  if (plan.plan === 'pro' || plan.plan === 'master') return true;
  return plan.freeReadingsUsed < plan.maxFreeReadings;
}

export function useReading(): void {
  const plan = getUserPlan();
  if (plan.plan === 'pro' || plan.plan === 'master') return;
  plan.freeReadingsUsed += 1;
  plan.dayKey = getCurrentDayKey();
  setUserPlan(plan);
}

export function isPro(): boolean {
  const plan = getUserPlan();
  return plan.plan === 'pro' || plan.plan === 'master';
}

export function getReadingsRemaining(): number {
  const plan = getUserPlan();
  if (plan.plan === 'pro' || plan.plan === 'master') return Infinity;
  return Math.max(0, plan.maxFreeReadings - plan.freeReadingsUsed);
}

export function canUseChatTurn(): boolean {
  const plan = getUserPlan();
  if (plan.plan === 'pro' || plan.plan === 'master') return true;
  const freeLeft = MAX_FREE_CHAT_TURNS_PER_DAY - (plan.chatTurnsUsedToday || 0);
  const packLeft = plan.chatPackTurns || 0;
  return freeLeft > 0 || packLeft > 0;
}

export function useChatTurn(): void {
  const plan = getUserPlan();
  if (plan.plan === 'pro' || plan.plan === 'master') return;
  const freeLeft = MAX_FREE_CHAT_TURNS_PER_DAY - (plan.chatTurnsUsedToday || 0);
  if (freeLeft > 0) {
    plan.chatTurnsUsedToday = (plan.chatTurnsUsedToday || 0) + 1;
  } else if ((plan.chatPackTurns || 0) > 0) {
    plan.chatPackTurns = (plan.chatPackTurns || 0) - 1;
  }
  plan.chatDayKey = getCurrentDayKey();
  setUserPlan(plan);
}

export interface ChatQuota {
  freeLeftToday: number;
  packLeft: number;
  total: number;
  unlimited: boolean;
  maxFreePerDay: number;
}

export function getChatQuota(): ChatQuota {
  const plan = getUserPlan();
  if (plan.plan === 'pro' || plan.plan === 'master') {
    return { freeLeftToday: Infinity, packLeft: Infinity, total: Infinity, unlimited: true, maxFreePerDay: MAX_FREE_CHAT_TURNS_PER_DAY };
  }
  const freeLeftToday = Math.max(0, MAX_FREE_CHAT_TURNS_PER_DAY - (plan.chatTurnsUsedToday || 0));
  const packLeft = plan.chatPackTurns || 0;
  return {
    freeLeftToday,
    packLeft,
    total: freeLeftToday + packLeft,
    unlimited: false,
    maxFreePerDay: MAX_FREE_CHAT_TURNS_PER_DAY,
  };
}

export function hasReport(product: string): boolean {
  if (isPro()) return true;
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem(REPORTS_KEY);
    const owned: string[] = raw ? JSON.parse(raw) : [];
    return owned.includes(product);
  } catch {
    return false;
  }
}
