import Link from 'next/link';

export default function TermsPage() {
  return (
    <main className="min-h-screen px-5 py-12 sm:py-20">
      <article className="max-w-2xl mx-auto glass-card rounded-2xl border border-gold-500/15 p-6 sm:p-10 text-sm text-gray-400 leading-7">
        <p className="text-xs text-gold-500/70 mb-3">最後更新：2026年7月30日</p>
        <h1 className="font-display text-3xl font-bold text-gradient-gold mb-8">使用條款</h1>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">服務定位</h2>
        <p>Daimon提供傳統文化計算、內容生成、日記與自省工具。命理與占星解讀不是科學預測，也不保證準確性、收益、健康、關係或任何人生結果。</p>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">重要決策</h2>
        <p>請勿把Daimon當作醫療、心理危機、法律、投資、財務、生育、婚姻或其他專業建議。涉及安全、健康與重大財務後果時，應諮詢具備資格的專業人士。遇到緊急危險或自傷風險時，請立即聯絡所在地緊急服務或可信任的人。</p>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">允許使用</h2>
        <p>您不得以自動化方式濫用服務、繞過付費或安全限制、侵害他人隱私、輸入無權處理的個人資料，或利用內容操縱、恐嚇和欺騙他人。您對提交內容及基於解讀作出的決定負責。</p>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">付費與退款</h2>
        <p>目前測試版不收款。正式付費上線後，結帳頁會在付款前明示價格、週期、續訂方式、包含內容和退款規則；只有服務端驗證成功的訂單才能開通權益。App內數位內容將遵循相應商店的購買與退款規則。</p>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">可用性與責任限制</h2>
        <p>我們會合理維護服務品質，但AI內容可能出錯，服務也可能暫停或調整。在法律允許的最大範圍內，Daimon不對依賴生成內容所造成的間接損失或決策後果負責。</p>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">聯絡我們</h2>
        <p>條款、帳單或申訴問題請寄至<a className="text-gold-500 hover:underline" href="mailto:support@daimon.app">support@daimon.app</a>。</p>

        <Link href="/" className="inline-block mt-9 text-gold-500 hover:underline">返回首頁</Link>
      </article>
    </main>
  );
}
