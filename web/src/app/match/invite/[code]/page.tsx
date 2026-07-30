'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

interface InvitePreview {
  valid: boolean;
  displayName: string;
  expiresAt: string;
}

export default function MatchInvitePage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const code = typeof params.code === 'string' ? params.code : '';
  const [preview, setPreview] = useState<InvitePreview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/match/invite/${encodeURIComponent(code)}`, {
      cache: 'no-store',
      signal: controller.signal,
    }).then(async (response) => {
      if (!response.ok) throw new Error('not-found');
      const data = await response.json() as InvitePreview;
      setPreview(data.valid ? data : null);
    }).catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setPreview(null);
    }).finally(() => setLoading(false));
    return () => controller.abort();
  }, [code]);

  return (
    <main className="min-h-screen flex items-center justify-center px-5 bg-pattern">
      <section className="max-w-md w-full glass-card rounded-2xl border border-gold-500/20 p-7 text-center">
        <div className="text-4xl chinese-char text-gold-500 mb-4">緣</div>
        {loading ? (
          <>
            <h1 className="text-xl font-bold text-gray-100">正在驗證邀請</h1>
            <p className="text-sm text-gray-500 mt-3">請稍候。</p>
          </>
        ) : preview ? (
          <>
            <h1 className="text-xl font-bold text-gray-100">{preview.displayName}邀請你一起合盤</h1>
            <p className="text-sm text-gray-400 leading-relaxed mt-4">繼續後，你可以自行填寫出生日期、選填出生時間。資料只會用於這次合盤；邀請成功使用後即從服務端刪除。</p>
            <p className="text-xs text-gray-600 leading-relaxed mt-3">合盤是文化反思工具，不是關係結果預測。提交即表示你同意本次處理。</p>
            <button
              type="button"
              onClick={() => router.push(`/match?invite=${encodeURIComponent(code)}`)}
              className="w-full mt-6 px-6 py-3 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-sm press-effect"
            >
              同意並填寫我的資料
            </button>
            <Link href="/privacy" className="inline-block mt-4 text-xs text-gold-500/70 hover:underline">查看隱私政策</Link>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold text-gray-100">邀請已失效</h1>
            <p className="text-sm text-gray-500 leading-relaxed mt-3">這個邀請可能已使用、已過期或已被建立者撤回。出生資料沒有編碼在連結中。</p>
            <Link href="/match" className="inline-block mt-6 px-6 py-3 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-sm">重新開始合盤</Link>
          </>
        )}
      </section>
    </main>
  );
}
