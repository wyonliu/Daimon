'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/components/LocaleProvider';
import { isPro, hasReport } from '@/lib/subscription';
import { hasSkuAccess, isSanctuaryMember, syncServerEntitlements } from '@/lib/entitlements-client';
import PremiumGate from '@/components/PremiumGate';
import { SHICHEN } from '@/lib/bazi/shichen';
import { CITIES } from '@/lib/bazi/cities';

interface LightResult {
  date: string;
  shichen: { name: string; nameEn: string; branch: string; hour: number; span: [number, number] };
  ganZhi: { year: string; month: string; day: string; hour: string };
  dayMaster: string;
  dayMasterEn: string;
  pattern: string;
  patternEn: string;
  strength: string;
  quality: { total: number; highlights: string[]; cautions: string[] };
}

interface ParentInput { date: string; hour: string; gender: 'male' | 'female'; }

function fmtDate(key: string, locale: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale === 'zh-TW' ? 'zh-TW' : 'en-US', { month: 'short', day: 'numeric', weekday: 'short' });
}

// Zero-padded clock span, e.g. 子时 [23,1] -> "23:00–01:00" (not the reversed "23:00–1:00").
function fmtSpan(span: [number, number]): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(span[0])}:00–${p(span[1])}:00`;
}

export default function TimingPage() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const zh = locale === 'zh-TW';

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [shichenSel, setShichenSel] = useState<Set<string>>(new Set(SHICHEN.map(s => s.branch)));
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [parents, setParents] = useState<ParentInput[]>([]);
  const [cityKey, setCityKey] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<LightResult[]>([]);
  const [report, setReport] = useState('');
  const [error, setError] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    const now = new Date();
    const plus = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14);
    const k = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    setStartDate(k(now));
    setEndDate(k(plus));
    const check = () => setUnlocked(isPro() || isSanctuaryMember() || hasReport('timing') || hasSkuAccess('annual-pivot'));
    check();
    void syncServerEntitlements().then(check);
  }, []);

  const toggleShichen = (b: string) => {
    setShichenSel(prev => {
      const next = new Set(prev);
      if (next.has(b)) next.delete(b); else next.add(b);
      return next.size === 0 ? new Set(SHICHEN.map(s => s.branch)) : next;
    });
  };

  const allowedHours = useCallback((): number[] | undefined => {
    if (shichenSel.size >= SHICHEN.length) return undefined;
    const hours: number[] = [];
    for (const sc of SHICHEN) {
      if (!shichenSel.has(sc.branch)) continue;
      const [s, e] = sc.span;
      if (s <= e) { for (let h = s; h < e; h++) hours.push(h); }
      else { for (let h = s; h < 24; h++) hours.push(h); for (let h = 0; h < e; h++) hours.push(h); }
    }
    return hours;
  }, [shichenSel]);

  const submit = async () => {
    if (!startDate || !endDate) return;
    const sd = new Date(startDate + 'T00:00:00');
    const ed = new Date(endDate + 'T00:00:00');
    const days = Math.round((ed.getTime() - sd.getTime()) / 86400000) + 1;
    setSubmitted(true);
    setResults([]);
    setReport('');
    if (ed < sd) {
      setError(zh ? '結束日期不能早於開始日期。' : 'The end date is earlier than the start date.');
      setLoading(false);
      return;
    }
    if (days > 90) {
      setError(zh ? '日期範圍請控制在 90 天以內。' : 'Please keep the date range within 90 days.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const parentPayload = parents
        .filter(p => p.date)
        .map(p => {
          const [y, m, d] = p.date.split('-').map(Number);
          return { year: y, month: m, day: d, hour: p.hour ? parseInt(p.hour) : 12, gender: p.gender };
        });

      const city = CITIES.find(c => c.key === cityKey);
      const resp = await fetch('/api/timing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startDate, endDate, allowedHours: allowedHours(), gender, parents: parentPayload, longitude: city?.lon, tzMeridian: city?.tz, locale }),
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
              if (p.results) { setResults(p.results); setLoading(false); }
              if (p.text) { full += p.text; setReport(full); }
            } catch { /* skip */ }
          }
        }
      } else {
        const data = await resp.json();
        if (data.results) setResults(data.results);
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
        <span className="text-gold-500 font-bold">{zh ? '擇吉生子' : 'Birth Timing'}</span>
        <div className="w-12" />
      </div>
    </header>
  );

  // ============ Form ============
  if (!submitted) {
    return (
      <main className="min-h-screen pb-24">
        {Header}
        <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-gradient-to-br from-gold-500/20 to-gold-700/10 border border-gold-500/30 flex items-center justify-center glow-gold-soft">
              <span className="text-3xl chinese-char text-gold-500">{'擇'}</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-gradient-gold mb-2">{zh ? '擇吉生子' : 'Auspicious Birth Timing'}</h1>
            <p className="text-sm text-gray-500 leading-relaxed">{zh ? '在醫療許可的時間窗內，為孩子挑選命格最佳的出生時辰。每一個候選時辰都是真實推算的八字命盤，依古法中和之道排序。' : 'Within a medically safe window, find the birth moment that yields the strongest chart. Every candidate is a real, astronomically-computed BaZi chart, ranked by classical quality.'}</p>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-5">
            {/* Date range */}
            <div>
              <label className="text-xs text-gray-400 block mb-2">{zh ? '可行日期範圍' : 'Feasible date range'}</label>
              <div className="flex items-center gap-2">
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="flex-1 bg-void-lighter/60 border border-gray-700/60 rounded-lg px-3 py-2 text-sm text-gray-200 focus:border-gold-500/40 focus:outline-none" />
                <span className="text-gray-600 text-sm">→</span>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="flex-1 bg-void-lighter/60 border border-gray-700/60 rounded-lg px-3 py-2 text-sm text-gray-200 focus:border-gold-500/40 focus:outline-none" />
              </div>
              <p className="text-[11px] text-gray-600 mt-1.5">{zh ? '最多 90 天。系統會逐時辰推算排序。' : 'Up to 90 days. Every 2-hour Shichen window is computed and ranked.'}</p>
            </div>

            {/* Gender */}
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

            {/* Advanced */}
            <button onClick={() => setShowAdvanced(s => !s)} className="text-xs text-gold-500/70 hover:text-gold-500 transition-colors flex items-center gap-1">
              <svg className={`w-3.5 h-3.5 transition-transform ${showAdvanced ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              {zh ? '進階：限定時辰 · 父母合盤' : 'Advanced: limit hours · parents'}
            </button>

            {showAdvanced && (
              <div className="space-y-5 pt-1">
                <div>
                  <label className="text-xs text-gray-400 block mb-2">{zh ? '出生地（真太陽時校正）' : 'Birthplace (true solar time)'}</label>
                  <select value={cityKey} onChange={e => setCityKey(e.target.value)} className="w-full bg-void-lighter/60 border border-gray-700/60 rounded-lg px-3 py-2 text-sm text-gray-200 focus:border-gold-500/40 focus:outline-none">
                    <option value="">{zh ? '不校正（按時鐘時間）' : 'No correction (clock time)'}</option>
                    {CITIES.map(c => <option key={c.key} value={c.key}>{zh ? c.zh : c.en}</option>)}
                  </select>
                  <p className="text-[11px] text-gray-600 mt-1">{zh ? '真太陽時可能改變時柱，影響排盤精度。' : 'True solar time can shift the Hour pillar — it matters most near a 2-hour Shichen boundary.'}</p>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-2">{zh ? '限定可行時辰（預設全選）' : 'Feasible 2-hour Shichen windows (all by default)'}</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {SHICHEN.map(sc => (
                      <button key={sc.branch} onClick={() => toggleShichen(sc.branch)} className={`py-1.5 rounded-md border text-[11px] transition-all press-effect ${shichenSel.has(sc.branch) ? 'bg-gold-500/12 border-gold-500/30 text-gold-500/90' : 'bg-white/[0.02] border-gray-800 text-gray-600'}`}>
                        {sc.name}<br /><span className="text-[9px] opacity-60">{sc.span[0]}–{sc.span[1] === 1 && sc.branch === '子' ? 1 : sc.span[1]}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs text-gray-400">{zh ? '父母生辰（選填，加權合盤）' : 'Parents (optional, weighs harmony)'}</label>
                    {parents.length < 2 && (
                      <button onClick={() => setParents(p => [...p, { date: '', hour: '', gender: parents.length === 0 ? 'female' : 'male' }])} className="text-[11px] text-gold-500/70 hover:text-gold-500">+ {zh ? '添加' : 'Add'}</button>
                    )}
                  </div>
                  {parents.map((p, i) => (
                    <div key={i} className="flex items-center gap-2 mb-2">
                      <select value={p.gender} onChange={e => setParents(arr => arr.map((x, j) => j === i ? { ...x, gender: e.target.value as 'male' | 'female' } : x))} className="bg-void-lighter/60 border border-gray-700/60 rounded-lg px-2 py-2 text-xs text-gray-300 focus:outline-none">
                        <option value="female">{zh ? '母' : 'Mother'}</option>
                        <option value="male">{zh ? '父' : 'Father'}</option>
                      </select>
                      <input type="date" value={p.date} onChange={e => setParents(arr => arr.map((x, j) => j === i ? { ...x, date: e.target.value } : x))} className="flex-1 bg-void-lighter/60 border border-gray-700/60 rounded-lg px-2 py-2 text-xs text-gray-200 focus:border-gold-500/40 focus:outline-none" />
                      <button onClick={() => setParents(arr => arr.filter((_, j) => j !== i))} className="text-gray-600 hover:text-red-400 text-xs px-1">✕</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button onClick={submit} className="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-base hover:from-gold-600 hover:via-gold-400 hover:to-gold-600 transition-all glow-gold-soft press-effect">
            {zh ? '推算最佳時辰' : 'Find the best moments'}
          </button>
          <p className="text-center text-[11px] text-gray-600 leading-relaxed px-4">
            {zh ? '以母嬰醫療安全為先；若醫生建議順產或特定時間，當以醫囑為準。命格為良好起點，非命運保證。' : 'Medical safety comes first — if doctors advise otherwise, follow them. A good chart is a favorable start, not a guarantee.'}
          </p>
        </div>
      </main>
    );
  }

  // ============ Results ============
  return (
    <main className="min-h-screen pb-24">
      {Header}
      <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
        {loading && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 fade-in">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gold-500/20 to-gold-700/10 border border-gold-500/30 flex items-center justify-center glow-pulse mb-5">
              <span className="text-2xl chinese-char text-gold-500 animate-pulse-slow">{'擇'}</span>
            </div>
            <p className="text-gray-400 text-sm mb-1">{zh ? '正在推算每一個時辰的命盤…' : 'Computing every candidate chart…'}</p>
            <p className="text-xs text-gray-600">{zh ? '逐時辰排盤打分，需要片刻' : 'Ranking each 2-hour Shichen window by chart quality'}</p>
          </div>
        )}

        {error && <div className="rounded-xl px-4 py-3 bg-red-500/5 border border-red-500/15 text-sm text-red-300">{error}</div>}

        {results.length > 0 && (
          <>
            <div className="text-center slide-up">
              <p className="text-xs text-gray-500">{zh ? '依命格優劣排序' : 'Ranked by chart quality'}</p>
              <h2 className="font-display text-xl font-bold text-gradient-gold mt-0.5">{zh ? '最佳出生時辰' : 'Best Birth Moments'}</h2>
            </div>

            {results.map((r, i) => {
              const locked = i >= 3 && !unlocked;
              if (locked) return null;
              return (
                <div key={`${r.date}-${r.shichen.branch}`} className={`glass-card rounded-2xl p-4 slide-up ${i === 0 ? 'border border-gold-500/30' : ''}`}>
                  <div className="flex items-start gap-3">
                    <div className="flex flex-col items-center flex-shrink-0 w-12">
                      <span className={`text-[10px] ${i === 0 ? 'text-gold-500' : 'text-gray-600'}`}>{zh ? `第${i + 1}` : `#${i + 1}`}</span>
                      <span className={`font-display text-2xl font-bold tabular-nums ${i === 0 ? 'text-gradient-gold' : 'text-gray-300'}`}>{r.quality.total}</span>
                    </div>
                    <div className="flex-1 min-w-0 border-l border-gray-800/60 pl-3">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-sm text-gray-200 font-medium">{fmtDate(r.date, locale)}</span>
                        <span className="text-sm chinese-char text-gold-500">{r.shichen.name}</span>
                        <span className="text-[11px] text-gray-600">{fmtSpan(r.shichen.span)}</span>
                      </div>
                      <div className="text-[11px] text-gray-500 mt-1 chinese-char tracking-wide">{r.ganZhi.year} {r.ganZhi.month} {r.ganZhi.day} {r.ganZhi.hour}</div>
                      <div className="text-[11px] text-gray-500 mt-0.5">{zh ? '日主' : 'Day Master'} {zh ? r.dayMaster : r.dayMasterEn} · {zh ? r.pattern : r.patternEn}</div>
                      {r.quality.highlights.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {r.quality.highlights.slice(0, i === 0 ? 4 : 2).map((h, j) => (
                            <span key={j} className="text-[10px] px-2 py-0.5 rounded-full bg-gold-500/8 border border-gold-500/15 text-gold-500/80">{h}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* AI master report */}
            {unlocked ? (
              <div className="glass-card rounded-2xl p-5 slide-up">
                <h3 className="text-sm font-medium text-gold-500 mb-3">{zh ? '大師擇時報告' : 'Master Timing Report'}</h3>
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
                title={zh ? '完整擇時報告已生成' : 'Your full timing report is ready'}
                subtitle={zh ? '8 個最佳時辰排名 + 大師逐一解析 + 取捨建議' : 'All 8 ranked moments + master analysis + how to choose'}
                points={zh
                  ? ['8 個最佳時辰完整排名（免費僅顯示前 3）', '每個時辰命盤的逐項解析：日主、格局、用神、貴人', '第一、二、三選的取捨與理由', '可下載的完整 PDF 報告']
                  : ['All 8 ranked moments (free shows top 3)', 'Per-chart analysis: Day Master, pattern, favorable element, noble stars', 'Trade-offs between the top choices', 'Full downloadable PDF report']}
                price="$4.79"
                priceNote={zh ? '首發 8 折（原價 $5.99 · 碼 DAIMON20）· 或 150 ✦ 積分全額免付' : '20% off launch price ($5.99 · DAIMON20) · or redeem with 150 ✦ Credits'}
                cta={zh ? '首發 8 折解鎖完整擇時報告 ($4.79) →' : 'Unlock Full Timing Dossier ($4.79 · 20% Off) →'}
                onUnlock={() => router.push('/pay?sku=annual-pivot&promo=DAIMON20&returnUrl=' + encodeURIComponent('/timing'))}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}
