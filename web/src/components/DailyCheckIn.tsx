'use client';

import { useState, useEffect } from 'react';
import { useLocale } from '@/components/LocaleProvider';
import {
  recordCheckIn, getEntry, getCurrentStreak, todayKey,
  type RitualEntry,
} from '@/lib/ritual';
import { track } from '@/lib/analytics';

interface Snapshot {
  ganZhi?: string;
  overall?: number;
  tenGod?: string;
  favorability?: 'favorable' | 'unfavorable' | 'neutral';
}

/**
 * The daily ritual check-in — the heart of the retention loop.
 * The user logs how the day went and rates how accurate the reading felt.
 * Each check-in extends the streak and adds to their personal destiny record.
 */
export default function DailyCheckIn({
  snapshot,
  onCheckedIn,
}: {
  snapshot: Snapshot;
  onCheckedIn?: (streak: number) => void;
}) {
  const { t, locale } = useLocale();
  const [accuracy, setAccuracy] = useState(0);
  const [mood, setMood] = useState(0);
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);
  const [editing, setEditing] = useState(false);
  const [streak, setStreak] = useState(0);
  const [saved, setSaved] = useState<RitualEntry | null>(null);

  useEffect(() => {
    const e = getEntry(todayKey());
    if (e && e.checkedIn) {
      setDone(true);
      setSaved(e);
      setAccuracy(e.accuracy ?? 0);
      setMood(e.mood ?? 0);
      setNote(e.note ?? '');
    }
    setStreak(getCurrentStreak());
  }, []);

  const submit = () => {
    recordCheckIn({
      ganZhi: snapshot.ganZhi,
      overall: snapshot.overall,
      tenGod: snapshot.tenGod,
      favorability: snapshot.favorability,
      accuracy: accuracy || undefined,
      mood: mood || undefined,
      note: note.trim(),
    });
    const s = getCurrentStreak();
    setStreak(s);
    setSaved(getEntry(todayKey()));
    setDone(true);
    setEditing(false);
    track('daily_checkin', { streak: s, rating: accuracy || 0 });
    onCheckedIn?.(s);
  };

  const moodLabel = mood ? t(`ritual.mood.${mood}`) : '';

  // ============ Confirmed state ============
  if (done && !editing) {
    const acc = saved?.accuracy ?? 0;
    const noteText = saved?.note ?? '';
    return (
      <div className="glass-card rounded-2xl p-5 slide-up border border-gold-500/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-500/25 to-gold-700/10 border border-gold-500/30 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gold-500">{t('ritual.checkin.done.title')}</div>
            <div className="text-xs text-gray-500 mt-0.5">
              {locale === 'zh-TW'
                ? `已連續記錄${streak}天 · 你的自省檔案在累積`
                : `${streak}-day streak · your destiny record is growing`}
            </div>
          </div>
          <button
            onClick={() => setEditing(true)}
            className="text-xs text-gray-500 hover:text-gold-500 transition-colors px-2 py-1 flex-shrink-0"
          >
            {t('ritual.checkin.edit')}
          </button>
        </div>

        {(noteText || acc > 0) && (
          <div className="mt-3 pt-3 border-t border-gray-800/50 space-y-1.5">
            {acc > 0 && (
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span>{t('ritual.checkin.accuracy')}</span>
                <span className="text-gold-500/80">{'★'.repeat(acc)}<span className="text-gray-700">{'★'.repeat(5 - acc)}</span></span>
              </div>
            )}
            {noteText && (
              <p className="text-xs text-gray-400 italic leading-relaxed">&ldquo;{noteText}&rdquo;</p>
            )}
          </div>
        )}
      </div>
    );
  }

  // ============ Check-in form ============
  return (
    <div className="glass-card rounded-2xl p-5 slide-up">
      <h3 className="text-sm font-medium text-gold-500 mb-1">{t('ritual.checkin.title')}</h3>
      <p className="text-xs text-gray-500 mb-4 leading-relaxed">{t('ritual.checkin.subtitle')}</p>

      {/* Accuracy — the key data asset */}
      <div className="mb-5">
        <div className="text-xs text-gray-400 mb-2">{t('ritual.checkin.accuracy')}</div>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => setAccuracy(n)}
              className="press-effect p-0.5"
              aria-label={`${n}`}
            >
              <svg
                className={`w-7 h-7 transition-colors ${n <= accuracy ? 'text-gold-500' : 'text-gray-700 hover:text-gray-500'}`}
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 2l2.9 6.26 6.9.6-5.2 4.52 1.56 6.74L12 16.9l-6.16 3.72 1.56-6.74L2.2 9.36l6.9-.6L12 2z" />
              </svg>
            </button>
          ))}
        </div>
      </div>

      {/* Mood */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400">{t('ritual.checkin.mood')}</span>
          {moodLabel && <span className="text-xs text-gold-500/80">{moodLabel}</span>}
        </div>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => setMood(n)}
              className={`flex-1 h-9 rounded-lg border text-xs transition-all press-effect ${
                n === mood
                  ? 'bg-gold-500/15 border-gold-500/40 text-gold-500'
                  : 'bg-white/[0.02] border-gray-700/50 text-gray-600 hover:border-gray-600'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Note */}
      <div className="mb-5">
        <div className="text-xs text-gray-400 mb-2">{t('ritual.checkin.note')}</div>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={140}
          rows={2}
          placeholder={t('ritual.checkin.notePlaceholder')}
          className="w-full bg-void-lighter/60 border border-gray-700/60 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder:text-gray-600 focus:border-gold-500/40 focus:outline-none resize-none transition-colors"
        />
      </div>

      <button
        onClick={submit}
        disabled={!editing && !accuracy && !mood && !note.trim()}
        className="w-full py-3 rounded-lg font-semibold text-sm transition-all duration-300 bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void hover:from-gold-600 hover:via-gold-400 hover:to-gold-600 glow-gold-soft press-effect disabled:opacity-40 disabled:cursor-not-allowed disabled:glow-none"
      >
        {editing ? t('ritual.checkin.update') : t('ritual.checkin.submit')}
      </button>
    </div>
  );
}
