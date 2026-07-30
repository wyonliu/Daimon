'use client';

import { useState } from 'react';
import { getAnonymousId, track } from '@/lib/analytics';
import { useLocale } from '@/components/LocaleProvider';

const CATEGORIES = ['reading', 'daily', 'match', 'usability', 'bug', 'other'] as const;

export default function FeedbackCard() {
  const { locale } = useLocale();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('usability');
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const labels: Record<(typeof CATEGORIES)[number], string> = locale === 'zh-TW'
    ? { reading: '命盤解讀', daily: '每日指引', match: '關係合盤', usability: '使用體驗', bug: '問題回報', other: '其他' }
    : { reading: 'Reading', daily: 'Daily', match: 'Match', usability: 'Usability', bug: 'Bug', other: 'Other' };

  const submit = async () => {
    if (!rating || state === 'sending') return;
    setState('sending');
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          anonymousId: getAnonymousId(),
          category,
          rating,
          message: message.trim(),
          path: window.location.pathname,
        }),
      });
      if (!response.ok) throw new Error('feedback rejected');
      track('feedback_submitted', { category, rating });
      setState('sent');
      setMessage('');
    } catch {
      setState('error');
    }
  };

  return (
    <section className="glass-card rounded-2xl p-6">
      <h2 className="font-display text-lg font-semibold text-gray-200">
        {locale === 'zh-TW' ? '直接告訴我們哪裡要更好' : 'Help shape Daimon'}
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-gray-500">
        {locale === 'zh-TW' ? '不需留下姓名或聯絡方式；內容會進入產品改進清單。' : 'No name or contact details required. Your note goes directly into product review.'}
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {CATEGORIES.map((item) => (
          <button key={item} onClick={() => setCategory(item)} className={`rounded-lg border px-2 py-2 text-xs ${category === item ? 'border-gold-500/40 bg-gold-500/10 text-gold-500' : 'border-gray-700 text-gray-500'}`}>
            {labels[item]}
          </button>
        ))}
      </div>
      <div className="mt-4 flex gap-1" aria-label={locale === 'zh-TW' ? '評分' : 'Rating'}>
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} onClick={() => setRating(value)} className={`text-2xl ${value <= rating ? 'text-gold-500' : 'text-gray-700'}`} aria-label={`${value}`}>★</button>
        ))}
      </div>
      <textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1000} rows={3} placeholder={locale === 'zh-TW' ? '哪一刻最有價值？哪裡讓你困惑？' : 'What felt valuable or confusing?'} className="mt-3 w-full resize-none rounded-lg border border-gray-700/60 bg-void-lighter/60 px-3 py-2 text-sm text-gray-200 placeholder:text-gray-600 focus:border-gold-500/40 focus:outline-none" />
      <button onClick={submit} disabled={!rating || state === 'sending'} className="mt-3 w-full rounded-lg bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 py-2.5 text-sm font-semibold text-void disabled:opacity-40">
        {state === 'sending' ? (locale === 'zh-TW' ? '傳送中…' : 'Sending…') : state === 'sent' ? (locale === 'zh-TW' ? '已收到，謝謝你' : 'Received—thank you') : (locale === 'zh-TW' ? '提交回饋' : 'Send feedback')}
      </button>
      {state === 'error' && <p className="mt-2 text-xs text-red-400">{locale === 'zh-TW' ? '暫時無法送出，請稍後再試。' : 'Could not send. Please try again later.'}</p>}
    </section>
  );
}
