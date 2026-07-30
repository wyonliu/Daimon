'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import BirthForm, { BirthFormData } from '@/components/BirthForm';
import { getProfile, saveProfile, UserProfile } from '@/lib/user-profile';
import { isPro, canUseReading, useReading } from '@/lib/subscription';
import InlinePaywall from '@/components/InlinePaywall';
import { DailyDestiny } from '@/lib/bazi/daily';
import { useLocale } from '@/components/LocaleProvider';
import { generateDailyCard, shareOrDownloadCanvas, DailyCardData } from '@/lib/share-image';
import StreakBadge from '@/components/StreakBadge';
import DailyCheckIn from '@/components/DailyCheckIn';
import { getCurrentStreak } from '@/lib/ritual';
import { track } from '@/lib/analytics';

const DIRECTION_ZH: Record<string, string> = {
  East: '東', Southeast: '東南', South: '南', Center: '中央', Northeast: '東北',
  Southwest: '西南', West: '西', Northwest: '西北', North: '北',
};
const ACTIVITY_ZH: Record<string, string> = {
  Networking: '整理人脈', 'Team sports': '團隊活動', Collaboration: '協作',
  'Competitive activities': '有規則的競技', Negotiation: '準備協商', 'Bold decisions': '釐清決策邊界',
  'Creative work': '創作', Cooking: '下廚', Teaching: '分享知識', Art: '藝術活動',
  Innovation: '整理新想法', Writing: '寫作', 'Public speaking': '準備表達',
  Investing: '複盤既有財務計畫', 'Social events': '適度社交', 'New ventures': '梳理新機會',
  'Financial planning': '檢視預算', Saving: '整理儲蓄目標', 'Steady work': '穩定推進',
  'Strategic planning': '策略規劃', 'Physical training': '適度活動', 'Leadership tasks': '釐清責任',
  'Career advancement': '整理職涯下一步', 'Formal meetings': '準備正式會議', 'Recognition events': '回顧成果',
  Study: '學習', Meditation: '靜心', Research: '研究', 'Spiritual practice': '安靜自省',
  Learning: '學習', Mentoring: '交流經驗', 'Family time': '陪伴家人', 'Self-care': '照顧自己',
  'Going it alone': '獨力承擔所有事情', 'Ignoring allies': '忽略協作者',
  'Lending money': '衝動借款', 'Risky gambles': '高風險投注', Overcommitting: '承諾過多',
  Overindulgence: '過度放縱', Procrastination: '拖延', 'Arguing with authority': '情緒化爭辯',
  'Reckless words': '未經確認就回應', Overspending: '超出預算', 'Impulsive purchases': '衝動消費',
  'Taking shortcuts': '為求快而省略檢查', 'Speculative risk': '投機風險',
  'Unnecessary confrontation': '不必要的對抗', Overexertion: '過度勉強',
  'Breaking rules': '忽略既有規則', 'Informal approaches': '在正式場景過度隨意',
  'Social overload': '社交過量', 'Ignoring intuition': '忽略自身感受',
  'Rushing decisions': '倉促決定', 'Neglecting rest': '忽略休息',
  'Stay centered and mindful': '保持專注並留意感受', 'Impulsive decisions': '衝動決定',
};
const TEN_GOD_ZH: Record<string, string> = { 劫财: '劫財', 伤官: '傷官', 偏财: '偏財', 正财: '正財', 七杀: '七殺' };
const traditionalizeDailyTerm = (value: string) => value
  .replaceAll('杨', '楊').replaceAll('钗', '釵').replaceAll('钏', '釧')
  .replaceAll('灯', '燈').replaceAll('头', '頭').replaceAll('蜡', '蠟').replaceAll('长', '長').replaceAll('驿', '驛')
  .replaceAll('财', '財').replaceAll('伤', '傷').replaceAll('杀', '殺').replaceAll('冲', '沖');

// ==================== Score Ring Component ====================

function ScoreRing({ score, size = 140, strokeWidth = 8 }: { score: number; size?: number; strokeWidth?: number }) {
  const { locale } = useLocale();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circumference);

  useEffect(() => {
    const timer = setTimeout(() => {
      setOffset(circumference - (score / 100) * circumference);
    }, 300);
    return () => clearTimeout(timer);
  }, [score, circumference]);

  const getScoreColor = (s: number) => {
    if (s >= 75) return '#c8a96e';
    if (s >= 50) return '#a3a3a3';
    return '#ef4444';
  };

  const getScoreLabel = (s: number) => {
    const zh = locale === 'zh-TW';
    if (s >= 85) return zh ? '極佳' : 'Excellent';
    if (s >= 70) return zh ? '良好' : 'Good';
    if (s >= 50) return zh ? '平穩' : 'Stable';
    if (s >= 35) return zh ? '注意' : 'Caution';
    return zh ? '挑戰' : 'Challenging';
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth}
        />
        {/* Score arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getScoreColor(score)}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold font-display text-gradient-gold">{score}</span>
        <span className="text-xs text-gray-500 mt-0.5">{getScoreLabel(score)}</span>
      </div>
    </div>
  );
}

// ==================== Score Bar Component ====================

function ScoreBar({ label, score, icon, delay = 0 }: { label: string; score: number; icon: string; delay?: number }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setWidth(score), 400 + delay);
    return () => clearTimeout(timer);
  }, [score, delay]);

  const getBarColor = (s: number) => {
    if (s >= 75) return 'from-gold-700 to-gold-500';
    if (s >= 50) return 'from-gray-600 to-gray-400';
    return 'from-red-800 to-red-500';
  };

  return (
    <div className="flex items-center gap-3">
      <span className="text-lg w-7 text-center flex-shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm text-gray-300">{label}</span>
          <span className="text-sm font-medium text-gold-500/80">{score}</span>
        </div>
        <div className="h-2 rounded-full bg-white/[0.04] overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${getBarColor(score)}`}
            style={{
              width: `${width}%`,
              transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          />
        </div>
      </div>
    </div>
  );
}

// ==================== Main Page ====================

export default function DailyPage() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [daily, setDaily] = useState<DailyDestiny | null>(null);
  const [aiReading, setAiReading] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [userIsPro, setUserIsPro] = useState(false);
  const [profileChecked, setProfileChecked] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [generatingCard, setGeneratingCard] = useState(false);
  const [streak, setStreak] = useState(0);

  const handleShareDaily = async () => {
    if (!daily) return;
    const ganZhi = daily.liuRi.ganZhi;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://daimon-aqa.pages.dev';
    const text = locale === 'zh-TW'
      ? `我今天用${ganZhi}日提示做了一次2分鐘自省｜你也可以試試 ${origin}/daily`
      : `I used today's ${ganZhi} prompt for a two-minute reflection | Try yours: ${origin}/daily`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
        track('share_created', { share_type: 'daily_link' });
      } catch {
        // user cancelled or error — fall through silently
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        track('share_created', { share_type: 'daily_link' });
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2500);
      } catch {
        // clipboard not available
      }
    }
  };

  const handleGenerateCard = async () => {
    if (!daily) return;
    setGeneratingCard(true);
    try {
      const elementCn: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };
      const cardData: DailyCardData = {
        date: todayStr,
        ganZhi: daily.liuRi.ganZhi,
        element: elementCn[daily.liuRi.elementEn as string] || daily.liuRi.elementEn,
        nayin: daily.liuRi.nayin,
        overall: daily.scores.overall,
        career: daily.scores.career,
        relationships: daily.scores.relationships,
        health: daily.scores.health,
        wealth: daily.scores.wealth,
        luckyColors: daily.luckyColors,
        luckyDirections: daily.luckyDirections,
        tenGod: daily.dayMasterRelation.tenGod,
        favorability: daily.dayMasterRelation.favorability,
        userName: profile?.name,
      };
      const canvas = await generateDailyCard(cardData);
      const dateStr = new Date().toISOString().slice(0, 10);
      await shareOrDownloadCanvas(canvas, `daimon-daily-${dateStr}.png`);
      track('share_created', { share_type: 'daily_card' });
    } catch (err) {
      console.error('Failed to generate card:', err);
    }
    setGeneratingCard(false);
  };

  // Check profile on mount
  useEffect(() => {
    track('daily_view', { source: 'daily_page' });
    const saved = getProfile();
    setProfile(saved);
    setUserIsPro(isPro() || canUseReading());
    setStreak(getCurrentStreak());
    if (!saved) {
      setShowForm(true);
      setLoading(false);
    }
    setProfileChecked(true);
  }, []);

  // Fetch daily destiny when profile is available
  const fetchDaily = useCallback(async (prof: UserProfile) => {
    setLoading(true);
    setError('');
    setDaily(null);
    setAiReading('');

    try {
      const response = await fetch('/api/daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          year: prof.year,
          month: prof.month,
          day: prof.day,
          hour: prof.hour,
          minute: prof.minute,
          longitude: prof.longitude,
          tzMeridian: prof.tzMeridian,
          timeZone: prof.timeZone,
          timeBasis: prof.timeBasis,
          gender: prof.gender,
          locale,
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch daily destiny');

      const contentType = response.headers.get('content-type') || '';

      if (contentType.includes('text/event-stream')) {
        // SSE streaming response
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
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;

              try {
                const parsed = JSON.parse(data);
                if (parsed.daily) {
                  setDaily(parsed.daily);
                  if (!isPro()) useReading();
                  setLoading(false);
                }
                if (parsed.text) {
                  fullText += parsed.text;
                  setAiReading(fullText);
                }
              } catch {
                // Skip malformed JSON
              }
            }
          }
        }
      } else {
        // JSON response (fallback when AI is unavailable)
        const data = await response.json();
        if (data.daily) {
          setDaily(data.daily);
          if (!isPro()) useReading();
        }
      }

      setLoading(false);
    } catch (err) {
      console.error('Error loading daily destiny:', err);
      setError(locale === 'zh-TW' ? '載入每日運勢失敗，請再試一次。' : "Couldn't load today's fortune. Please try again.");
      setLoading(false);
    }
  }, [locale]);

  useEffect(() => {
    if (profileChecked && profile && !showForm) {
      fetchDaily(profile);
    }
  }, [profileChecked, profile, showForm, fetchDaily]);

  const handleFormSubmit = (data: BirthFormData) => {
    const newProfile: UserProfile = {
      ...data,
      savedAt: new Date().toISOString(),
    };
    saveProfile(newProfile);
    setProfile(newProfile);
    setShowForm(false);
  };

  const todayStr = locale === 'zh-TW'
    ? new Date().toLocaleDateString('zh-TW', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    : new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return t('daily.greeting.morning');
    if (h < 17) return t('daily.greeting.afternoon');
    return t('daily.greeting.evening');
  };

  // ==================== Birth Form View ====================
  if (showForm) {
    return (
      <main className="min-h-screen">
        <header className="border-b border-gray-800/50 px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <button
              onClick={() => router.push('/')}
              className="flex items-center gap-1.5 text-gray-400 hover:text-gold-500 transition-colors press-effect"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm hidden sm:inline">{t('common.home')}</span>
            </button>
            <span className="text-gold-500 font-bold">Daimon</span>
            <div className="w-12" />
          </div>
        </header>

        <div className="max-w-lg mx-auto px-4 py-12">
          <div className="text-center mb-10">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-gold-500/20 to-gold-700/10 border border-gold-500/30 flex items-center justify-center glow-gold-soft animate-float">
              <span className="text-3xl chinese-char text-gold-500">{'\u904b'}</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-gradient-gold mb-3">
              {t('daily.formTitle')}
            </h1>
            <p className="text-sm text-gray-500">
              {t('daily.formSubtitle')}
            </p>
          </div>
          <BirthForm onSubmit={handleFormSubmit} loading={false} />
          {profile && (
            <button
              onClick={() => setShowForm(false)}
              className="mt-4 w-full text-center text-sm text-gray-500 hover:text-gold-500 transition-colors"
            >
              {t('daily.cancelProfile')}
            </button>
          )}
        </div>
      </main>
    );
  }

  // ==================== Loading View ====================
  if (loading && !daily) {
    return (
      <main className="min-h-screen">
        <header className="border-b border-gray-800/50 px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <button
              onClick={() => router.push('/')}
              className="flex items-center gap-1.5 text-gray-400 hover:text-gold-500 transition-colors press-effect"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm hidden sm:inline">{t('common.home')}</span>
            </button>
            <span className="text-gold-500 font-bold">Daimon</span>
            <div className="w-12" />
          </div>
        </header>
        <div className="flex flex-col items-center justify-center py-32 fade-in">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold-500/20 to-gold-700/10 border border-gold-500/30 flex items-center justify-center glow-pulse mb-6">
            <span className="text-2xl chinese-char text-gold-500 animate-pulse-slow">{'\u904b'}</span>
          </div>
          <p className="text-gray-400 mb-2">
            {profile?.name
              ? `${getGreeting()}, ${profile.name}. ${t('daily.loading')}`
              : t('daily.loading')}
          </p>
          <p className="text-xs text-gray-600 mb-6">{todayStr}</p>
          <div className="w-48 h-1 rounded-full overflow-hidden bg-white/[0.03]">
            <div className="h-full loading-shimmer rounded-full" />
          </div>
        </div>
      </main>
    );
  }

  // ==================== Error View ====================
  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md fade-in">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-200 mb-2">{t('reading.error.title')}</h1>
          <p className="text-sm text-gray-400 mb-6 leading-relaxed">{error}</p>
          <button
            onClick={() => profile && fetchDaily(profile)}
            className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-semibold hover:from-gold-600 hover:via-gold-400 hover:to-gold-600 transition-all press-effect"
          >
            {t('reading.error.retry')}
          </button>
        </div>
      </main>
    );
  }

  if (!daily) return null;

  // ==================== Main Daily View ====================
  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-800/50 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-1.5 text-gray-400 hover:text-gold-500 transition-colors press-effect"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm hidden sm:inline">{t('common.home')}</span>
          </button>
          <div className="text-center">
            <span className="text-gold-500 font-bold">{t('daily.title')}</span>
          </div>
          <div className="w-12 text-right">
            {userIsPro && (
              <span className="text-xs text-gold-500/70">{t('common.pro')}</span>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">

        {/* Date + GanZhi Header */}
        <div className="text-center slide-up">
          {streak > 0 && (
            <div className="flex justify-center mb-3">
              <StreakBadge streak={streak} />
            </div>
          )}
          <p className="text-sm text-gray-500 mb-1">{todayStr}</p>
          <div className="flex items-center justify-center gap-3 mb-1">
            <span className="text-3xl chinese-char text-gold-500">{daily.liuRi.ganZhi}</span>
          </div>
          <p className="text-xs text-gray-600">
            {{ Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' }[daily.liuRi.elementEn as string] || daily.liuRi.elementEn} {locale === 'zh-TW' ? '日' : 'Day'} &middot; {locale === 'zh-TW' ? traditionalizeDailyTerm(daily.liuRi.nayin) : `${daily.liuRi.nayin} (${daily.liuRi.nayinEn})`}
          </p>
          <p className="text-xs text-gray-700 mt-0.5">
            {daily.liuYue.ganZhi} {locale === 'zh-TW' ? '月' : 'Mo'} &middot; {daily.liuNian.ganZhi} {locale === 'zh-TW' ? '年' : 'Yr'}
          </p>
        </div>

        {/* Daily observation theme */}
        <div className="glass-card rounded-2xl p-5 text-center slide-up slide-up-delay-1">
          <p className="mb-2 text-xs text-gray-500">今日觀察主題</p>
          <div className="text-2xl font-display text-gradient-gold">
            {locale === 'zh-TW' ? (TEN_GOD_ZH[daily.dayMasterRelation.tenGod] || daily.dayMasterRelation.tenGod) : daily.dayMasterRelation.tenGodEn}
          </div>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-gray-500">這是當日干支與你的日主形成的傳統關係標籤，不是好壞分數。今天只觀察一次：在壓力或選擇出現時，你實際先做了什麼。</p>
          <div className="mt-3 text-center">
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
              daily.dayMasterRelation.favorability === 'favorable'
                ? 'bg-gold-500/10 text-gold-500 border border-gold-500/20'
                : daily.dayMasterRelation.favorability === 'unfavorable'
                ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
            }`}>
              {daily.dayMasterRelation.favorability === 'favorable' && (locale === 'zh-TW' ? '可觀察順手之處' : 'Observe what feels natural')}
              {daily.dayMasterRelation.favorability === 'unfavorable' && (locale === 'zh-TW' ? '可觀察卡住之處' : 'Observe where friction appears')}
              {daily.dayMasterRelation.favorability === 'neutral' && (locale === 'zh-TW' ? '不預設好壞' : 'No preset outcome')}
            </span>
          </div>
        </div>

        {/* Share the experiment, not a pseudo-score */}
        <div className="slide-up slide-up-delay-2 flex gap-3">
          <button
            onClick={handleShareDaily}
            className="w-full py-3 px-4 rounded-lg border border-gray-700 text-sm text-gray-400 hover:border-gold-500/50 hover:text-gold-500 hover:bg-gold-500/5 transition-all press-effect"
          >
            {shareCopied ? (
              <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
            )}
          </button>
        </div>

        {/* Branch Interaction Alerts */}
        {daily.branchInteractions.length > 0 && (
          <div className="space-y-2 slide-up slide-up-delay-3">
            {daily.branchInteractions.map((bi, idx) => (
              <div
                key={idx}
                className={`rounded-xl px-4 py-3 text-sm border ${
                  bi.impact === 'negative'
                    ? 'bg-red-500/5 border-red-500/15 text-red-300'
                    : bi.impact === 'positive'
                    ? 'bg-gold-500/5 border-gold-500/15 text-gold-500'
                    : 'bg-gray-500/5 border-gray-500/15 text-gray-400'
                }`}
              >
                <div className="font-medium">{locale === 'zh-TW' ? `${traditionalizeDailyTerm(bi.branches)}地支互動` : bi.type}</div>
                <div className="text-xs opacity-70 mt-0.5">
                  {traditionalizeDailyTerm(bi.branches)} &middot; {locale === 'zh-TW' ? ({ Year: '年', Month: '月', Day: '日', Hour: '時' }[bi.withPillar] || bi.withPillar) : bi.withPillar}{locale === 'zh-TW' ? '柱' : ' pillar'}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* One low-risk experiment */}
        <div className="glass-card rounded-2xl p-5 slide-up slide-up-delay-3">
          <h3 className="text-sm font-medium text-gold-500 mb-1">今日2分鐘實驗</h3>
          <p className="mb-4 text-xs leading-relaxed text-gray-500">選一個低風險行動，晚上只記實際結果。連續7天後，用你的記錄淘汰不符合的提示。</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-green-400/70 mb-2">{t('daily.do')}</div>
              <ul className="space-y-1">
                {daily.luckyActivities.slice(0, 2).map((act, i) => (
                  <li key={i} className="text-xs text-gray-300 flex items-start gap-1.5">
                    <span className="text-green-400/60 mt-px">&#10003;</span>
                    {locale === 'zh-TW' ? (ACTIVITY_ZH[act] || act) : act}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="text-xs text-red-400/70 mb-2">{t('daily.avoid')}</div>
              <ul className="space-y-1">
                {daily.avoidActivities.slice(0, 2).map((act, i) => (
                  <li key={i} className="text-xs text-gray-300 flex items-start gap-1.5">
                    <span className="text-red-400/60 mt-px">&#10007;</span>
                    {locale === 'zh-TW' ? (ACTIVITY_ZH[act] || act) : act}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* AI Reading */}
        {userIsPro ? (
          <div className="glass-card rounded-2xl p-5 slide-up">
            <h3 className="text-sm font-medium text-gold-500 mb-3">{t('daily.reading')}</h3>
            {aiReading ? (
              <div className="chat-content text-sm text-gray-300 leading-relaxed prose-sm">
                {aiReading.split('\n').map((line, i) => {
                  if (line.startsWith('**') && line.endsWith('**')) {
                    return <h3 key={i} className="text-gold-500 font-semibold mt-3 mb-1 text-sm">{line.replace(/\*\*/g, '')}</h3>;
                  }
                  if (line.match(/^\*\*.*\*\*/)) {
                    const parts = line.split(/(\*\*[^*]+\*\*)/);
                    return (
                      <p key={i} className="mb-2">
                        {parts.map((part, j) =>
                          part.startsWith('**') && part.endsWith('**')
                            ? <strong key={j} className="text-gold-500/90">{part.replace(/\*\*/g, '')}</strong>
                            : <span key={j}>{part}</span>
                        )}
                      </p>
                    );
                  }
                  if (line.trim() === '') return <br key={i} />;
                  return <p key={i} className="mb-2">{line}</p>;
                })}
                {!aiReading.includes('[DONE]') && loading && (
                  <span className="inline-flex gap-1 ml-1">
                    <span className="typing-dot w-1.5 h-1.5 bg-gold-500/50 rounded-full inline-block" />
                    <span className="typing-dot w-1.5 h-1.5 bg-gold-500/50 rounded-full inline-block" />
                    <span className="typing-dot w-1.5 h-1.5 bg-gold-500/50 rounded-full inline-block" />
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-gold-500" />
                </span>
                {t('daily.generating')}
              </div>
            )}
          </div>
        ) : (
          <div className="glass-card rounded-2xl p-5 slide-up">
            <h3 className="text-sm font-medium text-gold-500 mb-3">{t('daily.reading')}</h3>
            {aiReading ? (
              <div className="relative">
                <div className="chat-content text-sm text-gray-300 leading-relaxed prose-sm">
                  <p className="mb-2">{aiReading.split('\n').find(l => l.trim() !== '') || aiReading.slice(0, 150)}</p>
                </div>
                <InlinePaywall
                  onUpgrade={() => router.push('/pricing')}
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-gold-500" />
                </span>
                {t('daily.generating')}
              </div>
            )}
          </div>
        )}

        {/* Daily Check-In — the ritual / retention loop */}
        <DailyCheckIn
          snapshot={{
            ganZhi: daily.liuRi.ganZhi,
            overall: daily.scores.overall,
            tenGod: daily.dayMasterRelation.tenGod,
            favorability: daily.dayMasterRelation.favorability,
          }}
          onCheckedIn={(s) => setStreak(s)}
        />

        {/* Journey link */}
        <button
          onClick={() => router.push('/journey')}
          className="w-full text-center text-xs text-gold-500/70 hover:text-gold-500 transition-colors py-1 flex items-center justify-center gap-1.5"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
          </svg>
          {t('ritual.viewJourney')}
        </button>

        {/* Change Birth Data */}
        <div className="text-center pb-8">
          <button
            onClick={() => setShowForm(true)}
            className="text-xs text-gray-600 hover:text-gold-500/70 transition-colors"
          >
            {t('daily.changeBirth')}
          </button>
        </div>
      </div>
    </main>
  );
}

// ==================== Helpers ====================

function getColorCn(name: string): string {
  const map: Record<string, string> = {
    Green: '綠', Emerald: '翠綠', Teal: '青',
    Red: '紅', Purple: '紫', Orange: '橙',
    Yellow: '黃', Brown: '棕', Beige: '米',
    White: '白', Gold: '金', Silver: '銀',
    Black: '黑', Blue: '藍', Navy: '藏藍',
  };
  return map[name] || name;
}

function getColorHex(name: string): string {
  const map: Record<string, string> = {
    Green: '#22c55e',
    Emerald: '#10b981',
    Teal: '#14b8a6',
    Red: '#ef4444',
    Purple: '#a855f7',
    Orange: '#f97316',
    Yellow: '#eab308',
    Brown: '#92400e',
    Beige: '#d4a574',
    White: '#f1f5f9',
    Gold: '#c8a96e',
    Silver: '#94a3b8',
    Black: '#1e293b',
    Blue: '#3b82f6',
    Navy: '#1e3a5f',
  };
  return map[name] || '#888';
}
