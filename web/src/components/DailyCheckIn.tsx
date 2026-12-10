'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';
import {
  recordCheckIn,
  getEntry,
  getCurrentStreak,
  todayKey,
  type RitualEntry,
} from '@/lib/ritual';
import { buildClientSoulMemoryContext, recordSoulMemory } from '@/lib/soul-memory';
import { track } from '@/lib/analytics';
import { notifyWalletUpdated } from '@/lib/credits-client';

interface Snapshot {
  ganZhi?: string;
  overall?: number;
  tenGod?: string;
  favorability?: 'favorable' | 'unfavorable' | 'neutral';
}

const WHISPER_CACHE_PREFIX = 'daimon_whisper_';

export default function DailyCheckIn({
  snapshot,
  onCheckedIn,
}: {
  snapshot: Snapshot;
  onCheckedIn?: (streak: number) => void;
}) {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';

  const [accuracy, setAccuracy] = useState(4);
  const [mood, setMood] = useState(3);
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);
  const [editing, setEditing] = useState(false);
  const [streak, setStreak] = useState(0);
  const [saved, setSaved] = useState<RitualEntry | null>(null);
  const [whisper, setWhisper] = useState('');
  const [loadingWhisper, setLoadingWhisper] = useState(false);
  const [creditRewardBanner, setCreditRewardBanner] = useState<'claimed' | 'already' | 'guest' | null>(null);
  const [walletBal, setWalletBal] = useState<number | null>(null);

  const quickMoments = zh
    ? ['守住了原則與底線', '心很定，推進了關鍵事', '為心願落下一子／捕捉到同步徵兆', '看清了一個人的真實態度']
    : ['Held a clean boundary', 'Deep quiet focus', 'Placed one stone toward my Vow', 'Saw someone’s true posture'];

  useEffect(() => {
    const tk = todayKey();
    const e = getEntry(tk);
    if (e && e.checkedIn) {
      setDone(true);
      setSaved(e);
      setAccuracy(e.accuracy ?? 4);
      setMood(e.mood ?? 3);
      setNote(e.note ?? '');
      try {
        const cachedW = localStorage.getItem(`${WHISPER_CACHE_PREFIX}${tk}`);
        if (cachedW) setWhisper(cachedW);
      } catch {
        // ignore
      }
    }
    setStreak(getCurrentStreak());
  }, []);

  const submit = async () => {
    navigator.vibrate?.([10, 25, 12]);
    const cleanNote = note.trim();
    recordCheckIn({
      ganZhi: snapshot.ganZhi,
      overall: snapshot.overall,
      tenGod: snapshot.tenGod,
      favorability: snapshot.favorability,
      accuracy: accuracy || undefined,
      mood: mood || undefined,
      note: cleanNote,
    });
    recordSoulMemory({
      kind: 'checkin',
      summary: cleanNote || (zh ? `應驗度 ${accuracy}/5，安靜觀察自身節奏` : `Resonance ${accuracy}/5, observed daily rhythm`),
      ganZhi: snapshot.ganZhi,
      verdict: `${accuracy}/5`,
    });

    const s = getCurrentStreak();
    setStreak(s);
    setSaved(getEntry(todayKey()));
    setDone(true);
    setEditing(false);
    track('daily_checkin', { accuracy, mood, streak: s });
    onCheckedIn?.(s);

    fetch('/api/credits/checkin', { method: 'POST' })
      .then(async (r) => {
        if (r.status === 401) {
          setCreditRewardBanner('guest');
          return;
        }
        if (r.ok) {
          const d = (await r.json()) as { claimed?: boolean; wallet?: { balance?: number } };
          setWalletBal(d.wallet?.balance ?? null);
          setCreditRewardBanner(d.claimed ? 'claimed' : 'already');
          notifyWalletUpdated();
        }
      })
      .catch(() => {});

    setLoadingWhisper(true);
    try {
      const res = await fetch('/api/checkin-whisper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale,
          ganZhi: snapshot.ganZhi,
          tenGod: snapshot.tenGod,
          accuracy,
          note: cleanNote,
          soulMemory: buildClientSoulMemoryContext(5),
        }),
      });
      const data = (await res.json()) as { whisper?: string };
      if (data.whisper) {
        setWhisper(data.whisper);
        try {
          localStorage.setItem(`${WHISPER_CACHE_PREFIX}${todayKey()}`, data.whisper);
        } catch {
          // ignore
        }
      }
    } catch {
      // silent fallback
    } finally {
      setLoadingWhisper(false);
    }
  };

  if (done && !editing) {
    return (
      <section className="pillar-card p-5 space-y-4 glow-gold-soft fade-in">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400 block">
              {zh ? '今日印證已入檔 · SOUL LEDGER' : 'SEALED IN YOUR SOUL LEDGER'}
            </span>
            <h3 className="font-serif text-lg text-paper-100 mt-0.5">
              {zh ? `連續印證第 ${Math.max(1, streak)} 天` : `Day ${Math.max(1, streak)} of Lived Calibration`}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="min-h-[36px] px-3 rounded-full border border-white/12 text-[11px] text-paper-300/70 hover:border-gold-400/45"
          >
            {zh ? '補充' : 'Edit'}
          </button>
        </div>

        {saved?.note && (
          <p className="text-xs text-paper-300/75 italic border-l-2 border-gold-500/40 pl-3">
            “{saved.note}”
          </p>
        )}

        {/* Daimon Nightly Whisper */}
        <div className="rounded-xl border border-gold-500/30 bg-gold-500/[0.07] p-4 space-y-1.5">
          <span className="text-[10px] tracking-[0.2em] uppercase text-gold-300 block">
            {zh ? '◈ 守護靈睡前耳語' : '◈ DAIMON NIGHTLY WHISPER'}
          </span>
          <p className="text-xs sm:text-sm text-paper-100 leading-relaxed font-serif">
            {loadingWhisper
              ? (zh ? '正在將你今日的真實經歷織入本命記憶…' : 'Weaving today’s lived moment into your natal memory…')
              : (whisper || (zh
                  ? '記下了。你每一次誠實核對，都在讓未來的時機判斷更貼合你真實的人生紋理。'
                  : 'Recorded. Every honest check-in sharpens how your Daimon reads your next turning window.'))}
          </p>
        </div>

        {creditRewardBanner === 'claimed' && (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-2.5 flex items-center justify-between text-xs text-emerald-200">
            <span>{zh ? `✦ 今日簽到 +5 ✦ 靈犀積分已入帳${walletBal !== null ? `（餘額 ${walletBal} ✦）` : ''}` : `✦ +5 ✦ Daily Credits added${walletBal !== null ? ` (${walletBal} ✦)` : ''}`}</span>
            <Link href="/account" className="text-gold-300 font-semibold whitespace-nowrap ml-2">
              {zh ? '邀好友再賺 +25✦ →' : 'Invite +25✦ →'}
            </Link>
          </div>
        )}
        {creditRewardBanner === 'guest' && (
          <Link
            href="/account?next=%2Fdaily"
            className="block rounded-xl border border-gold-400/45 bg-gold-500/12 px-3.5 py-2.5 text-xs text-gold-200 font-medium text-center hover:bg-gold-500/20"
          >
            {zh
              ? '✦ 免費綁定主權帳號，即刻領取今日簽到 +5 ✦ 與迎新 +30 ✦（共 35 ✦）→'
              : '✦ Create Free Account to Claim +35 ✦ Credits Now →'}
          </Link>
        )}

        <div className="flex items-center justify-between pt-1 text-xs">
          <span className="text-paper-300/55">
            {zh ? `今日應驗度：${accuracy}/5` : `Resonance: ${accuracy}/5`}
          </span>
          <Link href="/journey" className="text-gold-300 hover:text-gold-200 font-medium">
            {zh ? '翻閱歷史應驗帳本 →' : 'Open Resonance Ledger →'}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="pillar-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400 block">
            {zh ? '三十秒應驗印證 · 反哺守護靈記憶' : '30-SECOND NIGHTLY CALIBRATION'}
          </span>
          <h3 className="font-serif text-lg text-paper-100 mt-0.5">
            {zh ? '今天這道氣機，在你身上應驗了幾分？' : 'How Did Today’s Current Land in Reality?'}
          </h3>
        </div>
        {streak > 0 && (
          <span className="px-2.5 py-1 rounded-full bg-gold-500/15 border border-gold-500/35 text-[11px] font-mono text-gold-300">
            {streak}d
          </span>
        )}
      </div>

      {/* 5-step tactile resonance selector */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-[11px] text-paper-300/60">
          <span>{zh ? '應驗共鳴度' : 'Chart Resonance'}</span>
          <span className="font-mono text-gold-300">{accuracy}/5</span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                navigator.vibrate?.(6);
                setAccuracy(n);
              }}
              className={`min-h-[42px] rounded-xl border text-xs font-mono transition-all press-effect ${
                accuracy === n
                  ? 'border-gold-400 bg-gold-500/20 text-gold-200 font-semibold'
                  : 'border-white/10 bg-white/[0.02] text-paper-300/65'
              }`}
            >
              {n === 5 ? (zh ? '5·極準' : '5·Exact') : n === 1 ? (zh ? '1·偏差' : '1·Off') : n}
            </button>
          ))}
        </div>
      </div>

      {/* 1-Tap Quick Lived-Moment Chips (Zero-typing option for tired mobile users) */}
      <div className="space-y-2">
        <span className="text-[11px] text-paper-300/60 block">
          {zh ? '點選或寫下一句今日實況（守護靈將永久記住）：' : 'Tap or jot what actually unfolded (feeds your Soul Memory):'}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {quickMoments.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                navigator.vibrate?.(6);
                setNote((prev) => (prev.includes(chip) ? prev : prev ? `${prev} · ${chip}` : chip));
              }}
              className={`text-[11px] px-2.5 py-1.5 rounded-full border transition-all press-effect ${
                note.includes(chip)
                  ? 'border-gold-400 bg-gold-500/20 text-gold-200'
                  : 'border-white/10 bg-void/60 text-paper-200/80 hover:border-gold-500/35'
              }`}
            >
              ✦ {chip}
            </button>
          ))}
        </div>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={180}
          placeholder={zh ? '例：下午忍住沒衝動回訊息，晚上對方反而主動破冰…' : 'e.g. Held back from reacting at 3 PM; clarity came by evening…'}
          className="w-full bg-void/75 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-paper-100 placeholder-paper-300/40 focus:border-gold-500 focus:outline-none"
        />
      </div>

      <button
        type="button"
        onClick={() => void submit()}
        className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#C9A96E] via-[#DEC18B] to-[#B89456] text-[#09090B] font-semibold text-xs tracking-wide press-effect"
      >
        {zh ? '封存今日印證 · 聽取守護靈睡前耳語 →' : 'Seal Check-In & Receive Nightly Whisper →'}
      </button>
    </section>
  );
}
