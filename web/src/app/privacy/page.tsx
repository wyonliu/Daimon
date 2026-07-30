import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <main className="min-h-screen px-5 py-12 sm:py-20">
      <article className="max-w-2xl mx-auto glass-card rounded-2xl border border-gold-500/15 p-6 sm:p-10 text-sm text-gray-400 leading-7">
        <p className="text-xs text-gold-500/70 mb-3">最後更新：2026年7月30日</p>
        <h1 className="font-display text-3xl font-bold text-gradient-gold mb-8">隱私政策</h1>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">我們處理哪些資料</h2>
        <p>您可以輸入姓名、出生日期、出生時間、性別、出生地、關注議題及對話內容。姓名可以使用暱稱；未知出生時間時可以留空。</p>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">資料如何使用</h2>
        <p>基礎命盤主要在您的瀏覽器或Daimon服務中按固定規則計算。當您主動請求AI解讀、合盤、日運或起名報告時，生成答案所需的命盤摘要與問題會發送給受委託的AI模型服務商。這些資料只用於提供您請求的功能、維護安全與改進品質。</p>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">本機儲存</h2>
        <p>目前版本會使用瀏覽器本機儲存保存個人檔案、使用進度、日記與偏好，方便您下次繼續使用。清除瀏覽器網站資料即可刪除這些內容。正式帳號和雲端同步上線時，我們會在收集前另行說明。</p>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">產品分析</h2>
        <p>只有在您主動同意後，我們才會收集不含姓名與出生資料的頁面和功能事件，用於理解新手流程、每日記錄與分享功能是否有效。匿名事件保存在Daimon的Cloudflare D1資料庫；Daimon尊重瀏覽器的Do Not Track設定，不使用生日、關係、健康或財務內容做廣告定向。</p>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">產品回饋</h2>
        <p>您可以在設定頁主動提交評分、功能分類與文字回饋。回饋不要求姓名或聯絡方式，會與隨機匿名識別碼一同保存，用於排查問題和排序產品改進。</p>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">分享與邀請</h2>
        <p>只有在您主動產生或發送分享連結時，接收者才能看到連結中明示的內容。私密合盤邀請採用隨機令牌，URL不包含姓名或出生資料，服務端只保存令牌雜湊、建立者資料與到期時間；邀請7天後、成功使用後、建立者建立新邀請或執行全量刪除時即被清除。請勿公開發佈私密邀請。Daimon不出售您的個人資料。</p>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">保留、安全與權利</h2>
        <p>我們只在提供服務、安全稽核及法律要求所需的期間保留服務端資料。您可以在設定頁匯出全部瀏覽器資料，或同時刪除瀏覽器資料、匿名事件、產品回饋與尚未使用的合盤邀請。未滿18歲者不應在沒有監護人同意的情況下使用付費或個人化功能。</p>

        <h2 className="text-base font-semibold text-gray-200 mt-7 mb-2">聯絡我們</h2>
        <p>隱私問題或資料請求請寄至<a className="text-gold-500 hover:underline" href="mailto:privacy@daimon.app">privacy@daimon.app</a>。</p>

        <Link href="/" className="inline-block mt-9 text-gold-500 hover:underline">返回首頁</Link>
      </article>
    </main>
  );
}
