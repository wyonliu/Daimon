'use client';

import { useEffect, useState } from 'react';

/**
 * 推送订阅按钮：请求通知权限 → 订阅 PushManager → 上报服务端。
 * VAPID 公钥通过 NEXT_PUBLIC_VAPID_PUBLIC_KEY 暴露（公钥本就可公开）。
 */

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}

export default function PushOptIn({ locale }: { locale?: string }) {
  const [state, setState] = useState<'idle' | 'unsupported' | 'subscribed' | 'denied' | 'busy'>('idle');
  const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';
  const zh = locale !== 'en';

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !vapidKey) {
      setState('unsupported');
      return;
    }
    navigator.serviceWorker.ready.then(async (reg) => {
      const sub = await reg.pushManager.getSubscription();
      if (sub) setState('subscribed');
    }).catch(() => {});
  }, [vapidKey]);

  const subscribe = async () => {
    setState('busy');
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') { setState('denied'); return; }
      const reg = await navigator.serviceWorker.ready;
      const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey) as BufferSource,
      });
      const anonymousId = localStorage.getItem('daimon_anonymous_id') || '';
      const resp = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription, anonymousId, locale: zh ? 'zh-TW' : 'en' }),
      });
      setState(resp.ok ? 'subscribed' : 'idle');
    } catch {
      setState('idle');
    }
  };

  const unsubscribe = async () => {
    setState('busy');
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await fetch('/api/push/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
        await sub.unsubscribe();
      }
      setState('idle');
    } catch {
      setState('subscribed');
    }
  };

  if (state === 'unsupported') return null;

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <div className="text-sm font-medium text-white/90">
        {zh ? '每日指引提醒' : 'Daily guidance reminder'}
      </div>
      <p className="mt-1 text-xs text-white/60">
        {zh
          ? '每天早上一條通知，提醒你回來看今日指引。不含任何個人出生資料，可隨時關閉。'
          : 'One notification each morning. No birth data included; turn it off anytime.'}
      </p>
      {state === 'denied' && (
        <p className="mt-2 text-xs text-amber-300/80">
          {zh ? '通知權限被瀏覽器拒絕，請在瀏覽器設定中開啟。' : 'Notifications are blocked by the browser — enable them in browser settings.'}
        </p>
      )}
      <button
        onClick={state === 'subscribed' ? unsubscribe : subscribe}
        disabled={state === 'busy'}
        className="mt-3 rounded-lg bg-white/10 px-4 py-2 text-sm text-white/90 transition hover:bg-white/20 disabled:opacity-50"
      >
        {state === 'busy'
          ? (zh ? '處理中…' : 'Working…')
          : state === 'subscribed'
            ? (zh ? '關閉提醒' : 'Turn off')
            : (zh ? '開啟每日提醒' : 'Enable daily reminder')}
      </button>
    </div>
  );
}
