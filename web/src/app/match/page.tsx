'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BaziResult } from '@/lib/bazi/calculator';
import { CompatibilityResult, CrossBranchInteraction, RelationshipMode } from '@/lib/bazi/compatibility';
import MatchShareCard from '@/components/MatchShareCard';
import InlinePaywall from '@/components/InlinePaywall';
import { isPro, canUseReading, useReading } from '@/lib/subscription';
import { useLocale } from '@/components/LocaleProvider';
import { generateMatchCard, shareOrDownloadCanvas, MatchCardData } from '@/lib/share-image';
import { getAnonymousId, track } from '@/lib/analytics';
import { CITIES } from '@/lib/bazi/cities';

interface PersonData {
  name: string;
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
  cityKey: string;
  gender: 'male' | 'female';
}

type MatchChartView = Pick<BaziResult, 'fiveElements'> & { hourStatus?: 'included' | 'unknown' | 'boundary-excluded' };

const defaultPerson = (): PersonData => ({
  name: '', year: '', month: '', day: '', hour: '', minute: '0', cityKey: '', gender: 'male',
});

function personPayload(person: PersonData, fallbackName: string) {
  return {
    year: parseInt(person.year),
    month: parseInt(person.month),
    day: parseInt(person.day),
    hour: person.hour ? parseInt(person.hour) : null,
    minute: person.hour ? parseInt(person.minute) : 0,
    cityKey: person.cityKey,
    gender: person.gender,
    name: person.name || fallbackName,
  };
}

function renderMarkdown(text: string): string {
  let html = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  return html
    .split('\n')
    .map((line) => {
      const tr = line.trim();
      if (tr.startsWith('### ')) return `<h3>${tr.slice(4)}</h3>`;
      if (tr.startsWith('## ')) return `<h2>${tr.slice(3)}</h2>`;
      if (tr.startsWith('- ') || tr.startsWith('* ')) return `<p>• ${tr.slice(2)}</p>`;
      if (!tr) return '<br/>';
      return `<p>${tr}</p>`;
    })
    .join('');
}

const EC: Record<string, string> = {
  Wood: '#6E9E75', Fire: '#C96A5B', Earth: '#B9935A', Metal: '#D4C5A9', Water: '#5B84B1',
};

const RELATIONSHIP_MODES: { id: RelationshipMode; zh: string; en: string }[] = [
  { id: 'romantic', zh: '曖昧／伴侶', en: 'Romantic' },
  { id: 'cofounder', zh: '事業合夥人', en: 'Co-Founder' },
  { id: 'friend', zh: '摯友知己', en: 'Best Friend' },
  { id: 'family', zh: '家人／親子', en: 'Family' },
];

function PersonForm({ label, labelCn, data, onChange, zh }: {
  label: string;
  labelCn: string;
  data: PersonData;
  onChange: (data: PersonData) => void;
  zh: boolean;
}) {
  const currentYear = new Date().getFullYear();
  const getDaysInMonth = () => {
    if (!data.year || !data.month) return 31;
    return new Date(parseInt(data.year), parseInt(data.month), 0).getDate();
  };

  const shichen = ['子', '丑', '丑', '寅', '寅', '卯', '卯', '辰', '辰', '巳', '巳', '午', '午', '未', '未', '申', '申', '酉', '酉', '戌', '戌', '亥', '亥', '子'];
  const hours = Array.from({ length: 24 }, (_, i) => ({
    value: String(i),
    label: `${String(i).padStart(2, '0')}:00 (${shichen[i]})`,
  }));

  const selectClass = 'w-full bg-void-lighter border border-white/10 rounded-lg px-2.5 py-2 text-sm text-paper-100 focus:border-gold-500 focus:outline-none';

  return (
    <div className="rounded-2xl bg-white/[0.02] border border-white/[0.07] p-4 space-y-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-semibold text-gold-400">{label}</span>
        <span className="text-xs text-gold-500/60 chinese-char">{labelCn}</span>
      </div>

      <input
        type="text"
        value={data.name}
        onChange={(e) => onChange({ ...data, name: e.target.value })}
        placeholder={zh ? '名字／代號' : 'Name'}
        className="w-full bg-void-lighter border border-white/10 rounded-lg px-3 py-2 text-sm text-paper-100 placeholder-paper-300/40 focus:border-gold-500 focus:outline-none"
      />

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onChange({ ...data, gender: 'male' })}
          className={`py-1.5 rounded-lg text-xs font-medium border ${
            data.gender === 'male' ? 'bg-gold-500/12 border-gold-500/45 text-gold-400' : 'bg-void-lighter border-white/10 text-paper-300/60'
          }`}
        >
          {zh ? '男' : 'Male'}
        </button>
        <button
          type="button"
          onClick={() => onChange({ ...data, gender: 'female' })}
          className={`py-1.5 rounded-lg text-xs font-medium border ${
            data.gender === 'female' ? 'bg-gold-500/12 border-gold-500/45 text-gold-400' : 'bg-void-lighter border-white/10 text-paper-300/60'
          }`}
        >
          {zh ? '女' : 'Female'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <select value={data.year} onChange={(e) => onChange({ ...data, year: e.target.value })} required className={selectClass}>
          <option value="">{zh ? '年' : 'Year'}</option>
          {Array.from({ length: 100 }, (_, i) => currentYear - i).map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <select value={data.month} onChange={(e) => onChange({ ...data, month: e.target.value })} required className={selectClass}>
          <option value="">{zh ? '月' : 'Mo'}</option>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>{String(m).padStart(2, '0')}</option>)}
        </select>
        <select value={data.day} onChange={(e) => onChange({ ...data, day: e.target.value })} required className={selectClass}>
          <option value="">{zh ? '日' : 'Day'}</option>
          {Array.from({ length: getDaysInMonth() }, (_, i) => i + 1).map((d) => <option key={d} value={d}>{String(d).padStart(2, '0')}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <select value={data.hour} onChange={(e) => onChange({ ...data, hour: e.target.value })} className={selectClass}>
          <option value="">{zh ? '時辰（選填）' : 'Hour (Optional)'}</option>
          {hours.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
        </select>
        <select value={data.minute} onChange={(e) => onChange({ ...data, minute: e.target.value })} disabled={!data.hour} className={selectClass}>
          {Array.from({ length: 60 }, (_, value) => <option key={value} value={value}>{String(value).padStart(2, '0')}m</option>)}
        </select>
      </div>

      {data.hour && (
        <select value={data.cityKey} onChange={(e) => onChange({ ...data, cityKey: e.target.value })} className={selectClass}>
          <option value="">{zh ? '出生地（真太陽時校準）' : 'Birth City (True Solar)'}</option>
          {CITIES.map((city) => <option key={city.key} value={city.key}>{zh ? `${city.zh} · ${city.en}` : `${city.en}, ${city.regionEn}`}</option>)}
        </select>
      )}
    </div>
  );
}

function CrossBranchList({ interactions, zh }: { interactions: CrossBranchInteraction[]; zh: boolean }) {
  if (interactions.length === 0) {
    return <p className="text-xs text-paper-300/50 text-center py-2">{zh ? '地支氣場平穩，無劇烈沖刑。' : 'No volatile cross-branch clashes detected.'}</p>;
  }
  const seen = new Set<string>();
  const unique = interactions.filter((bi) => {
    const key = `${bi.type}-${[bi.branchA, bi.branchB].sort().join('')}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return (
    <div className="grid sm:grid-cols-2 gap-2">
      {unique.slice(0, 8).map((bi, i) => (
        <div
          key={i}
          className={`rounded-xl border p-3 text-xs ${
            bi.impact === 'positive'
              ? 'border-gold-500/25 bg-gold-500/[0.05] text-gold-300'
              : 'border-amber-500/25 bg-amber-500/[0.05] text-amber-200'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold chinese-char">{bi.branchA}{bi.branchB}{bi.typeCn}</span>
            <span className="text-[10px] opacity-70">{bi.pillarA}(A) × {bi.pillarB}(B)</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function MatchPage() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const zh = locale === 'zh-TW';

  const [mode, setMode] = useState<RelationshipMode>('romantic');
  const [personA, setPersonA] = useState<PersonData>(defaultPerson());
  const [personB, setPersonB] = useState<PersonData>({ ...defaultPerson(), gender: 'female' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [compatibility, setCompatibility] = useState<CompatibilityResult | null>(null);
  const [baziA, setBaziA] = useState<MatchChartView | null>(null);
  const [baziB, setBaziB] = useState<MatchChartView | null>(null);
  const [aiReading, setAiReading] = useState('');
  const [showShare, setShowShare] = useState(false);
  const [userIsPro, setUserIsPro] = useState(false);
  const [generatingCard, setGeneratingCard] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [inviteDisplayName, setInviteDisplayName] = useState('');
  const [inviteCreating, setInviteCreating] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [inviteCopied, setInviteCopied] = useState(false);

  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUserIsPro(isPro() || canUseReading());
    const code = new URLSearchParams(window.location.search).get('invite') || '';
    if (!code) return;
    void fetch(`/api/match/invite/${encodeURIComponent(code)}`, { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('invalid');
        const preview = await response.json() as { valid: boolean; displayName?: string };
        if (!preview.valid || !preview.displayName) throw new Error('invalid');
        setInviteCode(code);
        setInviteDisplayName(preview.displayName);
        setPersonA((current) => ({ ...current, name: preview.displayName! }));
      })
      .catch(() => setError(zh ? '邀請已過期或不存在。' : 'Invite link expired or already used.'));
  }, [zh]);

  const personAComplete = Boolean(personA.year && personA.month && personA.day);
  const personBComplete = Boolean(personB.year && personB.month && personB.day);
  const canSubmit = inviteCode ? personBComplete : personAComplete && personBComplete;

  useEffect(() => {
    if (compatibility && resultsRef.current) {
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250);
    }
  }, [compatibility]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError('');
    setCompatibility(null);
    setBaziA(null);
    setBaziB(null);
    setAiReading('');

    try {
      const response = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          inviteCode
            ? {
                inviteCode,
                mode,
                anonymousId: getAnonymousId(),
                personB: personPayload(personB, zh ? '乙方' : 'Person B'),
                locale,
              }
            : {
                mode,
                anonymousId: getAnonymousId(),
                personA: personPayload(personA, zh ? '甲方' : 'Person A'),
                personB: personPayload(personB, zh ? '乙方' : 'Person B'),
                locale,
              },
        ),
      });

      const contentType = response.headers.get('Content-Type') || '';
      if (contentType.includes('application/json')) {
        const data = await response.json();
        if (data.error && !data.compatibility) throw new Error(data.error);
        setCompatibility(data.compatibility);
        setBaziA(data.baziA);
        setBaziB(data.baziB);
        if (!isPro()) useReading();
        setLoading(false);
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader');
      const decoder = new TextDecoder();
      let fullText = '';
      let sseBuffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        sseBuffer += decoder.decode(value, { stream: true });
        const lines = sseBuffer.split('\n');
        sseBuffer = lines.pop() || '';
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') continue;
          try {
            const parsed = JSON.parse(data);
            if (parsed.type === 'data') {
              setCompatibility(parsed.compatibility);
              track('relationship_view', { source: 'match_result', mode });
              setBaziA(parsed.baziA);
              setBaziB(parsed.baziB);
              if (!isPro()) useReading();
              setLoading(false);
            } else if (parsed.type === 'text' && parsed.text) {
              fullText += parsed.text;
              setAiReading(fullText);
            }
          } catch {
            // ignore
          }
        }
      }
    } catch {
      setError(zh ? '雙人合盤推演失敗，請稍後重試。' : 'Unable to compute synastry right now.');
      setLoading(false);
    }
  };

  const nameA = personA.name || (zh ? '甲方' : 'Person A');
  const nameB = personB.name || (zh ? '乙方' : 'Person B');

  const handleCreateInvite = async () => {
    if (!personAComplete) return;
    setInviteCreating(true);
    try {
      const response = await fetch('/api/match/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          anonymousId: getAnonymousId(),
          person: personPayload(personA, ''),
        }),
      });
      if (!response.ok) throw new Error('failed');
      const data = await response.json() as { code: string };
      setInviteLink(`${window.location.origin}/bond?invite=${data.code}&mode=${mode}`);
    } catch {
      setError(zh ? '建立私密邀請失敗。' : 'Could not create private invite.');
    } finally {
      setInviteCreating(false);
    }
  };

  const handleGenerateMatchCard = async () => {
    if (!compatibility) return;
    setGeneratingCard(true);
    try {
      const cardData: MatchCardData = {
        nameA,
        nameB,
        overallScore: compatibility.overallScore,
        timingSyncScore: compatibility.timingSync.score,
        modeLabel: zh ? RELATIONSHIP_MODES.find((m) => m.id === mode)?.zh : RELATIONSHIP_MODES.find((m) => m.id === mode)?.en,
        stemA: compatibility.dayMasterRelation.stemA,
        stemB: compatibility.dayMasterRelation.stemB,
        elementA: compatibility.dayMasterRelation.elementA,
        elementB: compatibility.dayMasterRelation.elementB,
        elementRelation: compatibility.dayMasterRelation.elementRelation,
        sparkHeadline: zh ? compatibility.bondDynamics.sparkZh : compatibility.bondDynamics.sparkEn,
        emotional: compatibility.categoryScores.emotional,
        intellectual: compatibility.categoryScores.intellectual,
        physical: compatibility.categoryScores.physical,
        spiritual: compatibility.categoryScores.spiritual,
        practical: compatibility.categoryScores.practical,
        strengths: compatibility.strengths,
        locale: zh ? 'zh-TW' : 'en',
      };
      const canvas = await generateMatchCard(cardData);
      await shareOrDownloadCanvas(canvas, `daimon-bond-${nameA}-${nameB}.png`);
    } finally {
      setGeneratingCard(false);
    }
  };

  return (
    <main className="min-h-screen pb-24">
      <header className="border-b border-white/[0.06] px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button onClick={() => router.push('/')} className="flex items-center gap-1.5 text-paper-300/70 hover:text-gold-400 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm hidden sm:inline">{t('common.home')}</span>
          </button>
          <div className="text-center">
            <span className="text-gradient-gold font-bold text-lg font-display">{t('match.title')}</span>
          </div>
          <Link href="/bond" className="text-xs text-gold-400/85 hover:underline">
            {zh ? '5秒極速版' : '5s Quick Bond'}
          </Link>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 4 Relationship Modes */}
          <div className="grid grid-cols-4 gap-2">
            {RELATIONSHIP_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`py-2.5 px-2 rounded-xl text-xs font-medium border transition-all ${
                  mode === m.id
                    ? 'bg-gold-500/15 border-gold-500/45 text-gold-400'
                    : 'bg-white/[0.02] border-white/[0.07] text-paper-300/65 hover:border-white/15'
                }`}
              >
                {zh ? m.zh : m.en}
              </button>
            ))}
          </div>

          <div className={`grid grid-cols-1 ${inviteCode ? '' : 'sm:grid-cols-2'} gap-4`}>
            {inviteCode ? (
              <div className="rounded-2xl bg-gold-500/[0.05] border border-gold-500/25 p-5 text-center flex flex-col justify-center">
                <div className="text-xs text-gold-400 mb-1">{zh ? '私密合盤邀請已就緒' : 'Private Bond Invite Ready'}</div>
                <div className="text-base text-paper-100 font-semibold">{inviteDisplayName}</div>
              </div>
            ) : (
              <PersonForm label={t('match.personA')} labelCn={t('match.personACn')} data={personA} onChange={setPersonA} zh={zh} />
            )}
            <PersonForm label={t('match.personB')} labelCn={t('match.personBCn')} data={personB} onChange={setPersonB} zh={zh} />
          </div>

          {!inviteCode && (
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-paper-100">
                  {zh ? '不知道對方的精確出生時辰？發送 1 拉 1 私密合盤邀請' : "Don't know their birth time? Send a 1-tap Bond Link"}
                </div>
                <p className="text-[11px] text-paper-300/55 mt-0.5">
                  {zh ? '生辰加密不入網址，對方點開 5 秒即可揭曉你們的大運同頻率。' : 'Encrypted invite — zero birth data exposed in the URL.'}
                </p>
              </div>
              <button
                type="button"
                disabled={!personAComplete || inviteCreating}
                onClick={handleCreateInvite}
                className="px-3.5 py-2 rounded-lg border border-gold-500/35 text-xs text-gold-400 disabled:opacity-40 hover:bg-gold-500/10"
              >
                {inviteCreating ? '…' : (zh ? '建立私密連結' : 'Create Link')}
              </button>
              {inviteLink && (
                <div className="w-full flex gap-2 mt-1">
                  <input readOnly value={inviteLink} className="flex-1 bg-void-lighter border border-white/10 rounded-lg px-3 py-1.5 text-xs text-paper-300" />
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard?.writeText(inviteLink);
                      setInviteCopied(true);
                      setTimeout(() => setInviteCopied(false), 2000);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-gold-500 text-void text-xs font-semibold"
                  >
                    {inviteCopied ? (zh ? '已複製' : 'Copied') : (zh ? '複製' : 'Copy')}
                  </button>
                </div>
              )}
            </div>
          )}

          {error && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs text-center">{error}</div>}

          <button
            type="submit"
            disabled={loading || !canSubmit}
            className="w-full py-3.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void disabled:opacity-40 press-effect"
          >
            {loading ? (zh ? '正在排演雙盤與十年大運同步率…' : 'Synthesizing Dual Charts & Decade Sync…') : t('match.cta')}
          </button>
        </form>

        {compatibility && (
          <div ref={resultsRef} className="mt-8 space-y-5 fade-in">
            {/* Hero Score + Day Master Faceoff + Decade Sync */}
            <div className="glass-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] tracking-[0.2em] uppercase text-gold-500/80 block">
                    {zh ? RELATIONSHIP_MODES.find((m) => m.id === mode)?.zh : RELATIONSHIP_MODES.find((m) => m.id === mode)?.en}
                  </span>
                  <h2 className="font-display text-2xl font-bold text-paper-100">{nameA} × {nameB}</h2>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-display font-bold text-gradient-gold">{compatibility.overallScore}</div>
                  <div className="text-[10px] text-paper-300/55">{zh ? '雙盤共振指數' : 'Synastry Index'}</div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-8 py-2">
                <div className="text-center">
                  <div className="text-4xl chinese-char font-bold" style={{ color: EC[compatibility.dayMasterRelation.elementA] || '#C9A96E' }}>
                    {compatibility.dayMasterRelation.stemA}
                  </div>
                  <div className="text-xs text-paper-300/60 mt-1">{nameA} · {compatibility.dayMasterRelation.elementA}</div>
                </div>
                <div className="text-xs text-gold-400 font-mono px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/25">
                  {compatibility.dayMasterRelation.elementRelation}
                </div>
                <div className="text-center">
                  <div className="text-4xl chinese-char font-bold" style={{ color: EC[compatibility.dayMasterRelation.elementB] || '#C9A96E' }}>
                    {compatibility.dayMasterRelation.stemB}
                  </div>
                  <div className="text-xs text-paper-300/60 mt-1">{nameB} · {compatibility.dayMasterRelation.elementB}</div>
                </div>
              </div>

              {/* Decade Timing Sync */}
              <div className="rounded-xl bg-void/70 border border-gold-500/25 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gold-400">
                    {zh ? '當下十年大運同步率 · DECADE TIMING SYNC' : '10-YEAR DECADE TIMING SYNC'}
                  </span>
                  <span className="text-sm font-mono font-bold text-gold-300">{compatibility.timingSync.score}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold-700 to-gold-400"
                    style={{ width: `${compatibility.timingSync.score}%` }}
                  />
                </div>
                <p className="text-xs font-medium text-paper-100">
                  {zh ? compatibility.timingSync.headlineZh : compatibility.timingSync.headlineEn}
                </p>
                <p className="text-xs text-paper-200/75 leading-relaxed">
                  {zh ? compatibility.timingSync.detailZh : compatibility.timingSync.detailEn}
                </p>
              </div>
            </div>

            {/* Bond Dynamics Cards */}
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="glass-card rounded-2xl p-4">
                <div className="text-[10px] tracking-[0.18em] uppercase text-gold-500/80 mb-1.5">
                  {zh ? '核心吸引與合力 · SPARK' : 'CORE MAGNETISM'}
                </div>
                <p className="text-xs text-paper-100/90 leading-relaxed">
                  {zh ? compatibility.bondDynamics.sparkZh : compatibility.bondDynamics.sparkEn}
                </p>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <div className="text-[10px] tracking-[0.18em] uppercase text-gold-500/80 mb-1.5">
                  {zh ? '破冰深聊問題 · ICEBREAKER' : 'DEEP CONVERSATION PROMPT'}
                </div>
                <p className="text-xs text-paper-200/90 italic leading-relaxed">
                  “{zh ? compatibility.bondDynamics.icebreakerZh : compatibility.bondDynamics.icebreakerEn}”
                </p>
              </div>
            </div>

            {userIsPro ? (
              <>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.05] p-4">
                    <div className="text-[10px] tracking-[0.18em] uppercase text-amber-300 mb-1.5">
                      {zh ? '暗面雷區 · FRICTION MINEFIELD' : 'HIDDEN MINEFIELD'}
                    </div>
                    <p className="text-xs text-paper-100/90 leading-relaxed">
                      {zh ? compatibility.bondDynamics.minefieldZh : compatibility.bondDynamics.minefieldEn}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.05] p-4">
                    <div className="text-[10px] tracking-[0.18em] uppercase text-emerald-300 mb-1.5">
                      {zh ? '僵局破冰法 · REPAIR PROTOCOL' : 'STALEMATE REPAIR PROTOCOL'}
                    </div>
                    <p className="text-xs text-paper-100/90 leading-relaxed">
                      {zh ? compatibility.bondDynamics.coldWarRepairZh : compatibility.bondDynamics.coldWarRepairEn}
                    </p>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-500/80 mb-3">
                    {zh ? '跨盤地支交互' : 'Cross-Pillar Branch Triggers'}
                  </h3>
                  <CrossBranchList interactions={compatibility.branchInteractions} zh={zh} />
                </div>

                {baziA && baziB && (
                  <div className="glass-card rounded-2xl p-5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-500/80 mb-3">
                      {zh ? '五行互補結構' : 'Elemental Complementarity'}
                    </h3>
                    <p className="text-xs text-paper-200/80 leading-relaxed">{compatibility.elementBalance.description}</p>
                  </div>
                )}

                {aiReading && (
                  <div className="glass-card rounded-2xl p-5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-500/80 mb-3">
                      {zh ? '守護靈雙盤深度推演' : 'Guardian Synastry Synthesis'}
                    </h3>
                    <div
                      className="chat-content text-sm text-paper-200/90 leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(aiReading) }}
                    />
                  </div>
                )}
              </>
            ) : (
              <InlinePaywall
                branchClashes={compatibility.branchInteractions.filter((bi) => bi.type === 'clash').length}
                sku="bond-deep"
                locale={locale}
                onUpgrade={() => router.push('/pricing')}
              />
            )}

            <div className="flex gap-3">
              <button
                onClick={handleGenerateMatchCard}
                disabled={generatingCard}
                className="flex-1 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void press-effect"
              >
                {generatingCard ? (zh ? '製圖中…' : 'Rendering…') : (zh ? '保存 3:4 雙人合盤海報' : 'Save 3:4 Bond Poster')}
              </button>
              <button
                onClick={() => setShowShare(!showShare)}
                className="px-4 py-3 rounded-xl border border-white/15 text-xs text-paper-200 hover:border-gold-500/40"
              >
                {showShare ? (zh ? '收起摘要' : 'Hide Summary') : (zh ? '文字摘要' : 'Text Summary')}
              </button>
            </div>

            {showShare && (
              <MatchShareCard compatibility={compatibility} nameA={nameA} nameB={nameB} locale={locale} />
            )}
          </div>
        )}
      </div>
    </main>
  );
}
