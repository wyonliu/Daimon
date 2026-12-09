'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { CompatibilityResult, RelationshipMode } from '@/lib/bazi/compatibility';
import { calculateBazi } from '@/lib/bazi/calculator';
import {
  BondRosterPerson,
  computeDailyBondWeather,
  DailyBondWeather,
  loadBondRoster,
  removePersonFromRoster,
  savePersonToRoster,
} from '@/lib/bond-roster';
import { useLocale } from '@/components/LocaleProvider';
import { getProfile } from '@/lib/user-profile';
import { isPro } from '@/lib/subscription';
import { hasSkuAccess, syncServerEntitlements } from '@/lib/entitlements-client';
import { generateMatchCard, shareOrDownloadCanvas } from '@/lib/share-image';
import { getAnonymousId, track } from '@/lib/analytics';

const MODES: { id: RelationshipMode; zh: string; en: string; subZh: string; subEn: string }[] = [
  { id: 'romantic', zh: '曖昧／伴侶', en: 'Romantic', subZh: '張力・暗礁・破冰', subEn: 'Spark · Blind Spot · Repair' },
  { id: 'cofounder', zh: '事業合夥人', en: 'Co-Founder', subZh: '權責・現金流・大運同步', subEn: 'Execution · Trust · Cycle Sync' },
  { id: 'friend', zh: '摯友知己', en: 'Best Friend', subZh: '頻率・邊界・長久度', subEn: 'Resonance · Space · Longevity' },
  { id: 'family', zh: '家人／親子', en: 'Family', subZh: '代際期待・溝通解法', subEn: 'Generational Rhythm · Care' },
];

function BondContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';

  const inviteParam = searchParams.get('invite') || '';
  const modeParam = (searchParams.get('mode') as RelationshipMode) || 'romantic';

  const [mode, setMode] = useState<RelationshipMode>(
    MODES.some((m) => m.id === modeParam) ? modeParam : 'romantic',
  );
  const [nameA, setNameA] = useState('');
  const [dateA, setDateA] = useState('1994-06-15');
  const [genderA, setGenderA] = useState<'male' | 'female'>('female');

  const [nameB, setNameB] = useState('');
  const [dateB, setDateB] = useState('1992-11-08');
  const [genderB, setGenderB] = useState<'male' | 'female'>('male');

  const [roster, setRoster] = useState<BondRosterPerson[]>([]);
  const [selectedRosterId, setSelectedRosterId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  const [inviteHostName, setInviteHostName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<CompatibilityResult | null>(null);
  const [bondAiReading, setBondAiReading] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [inviteUrl, setInviteUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setUnlocked(isPro() || hasSkuAccess('bond-deep'));
    void syncServerEntitlements().then(() => { if (hasSkuAccess('bond-deep')) setUnlocked(true); });
    setRoster(loadBondRoster());
    const saved = getProfile();
    if (saved && !inviteParam) {
      setNameA(saved.name || '');
      setDateA(`${saved.year}-${String(saved.month).padStart(2, '0')}-${String(saved.day).padStart(2, '0')}`);
      setGenderA(saved.gender);
    }
    if (inviteParam) {
      void fetch(`/api/match/invite/${encodeURIComponent(inviteParam)}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.valid && d?.displayName) setInviteHostName(d.displayName);
        })
        .catch(() => undefined);
    }
  }, [inviteParam]);

  const parseYmd = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return { year: y || 1995, month: m || 6, day: d || 15 };
  };

  // Live Daily Relationship Weather across everyone in the User's Bond Roster
  const rosterWeathers: DailyBondWeather[] = useMemo(() => {
    if (roster.length === 0) return [];
    try {
      const pA = parseYmd(dateA);
      const savedProf = getProfile();
      const userBazi = calculateBazi(pA.year, pA.month, pA.day, 12, genderA);
      return roster.map((member) => computeDailyBondWeather(userBazi, member));
    } catch {
      return [];
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roster, dateA, genderA]);

  const activeRosterWeather = useMemo(
    () => rosterWeathers.find((w) => w.person.id === selectedRosterId) || rosterWeathers[0] || null,
    [rosterWeathers, selectedRosterId],
  );

  const handleSaveCurrentToRoster = () => {
    const pB = parseYmd(dateB);
    const updated = savePersonToRoster({
      name: nameB.trim() || (zh ? '神秘對象' : 'New Bond'),
      mode,
      year: pB.year,
      month: pB.month,
      day: pB.day,
      hour: null,
      gender: genderB,
    });
    setRoster(updated);
    if (updated[0]) setSelectedRosterId(updated[0].id);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
    track('bond_roster_saved', { mode });
  };

  const runInstantBond = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    setBondAiReading('');

    try {
      const pA = parseYmd(dateA);
      const savedProf = getProfile();
      const pB = parseYmd(dateB);

      const response = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          inviteParam
            ? {
                inviteCode: inviteParam,
                mode,
                anonymousId: getAnonymousId(),
                locale,
                personB: { ...pB, hour: null, gender: genderB, name: nameB || (zh ? '你' : 'You') },
              }
            : {
                mode,
                anonymousId: getAnonymousId(),
                locale,
                personA: { ...pA, hour: savedProf?.hour ?? null, minute: savedProf?.minute ?? 0, cityKey: savedProf?.cityKey, timeBasis: savedProf?.timeBasis, gender: genderA, name: nameA || (zh ? '甲方' : 'Person A') },
                personB: { ...pB, hour: null, gender: genderB, name: nameB || (zh ? '乙方' : 'Person B') },
              },
        ),
      });

      const contentType = response.headers.get('Content-Type') || '';
      if (contentType.includes('application/json')) {
        const data = await response.json();
        if (data.compatibility) {
          setResult(data.compatibility);
          track('bond_5s_complete', { mode });
        } else {
          throw new Error(data.error || 'Bond calculation failed');
        }
      } else {
        const reader = response.body?.getReader();
        if (!reader) throw new Error('No reader');
        const decoder = new TextDecoder();
        let buf = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split('\n');
          buf = lines.pop() || '';
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const raw = line.slice(6).trim();
            if (raw === '[DONE]') continue;
            try {
              const parsed = JSON.parse(raw);
              if (parsed.type === 'data' && parsed.compatibility) {
                setResult(parsed.compatibility);
                track('bond_5s_complete', { mode });
                setLoading(false);
              } else if ((parsed.type === 'text' || parsed.text) && parsed.text) {
                setBondAiReading((prev) => prev + String(parsed.text));
              }
            } catch {
              // ignore
            }
          }
        }
      }
    } catch {
      setError(zh ? '雙人羈絆推演失敗，請檢查日期後重試。' : 'Unable to compute bond chemistry. Please check dates and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateViralLink = async () => {
    const pA = parseYmd(dateA);
      const savedProf = getProfile();
    try {
      const res = await fetch('/api/match/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          anonymousId: getAnonymousId(),
          person: { ...pA, hour: 12, gender: genderA, name: nameA || (zh ? '我' : 'Me') },
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      const link = `${window.location.origin}/bond?invite=${encodeURIComponent(data.code)}&mode=${mode}`;
      setInviteUrl(link);
      await navigator.clipboard?.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleDownloadPoster = async () => {
    if (!result) return;
    setExporting(true);
    try {
      const canvas = await generateMatchCard({
        nameA: inviteHostName || nameA || (zh ? '甲方' : 'Person A'),
        nameB: nameB || (zh ? '乙方' : 'Person B'),
        overallScore: result.overallScore,
        timingSyncScore: result.timingSync.score,
        modeLabel: zh ? MODES.find((m) => m.id === mode)?.zh : MODES.find((m) => m.id === mode)?.en,
        stemA: result.dayMasterRelation.stemA,
        stemB: result.dayMasterRelation.stemB,
        elementA: result.dayMasterRelation.elementA,
        elementB: result.dayMasterRelation.elementB,
        elementRelation: result.dayMasterRelation.elementRelation,
        sparkHeadline: zh ? result.bondDynamics.sparkZh : result.bondDynamics.sparkEn,
        emotional: result.categoryScores.emotional,
        intellectual: result.categoryScores.intellectual,
        physical: result.categoryScores.physical,
        spiritual: result.categoryScores.spiritual,
        practical: result.categoryScores.practical,
        strengths: result.strengths,
        locale: zh ? 'zh-TW' : 'en',
      });
      await shareOrDownloadCanvas(canvas, 'daimon-bond-card.png');
    } finally {
      setExporting(false);
    }
  };

  const deepLinkHref = `daimon://bond?mode=${mode}${inviteParam ? `&invite=${encodeURIComponent(inviteParam)}` : ''}`;

  return (
    <main className="min-h-screen pb-28 px-4 pt-6">
      <div className="max-w-xl mx-auto space-y-6">
        <header className="relative z-10 border-b border-white/[0.06] px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          <Link href="/" className="text-xs text-paper-300/70 hover:text-gold-400 transition-colors whitespace-nowrap">
            ← {zh ? '返回' : 'Home'}
          </Link>
          <span className="text-[11px] tracking-[0.2em] uppercase text-gold-400 font-medium whitespace-nowrap truncate">
            {zh ? '羈絆星圖 · 每日氣象' : 'SOUL ROSTER & WEATHER'}
          </span>
          <Link href="/match" className="text-xs text-gold-400/90 hover:underline whitespace-nowrap">
            {zh ? '專業全盤' : 'Pro View'}
          </Link>
        </div>
      </header>

        {/* DAILY ADDICTIVE SOCIAL LOOP: My Bond Circle Live Relationship Weather */}
        {!inviteParam && rosterWeathers.length > 0 && (
          <section className="glass-card rounded-2xl p-5 border border-gold-500/25 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400 block mb-0.5">
                  {zh ? '我的羈絆星圖 · 今日關係實時氣象台' : 'MY BOND CIRCLE · TODAY’S LIVE WEATHER'}
                </span>
                <h2 className="font-display text-lg font-bold text-paper-100">
                  {zh ? '隨每日流日跳動：今天誰在旺你，誰易擦火' : 'Live Daily Chemistry With Your Inner Circle'}
                </h2>
              </div>
            </div>

            {/* Horizontal Roster Pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 tabs-scroll">
              {rosterWeathers.map((w) => {
                const isSelected = activeRosterWeather?.person.id === w.person.id;
                const badgeCls =
                  w.weatherState === 'magnetic-peak'
                    ? 'text-gold-300'
                    : w.weatherState === 'glass-friction'
                      ? 'text-amber-300'
                      : 'text-emerald-300';
                return (
                  <button
                    key={w.person.id}
                    type="button"
                    onClick={() => setSelectedRosterId(w.person.id)}
                    className={`flex-shrink-0 rounded-xl px-3.5 py-2.5 text-left border transition-all ${
                      isSelected
                        ? 'bg-gold-500/15 border-gold-500/45'
                        : 'bg-white/[0.02] border-white/[0.07] hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-paper-100">{w.person.name}</span>
                      <span className={`text-xs font-mono font-bold ${badgeCls}`}>{w.todayTemperature}°</span>
                    </div>
                    <div className="text-[10px] text-paper-300/60 mt-0.5">
                      {zh ? w.badgeZh : w.badgeEn}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Person's Daily Handling Script & Red/Green Flag X-Ray */}
            {activeRosterWeather && (
              <div className="rounded-xl bg-void/75 border border-white/[0.07] p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-paper-100">{activeRosterWeather.person.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-gold-500/15 text-gold-300 font-mono">
                        {zh ? activeRosterWeather.badgeZh : activeRosterWeather.badgeEn}
                      </span>
                    </div>
                    <p className="text-xs text-paper-100/90 mt-2 leading-relaxed">
                      {zh ? activeRosterWeather.todayScriptZh : activeRosterWeather.todayScriptEn}
                    </p>
                  </div>
                  {!activeRosterWeather.person.isSampleArchetype && (
                    <button
                      type="button"
                      onClick={() => setRoster(removePersonFromRoster(activeRosterWeather.person.id))}
                      className="text-[11px] text-paper-300/40 hover:text-red-300"
                      aria-label="Remove"
                    >
                      ×
                    </button>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-2 pt-2 border-t border-white/[0.06] text-[11px]">
                  <div className="space-y-1">
                    <span className="text-emerald-300 font-semibold block">
                      {zh ? '◈ 綠旗共振點' : '◈ GREEN FLAGS'}
                    </span>
                    {(zh ? activeRosterWeather.greenFlagsZh : activeRosterWeather.greenFlagsEn).map((gf, i) => (
                      <p key={i} className="text-paper-200/80 leading-snug">{gf}</p>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <span className="text-amber-300 font-semibold block">
                      {zh ? '△ 潛在紅旗暗礁' : '△ RED FLAG WATCH'}
                    </span>
                    <p className="text-paper-300/75 leading-snug line-clamp-3">
                      {zh ? activeRosterWeather.redFlagZh : activeRosterWeather.redFlagEn}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        <div className="text-center space-y-2 pt-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold">
            {inviteHostName
              ? (zh ? `${inviteHostName} 邀你開啟雙人命盤羈絆` : `${inviteHostName} Invited You to Check Your Timing Sync`)
              : (zh ? '新增羈絆對象 · 5 秒測穿引力與大運同步率' : 'Add Anyone · Decode Chemistry & 10-Year Timing Sync')}
          </h1>
          <p className="text-xs text-paper-300/65 max-w-md mx-auto leading-relaxed">
            {zh
              ? '無需註冊登入。測完可一鍵存入你的「羈絆星圖」，每天早上看你們當日的相處氣溫與避坑話術。'
              : 'Zero login. Save them to your Bond Circle to track daily chemistry shifts every morning.'}
          </p>
        </div>

        {/* 4 Relationship Modes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`rounded-xl p-3 text-left border transition-all press-effect ${
                  active
                    ? 'bg-gold-500/14 border-gold-500/45 text-gold-300'
                    : 'bg-white/[0.02] border-white/[0.07] text-paper-300/70 hover:border-white/15'
                }`}
              >
                <div className="text-xs font-semibold">{zh ? m.zh : m.en}</div>
                <div className="text-[10px] opacity-65 mt-0.5 truncate">{zh ? m.subZh : m.subEn}</div>
              </button>
            );
          })}
        </div>

        {/* 5-Second Dual Date Form */}
        <form onSubmit={runInstantBond} className="glass-card rounded-2xl p-5 space-y-4">
          {!inviteParam && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-gold-500/85">
                <span>{zh ? '你的座標' : 'Your Coordinates'}</span>
                <div className="flex gap-1.5">
                  {(['female', 'male'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGenderA(g)}
                      className={`px-2 py-0.5 rounded text-[11px] border ${
                        genderA === g ? 'border-gold-500/45 bg-gold-500/15 text-gold-300' : 'border-white/10 text-paper-300/50'
                      }`}
                    >
                      {g === 'female' ? (zh ? '女' : 'F') : (zh ? '男' : 'M')}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={nameA}
                  onChange={(e) => setNameA(e.target.value)}
                  placeholder={zh ? '你的名字／代號' : 'Your Name'}
                  className="bg-void-lighter border border-white/10 rounded-xl px-3 py-2.5 text-sm text-paper-100 focus:border-gold-500 focus:outline-none"
                />
                <input
                  type="date"
                  value={dateA}
                  onChange={(e) => setDateA(e.target.value)}
                  required
                  className="bg-void-lighter border border-white/10 rounded-xl px-3 py-2.5 text-sm text-paper-100 focus:border-gold-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-gold-500/85">
              <span>{inviteParam ? (zh ? '輸入你的生日即可揭曉' : 'Enter Your Birthday to Reveal') : (zh ? '對方座標' : 'Their Coordinates')}</span>
              <div className="flex gap-1.5">
                {(['male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGenderB(g)}
                    className={`px-2 py-0.5 rounded text-[11px] border ${
                      genderB === g ? 'border-gold-500/45 bg-gold-500/15 text-gold-300' : 'border-white/10 text-paper-300/50'
                    }`}
                  >
                    {g === 'female' ? (zh ? '女' : 'F') : (zh ? '男' : 'M')}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={nameB}
                onChange={(e) => setNameB(e.target.value)}
                placeholder={inviteParam ? (zh ? '你的名字' : 'Your Name') : (zh ? 'TA 的名字／代號' : 'Their Name')}
                className="bg-void-lighter border border-white/10 rounded-xl px-3 py-2.5 text-sm text-paper-100 focus:border-gold-500 focus:outline-none"
              />
              <input
                type="date"
                value={dateB}
                onChange={(e) => setDateB(e.target.value)}
                required
                className="bg-void-lighter border border-white/10 rounded-xl px-3 py-2.5 text-sm text-paper-100 focus:border-gold-500 focus:outline-none"
              />
            </div>
          </div>

          {error && <p className="text-xs text-red-400 text-center">{error}</p>}

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void press-effect"
            >
              {loading
                ? (zh ? '推演雙人磁場與大運節奏…' : 'Decoding Chemistry & Timing…')
                : (zh ? '立即揭曉 5 秒羈絆懸念' : 'Reveal Instant Bond Chemistry')}
            </button>
            {!inviteParam && (
              <button
                type="button"
                onClick={handleCreateViralLink}
                className="px-4 py-3.5 rounded-xl border border-gold-500/30 text-xs text-gold-400 hover:bg-gold-500/10 transition-colors"
              >
                {copied ? (zh ? '邀請連結已複製' : 'Invite Link Copied') : (zh ? '生成私密合盤連結發給 TA' : 'Send 1-Tap Invite Link')}
              </button>
            )}
          </div>
          {inviteUrl && (
            <p className="text-[11px] text-paper-300/60 text-center break-all">
              {inviteUrl}
            </p>
          )}
        </form>

        {/* Suspense Reveal & Save to Soul Roster */}
        {result && (
          <div className="space-y-4 fade-in">
            <div className="glass-card rounded-2xl p-6 space-y-4 border border-gold-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] tracking-[0.2em] uppercase text-gold-500/80 block">
                    {zh ? MODES.find((m) => m.id === mode)?.zh : MODES.find((m) => m.id === mode)?.en}
                  </span>
                  <h2 className="font-display text-xl font-bold text-paper-100 mt-0.5">
                    {(inviteHostName || nameA || 'A')} × {(nameB || 'B')}
                  </h2>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-display font-bold text-gradient-gold">{result.overallScore}</div>
                  <div className="text-[10px] text-paper-300/50">{zh ? '結構契合指數' : 'Resonance Index'}</div>
                </div>
              </div>

              {/* 1-Tap Save to My Bond Circle */}
              <button
                type="button"
                onClick={handleSaveCurrentToRoster}
                className="w-full py-2.5 rounded-xl border border-gold-500/40 bg-gold-500/10 text-xs text-gold-300 font-medium hover:bg-gold-500/18 transition-colors"
              >
                {savedToast
                  ? (zh ? '◈ 已存入「我的羈絆星圖」· 每日更新關係氣溫' : '◈ Saved to Bond Circle · Live Daily Weather Enabled')
                  : (zh ? '+ 存入「我的羈絆星圖」（每天追蹤你們的實時摩擦／升溫日）' : '+ Save to My Bond Circle (Track Daily Chemistry Shifts)')}
              </button>

              {/* Decade Timing Sync Meter */}
              <div className="rounded-xl bg-void/70 border border-gold-500/20 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gold-400">
                    {zh ? '當下十年大運節奏同步率' : '10-Year Decade Timing Sync'}
                  </span>
                  <span className="text-sm font-mono font-bold text-gold-300">{result.timingSync.score}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold-700 to-gold-400"
                    style={{ width: `${result.timingSync.score}%` }}
                  />
                </div>
                <p className="text-xs text-paper-100 font-medium">
                  {zh ? result.timingSync.headlineZh : result.timingSync.headlineEn}
                </p>
                <p className="text-xs text-paper-200/75 leading-relaxed">
                  {zh ? result.timingSync.detailZh : result.timingSync.detailEn}
                </p>
              </div>

              {/* Free Spark + Icebreaker */}
              <div className="space-y-3 pt-1">
                <div className="rounded-xl bg-white/[0.025] border border-white/[0.07] p-4">
                  <div className="text-[10px] tracking-[0.18em] uppercase text-gold-500/75 mb-1">
                    {zh ? '第一眼宿命引力 · MAGNETIC SPARK' : 'MAGNETIC SPARK'}
                  </div>
                  <p className="text-xs sm:text-sm text-paper-100 leading-relaxed">
                    {zh ? result.bondDynamics.sparkZh : result.bondDynamics.sparkEn}
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.025] border border-white/[0.07] p-4">
                  <div className="text-[10px] tracking-[0.18em] uppercase text-gold-500/75 mb-1">
                    {zh ? '今晚破冰深聊題 · CONVERSATION KEY' : 'TONIGHT’S ICEBREAKER'}
                  </div>
                  <p className="text-xs sm:text-sm text-paper-200/90 italic leading-relaxed">
                    “{zh ? result.bondDynamics.icebreakerZh : result.bondDynamics.icebreakerEn}”
                  </p>
                </div>
              </div>

              {bondAiReading && unlocked && (
                <div className="rounded-xl bg-void/70 border border-gold-500/25 p-4 space-y-2">
                  <div className="text-[10px] tracking-[0.18em] uppercase text-gold-300">
                    {zh ? '守護靈雙盤合參深解 · LIVE SYNTHESIS' : 'DAIMON DUAL-CHART LIVE SYNTHESIS'}
                  </div>
                  <div className="text-xs sm:text-sm text-paper-100/90 leading-relaxed whitespace-pre-line">
                    {bondAiReading}
                  </div>
                </div>
              )}
              {/* Impulse $3.99 Micro-Unlock Gate */}
              {unlocked ? (
                <div className="grid sm:grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl bg-amber-500/[0.06] border border-amber-500/25 p-4">
                    <div className="text-[10px] tracking-[0.18em] uppercase text-amber-300 mb-1">
                      {zh ? '隱性暗礁雷區 · HIDDEN MINEFIELD' : 'HIDDEN MINEFIELD'}
                    </div>
                    <p className="text-xs text-paper-100/90 leading-relaxed">
                      {zh ? result.bondDynamics.minefieldZh : result.bondDynamics.minefieldEn}
                    </p>
                  </div>
                  <div className="rounded-xl bg-emerald-500/[0.06] border border-emerald-500/25 p-4">
                    <div className="text-[10px] tracking-[0.18em] uppercase text-emerald-300 mb-1">
                      {zh ? '冷戰破局錦囊 · REPAIR PROTOCOL' : 'STALEMATE REPAIR PROTOCOL'}
                    </div>
                    <p className="text-xs text-paper-100/90 leading-relaxed">
                      {zh ? result.bondDynamics.coldWarRepairZh : result.bondDynamics.coldWarRepairEn}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-gold-500/35 bg-gradient-to-b from-gold-500/[0.08] to-void p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-gold-400">
                      {zh ? '已檢出潛在相處暗礁與冷戰死結' : 'Hidden Friction Trigger & Repair Protocol Detected'}
                    </span>
                    <div className="flex items-baseline gap-1.5 font-mono">
                      <span className="text-[11px] line-through text-paper-300/45">$3.99</span>
                      <span className="text-xs font-bold text-gold-300">$3.19</span>
                    </div>
                  </div>
                  <p className="text-xs text-paper-200/75 leading-relaxed">
                    {zh
                      ? '單次解鎖完整《雙人暗面雷區 × 冷戰破局錦囊 × 未來三年關係轉折窗口》· 已自動套用首發 8 折碼 DAIMON20，註冊領 +30✦ 靈犀積分結帳再折 $0.60。'
                      : 'One-tap micro-unlock for your complete Hidden Minefield, Stalemate Repair Script, and 3-Year Timing Windows · Launch code DAIMON20 (-20%) auto-applied, stackable with +30✦ free signup credits.'}
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => router.push('/pay?sku=bond-deep&promo=DAIMON20&returnUrl=/bond')}
                      className="py-3 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-semibold text-xs press-effect"
                    >
                      {zh ? '8 折解鎖完整合盤 ($3.19)' : 'Unlock Full Bond Dossier ($3.19)'}
                    </button>
                    <a
                      href={deepLinkHref}
                      className="py-3 rounded-xl border border-gold-500/35 text-gold-400 text-xs font-medium text-center hover:bg-gold-500/10 transition-colors"
                    >
                      {zh ? '在 Daimon iOS App 中開啟' : 'Open in Daimon iOS App'}
                    </a>
                  </div>
                </div>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadPoster}
                  disabled={exporting}
                  className="flex-1 py-3 rounded-xl border border-white/15 text-xs text-paper-100 hover:border-gold-500/45 hover:text-gold-400 transition-colors"
                >
                  {exporting ? (zh ? '製圖中…' : 'Rendering…') : (zh ? '保存 3:4 雙人合盤海報' : 'Save 3:4 Bond Poster')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function BondPage() {
  return (
    <Suspense fallback={<main className="min-h-screen" />}>
      <BondContent />
    </Suspense>
  );
}
