'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/components/LocaleProvider';
import { isPro, hasReport } from '@/lib/subscription';
import { hasSkuAccess, isSanctuaryMember, syncServerEntitlements } from '@/lib/entitlements-client';
import PremiumGate from '@/components/PremiumGate';
import { CITIES } from '@/lib/bazi/cities';

interface Candidate {
  given: string; full: string; pinyin: string;
  elements: string[]; elementsCn: string; meaning: string; meaningEn: string; score: number; rationale: string;
}
interface Chart {
  dayMaster: { stem: string; element: string; elementEn: string; polarity: string };
  strength: string;
  favorable: string[];
  fiveElements: { element: string; elementEn: string; emoji: string; percentage: number }[];
}

const HOURS: { v: string; cn: string; en: string }[] = [
  { v: '', cn: '不確定', en: 'Unknown' },
  { v: '0', cn: '子 23-1', en: 'Zi 23-1' }, { v: '2', cn: '丑 1-3', en: 'Chou 1-3' },
  { v: '4', cn: '寅 3-5', en: 'Yin 3-5' }, { v: '6', cn: '卯 5-7', en: 'Mao 5-7' },
  { v: '8', cn: '辰 7-9', en: 'Chen 7-9' }, { v: '10', cn: '巳 9-11', en: 'Si 9-11' },
  { v: '12', cn: '午 11-13', en: 'Wu 11-13' }, { v: '14', cn: '未 13-15', en: 'Wei 13-15' },
  { v: '16', cn: '申 15-17', en: 'Shen 15-17' }, { v: '18', cn: '酉 17-19', en: 'You 17-19' },
  { v: '20', cn: '戌 19-21', en: 'Xu 19-21' }, { v: '22', cn: '亥 21-23', en: 'Hai 21-23' },
];

const EL_CN: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };

export default function NamingPage() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const zh = locale === 'zh-TW';

  const [surname, setSurname] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [date, setDate] = useState('');
  const [hour, setHour] = useState('');
  const [cityKey, setCityKey] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [chart, setChart] = useState<Chart | null>(null);
  const [report, setReport] = useState('');
  const [error, setError] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    const check = () => setUnlocked(isPro() || isSanctuaryMember() || hasReport('naming') || hasSkuAccess('naming-atelier'));
    check();
    void syncServerEntitlements().then(check);
  }, []);

  const submit = async () => {
    if (!date) { setError(zh ? '請輸入寶寶生日' : 'Please enter the birth date'); return; }
    const [y, m, d] = date.split('-').map(Number);
    setSubmitted(true); setLoading(true); setError(''); setCandidates([]); setChart(null); setReport('');
    try {
      const city = CITIES.find(c => c.key === cityKey);
      const resp = await fetch('/api/naming', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ year: y, month: m, day: d, hour, gender, surname, longitude: city?.lon, tzMeridian: city?.tz, timeZone: city?.timeZone, locale }),
      });
      if (!resp.ok) throw new Error('failed');
      const ctype = resp.headers.get('content-type') || '';
      if (ctype.includes('text/event-stream') && resp.body) {
        const reader = resp.body.getReader();
        const dec = new TextDecoder();
        let full = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          for (const line of dec.decode(value).split('\n')) {
            if (!line.startsWith('data: ')) continue;
            const data = line.slice(6);
            if (data === '[DONE]') continue;
            try {
              const p = JSON.parse(data);
              if (p.candidates) { setCandidates(p.candidates); setChart(p.chart); setLoading(false); }
              if (p.text) { full += p.text; setReport(full); }
            } catch { /* skip */ }
          }
        }
      } else {
        const data = await resp.json();
        if (data.candidates) { setCandidates(data.candidates); setChart(data.chart); }
        if (data.error) setError(data.error);
      }
      setLoading(false);
    } catch {
      setError(zh ? '計算失敗，請再試一次。' : 'Calculation failed, please try again.');
      setLoading(false);
    }
  };

  const Header = (
    <header className="border-b border-gray-800/50 px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <button onClick={() => (submitted ? setSubmitted(false) : router.push('/'))} className="flex items-center gap-1.5 text-gray-400 hover:text-gold-500 transition-colors press-effect">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          <span className="text-sm hidden sm:inline">{submitted ? (zh ? '重新設定' : 'Edit') : t('common.home')}</span>
        </button>
        <span className="text-gold-500 font-bold">{zh ? '八字起名' : 'BaZi Naming'}</span>
        <div className="w-12" />
      </div>
    </header>
  );

  if (!submitted) {
    return (
      <main className="min-h-screen pb-24">
        {Header}
        <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-gradient-to-br from-gold-500/20 to-gold-700/10 border border-gold-500/30 flex items-center justify-center glow-gold-soft">
              <span className="text-3xl chinese-char text-gold-500">{'名'}</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-gradient-gold mb-2">{zh ? '八字起名' : 'BaZi Naming'}</h1>
            <p className="text-sm text-gray-500 leading-relaxed">{zh ? '從寶寶八字算出真正的喜用神，據此甄選補益命格的好名——每個名字都有來歷，不是五格查表的套路。' : "Names chosen from your child's actual favorable elements (喜用神) — each one explained, not a five-grid template lookup."}</p>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-5">
            <div>
              <label className="text-xs text-gray-400 block mb-2">{zh ? '姓氏（選填）' : 'Surname (optional)'}</label>
              <input value={surname} onChange={e => setSurname(e.target.value)} maxLength={2} placeholder={zh ? '如：林' : 'e.g. Lin'} className="w-full bg-void-lighter/60 border border-gray-700/60 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder:text-gray-600 focus:border-gold-500/40 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-2">{zh ? '寶寶性別' : "Baby's gender"}</label>
              <div className="flex gap-2">
                {(['male', 'female'] as const).map(g => (
                  <button key={g} onClick={() => setGender(g)} className={`flex-1 py-2.5 rounded-lg border text-sm transition-all press-effect ${gender === g ? 'bg-gold-500/15 border-gold-500/40 text-gold-500' : 'bg-white/[0.02] border-gray-700/50 text-gray-500'}`}>
                    {g === 'male' ? (zh ? '男' : 'Boy') : (zh ? '女' : 'Girl')}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-2">{zh ? '出生日期' : 'Birth date'}</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-void-lighter/60 border border-gray-700/60 rounded-lg px-3 py-2 text-sm text-gray-200 focus:border-gold-500/40 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-2">{zh ? '出生時辰（選填，更精準）' : 'Birth hour (optional, more precise)'}</label>
              <select value={hour} onChange={e => setHour(e.target.value)} className="w-full bg-void-lighter/60 border border-gray-700/60 rounded-lg px-3 py-2 text-sm text-gray-200 focus:border-gold-500/40 focus:outline-none">
                {HOURS.map(h => <option key={h.v} value={h.v}>{zh ? h.cn : h.en}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-2">{zh ? '出生地（真太陽時，選填）' : 'Birthplace (true solar time, optional)'}</label>
              <select value={cityKey} onChange={e => setCityKey(e.target.value)} className="w-full bg-void-lighter/60 border border-gray-700/60 rounded-lg px-3 py-2 text-sm text-gray-200 focus:border-gold-500/40 focus:outline-none">
                <option value="">{zh ? '不校正' : 'No correction'}</option>
                {CITIES.map(c => <option key={c.key} value={c.key}>{zh ? c.zh : c.en}</option>)}
              </select>
            </div>
          </div>

          {error && <div className="rounded-xl px-4 py-3 bg-red-500/5 border border-red-500/15 text-sm text-red-300">{error}</div>}

          <button onClick={submit} className="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-base hover:from-gold-600 hover:via-gold-400 hover:to-gold-600 transition-all glow-gold-soft press-effect">
            {zh ? '生成好名' : 'Generate names'}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-24">
      {Header}
      <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
        {loading && candidates.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 fade-in">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gold-500/20 to-gold-700/10 border border-gold-500/30 flex items-center justify-center glow-pulse mb-5">
              <span className="text-2xl chinese-char text-gold-500 animate-pulse-slow">{'名'}</span>
            </div>
            <p className="text-gray-400 text-sm">{zh ? '正在推算喜用神，甄選好名…' : 'Computing favorable elements, selecting names…'}</p>
          </div>
        )}

        {error && <div className="rounded-xl px-4 py-3 bg-red-500/5 border border-red-500/15 text-sm text-red-300">{error}</div>}

        {chart && (
          <div className="glass-card rounded-2xl p-5 slide-up">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gold-500">{zh ? '寶寶命盤要點' : "Child's chart"}</h3>
              <span className="text-[11px] text-gray-500">{zh ? '日主' : 'Day Master'} {chart.dayMaster.stem}（{chart.dayMaster.element}）· {chart.strength === 'strong' ? (zh ? '偏強' : 'strong') : chart.strength === 'weak' ? (zh ? '偏弱' : 'weak') : (zh ? '中和' : 'balanced')}</span>
            </div>
            <div className="flex gap-1.5 mb-3">
              {chart.fiveElements.map(e => (
                <div key={e.elementEn} className="flex-1 text-center">
                  <div className="h-1.5 rounded-full bg-white/[0.04] overflow-hidden mb-1"><div className="h-full bg-gradient-to-r from-gold-700 to-gold-500" style={{ width: `${e.percentage}%` }} /></div>
                  <span className="text-[10px] text-gray-500">{EL_CN[e.elementEn]} {e.percentage}%</span>
                </div>
              ))}
            </div>
            <div className="text-xs text-gray-400">
              {zh ? '喜用神（取名所補）：' : 'Favorable elements to supplement: '}
              <span className="text-gold-500/90">{(zh ? chart.favorable.map(f => EL_CN[f] || f).join('、') : chart.favorable.join(', ')) || (zh ? '補最弱五行' : 'weakest element')}</span>
            </div>
          </div>
        )}

        {candidates.length > 0 && (
          <>
            <div className="text-center slide-up"><h2 className="font-display text-xl font-bold text-gradient-gold">{zh ? '為寶寶甄選的好名' : 'Names for Your Child'}</h2></div>
            {candidates.map((c, i) => {
              if (i >= 3 && !unlocked) return null;
              return (
                <div key={c.given} className={`glass-card rounded-2xl p-4 slide-up ${i === 0 ? 'border border-gold-500/30' : ''}`}>
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-2xl chinese-char text-gradient-gold">{c.full || c.given}</span>
                    <span className="text-xs text-gray-500">{c.pinyin}</span>
                    <span className="text-[11px] text-gold-500/70 ml-auto">{zh ? c.elementsCn : c.elements.join(' · ')}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-2 leading-relaxed">{zh ? c.rationale : c.meaningEn}</p>
                </div>
              );
            })}

            {unlocked ? (
              <div className="glass-card rounded-2xl p-5 slide-up">
                <h3 className="text-sm font-medium text-gold-500 mb-3">{zh ? '大師起名報告' : 'Master Naming Report'}</h3>
                {report ? (
                  <div className="chat-content text-sm text-gray-300 leading-relaxed whitespace-pre-wrap break-words">{report}</div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold-500 opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-gold-500" /></span>
                    {zh ? '正在撰寫…' : 'Writing…'}
                  </div>
                )}
              </div>
            ) : (
              <PremiumGate
                title={zh ? '完整起名報告已生成' : 'Your full naming report is ready'}
                subtitle={zh ? '8 個好名 + 大師逐一解析 + 如何取捨' : 'All 8 names + master analysis + how to choose'}
                points={zh
                  ? ['8 個甄選好名（免費僅顯示 3 個）', '每個名字為何適合這個命盤：補益、音義、與姓氏搭配', '取名原理：喜用神與五行的完整推演', '可下載的完整 PDF 報告']
                  : ['All 8 curated names (free shows 3)', 'Why each name fits this chart: element, sound, surname pairing', 'The naming principle: favorable elements explained', 'Full downloadable PDF report']}
                price="$7.19"
                priceNote={zh ? '首發 8 折（原價 $8.99 · 碼 DAIMON20）· 或 220 ✦ 積分全額免付' : '20% off launch price ($8.99 · DAIMON20) · or redeem with 220 ✦ Credits'}
                cta={zh ? '首發 8 折解鎖完整賜名報告 ($7.19) →' : 'Unlock Full Naming Dossier ($7.19 · 20% Off) →'}
                onUnlock={() => router.push('/pay?sku=naming-atelier&promo=DAIMON20&returnUrl=' + encodeURIComponent('/naming'))}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}
