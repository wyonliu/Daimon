export interface OfferMeta {
  sku: string;
  badgeEn: string;
  badgeZh: string;
  titleEn: string;
  titleZh: string;
  price: string;
  periodEn: string;
  periodZh: string;
  bulletsEn: string[];
  bulletsZh: string[];
  isSub?: boolean;
}

export const OFFERS: Record<string, OfferMeta> = {
  'credits-300': {
    sku: 'credits-300',
    badgeEn: 'CREDITS TOP-UP',
    badgeZh: '靈犀積分儲值包',
    titleEn: '300 Daimon Credits Pack',
    titleZh: '300 ✦ 靈犀積分儲值包',
    price: '$7.99',
    periodEn: 'One-time top-up · Never expires',
    periodZh: '一次性儲值 · 永久有效不過期',
    bulletsEn: [
      'Instantly credits +300 ✦ to your cross-device Sanctuary wallet',
      'Redeem directly for 2–3 full Decision/Bond Dossiers or 60 deep Daimon chat turns',
      'Stackable with referral & daily check-in credits anytime',
    ],
    bulletsZh: [
      '即刻向你的聖殿跨設備金庫充入 +300 ✦ 靈犀積分（永久不過期）',
      '可 0 元直兌 2–3 份合盤／重大抉擇專卷，或支持 60 輪守護靈深度追問',
      '可與每日簽到、邀請好友獲得的免費積分自由疊加使用',
    ],
  },
  'credits-800': {
    sku: 'credits-800',
    badgeEn: 'BEST VALUE VAULT · +25% BONUS',
    badgeZh: '超值金庫 · 加贈 25% 額度',
    titleEn: '800 Daimon Credits Vault',
    titleZh: '800 ✦ 宗師靈犀積分金庫',
    price: '$16.99',
    periodEn: 'One-time top-up · Never expires',
    periodZh: '一次性儲值 · 永久有效不過期',
    bulletsEn: [
      'Instantly credits +800 ✦ to your cross-device Sanctuary wallet',
      'Enough to unlock all 5 core Dossiers or fuel 160 deep Daimon chat turns',
      'Never expires — ideal for non-subscription sovereign access',
    ],
    bulletsZh: [
      '即刻充入 +800 ✦ 靈犀積分，單價比單次微購立省逾 35%',
      '足以全額兌換全站 5 大核心專卷，或支持 160 輪守護靈深度推演',
      '無自動續費壓力，積分永久保存在你的跨端主權帳戶中',
    ],
  },
  'chat-pack': {
    sku: 'chat-pack',
    badgeEn: 'ONE-TIME SESSION PASS',
    badgeZh: '單次對話微購包',
    titleEn: 'Daimon Deep Dialogue Pack',
    titleZh: '守護靈深度追問暢聊包',
    price: '$4.99',
    periodEn: 'One-time unlock · 30 deep turns',
    periodZh: '一次性買斷 · 解鎖 30 輪深度追問',
    bulletsEn: [
      'Continue your live East × West Daimon thread without daily turn caps',
      'Full access to both Sanctuary and 2 AM Uncut Mirror voice modes',
      'Context-aware memory across your Natal Chart, Blind Test, and Check-Ins',
    ],
    bulletsZh: [
      '即刻接續剛才的守護靈對話，解鎖 30 輪無限制深度追問',
      '自由切換「溫潤庇護」與「真話手術刀」雙語氣模式',
      '完整調用你的真太陽時本命盤、盲測印證與每日打卡記憶',
    ],
  },
  'vow-atelier': {
    sku: 'vow-atelier',
    badgeEn: 'VOW SANCTUARY PASS',
    badgeZh: '心願聖殿並行通行證',
    titleEn: 'Multi-Vow Parallel Sanctuary & Evolving Echoes',
    titleZh: '心願聖殿多願並行與流日演進迴響',
    price: '$3.99',
    periodEn: 'One-time unlock · Up to 5 parallel vows (or 60 ✦)',
    periodZh: '一次性解鎖 · 支援 5 願並行與流日演進夜聽（或 60 ✦ 直兌）',
    bulletsEn: [
      'Hold up to 5 active vows simultaneously across Career, Love, Wealth & Home',
      'Refresh bespoke Future-Self audio echoes as Solar Terms and Luck Pillars shift',
      'Unlimited high-DPI 3:4 Obsidian-Gold Vow Talisman exports',
    ],
    bulletsZh: [
      '同時開啟最多 5 樁並行心願（覆蓋事業、羈絆、財富、居所、身心）',
      '隨節氣與流日推進無限次刷新守護靈未來迴響夜聽劇本',
      '無限導出 3:4 博物館級黑曜金心願靈符卡',
    ],
  },
  'bond-deep': {
    sku: 'bond-deep',
    badgeEn: 'ONE-TIME MICRO-UNLOCK',
    badgeZh: '單次微購解鎖',
    titleEn: 'Dual-Chart Bond & Timing Deep Dossier',
    titleZh: '雙人合盤與十年大運同頻深解',
    price: '$3.99',
    periodEn: 'One-time unlock · Instant access',
    periodZh: '一次性買斷 · 即刻解鎖全卷',
    bulletsEn: [
      'Full 2 AM faultline & de-escalation repair script for your two charts',
      '10-Year Luck × Annual timing synchronization curve across all 4 modes',
      'High-resolution 3:4 Dual-Soul card export without watermark locks',
    ],
    bulletsZh: [
      '完整揭曉雙方凌晨兩點暗面雷區與冷戰破局對話腳本',
      '解鎖兩人十年大運 × 流年同頻曲線與關鍵進退窗口',
      '支援無鎖導出高奢 3:4 雙人靈魂羈絆海報',
    ],
  },
  'relationship-crossroads': {
    sku: 'relationship-crossroads',
    badgeEn: 'ONE-TIME DOSSIER',
    badgeZh: '單次決斷專卷',
    titleEn: 'Stay-or-Go Relationship Crossroads Dossier',
    titleZh: '這段關係該進該退 · 深度決斷專卷',
    price: '$4.99',
    periodEn: 'One-time unlock · Instant access',
    periodZh: '一次性買斷 · 即刻解鎖',
    bulletsEn: [
      'Attachment vs. timing mismatch diagnosis anchored in True Solar pillars',
      'Concrete 30-day behavioral litmus test before staying or walking away',
      'Bespoke AI strategic verdict tailored to your exact situation',
    ],
    bulletsZh: [
      '精準拆解「性格不合」還是「大運時鐘暫時錯位」',
      '給出未來 30 天可驗證的留守修補或止損退場觀察指標',
      '針對你輸入的真實處境生成專屬決斷判詞',
    ],
  },
  'annual-pivot': {
    sku: 'annual-pivot',
    badgeEn: 'ONE-TIME DOSSIER',
    badgeZh: '流年轉折專刊',
    titleEn: 'Decade & Annual Turning-Point Decode',
    titleZh: '流年大運關鍵轉折點全息解碼',
    price: '$5.99',
    periodEn: 'One-time unlock · Instant access',
    periodZh: '一次性買斷 · 即刻解鎖',
    bulletsEn: [
      'Month-by-month acceleration vs. conservation calendar for the next 12 months',
      'East Four Pillars clash/combination triggers braided with Western transits',
      'Actionable thresholds for career, capital, and relational commitments',
    ],
    bulletsZh: [
      '未來 12 個月逐月攻守日曆：明確標出蓄力期與出擊窗口',
      '四柱歲運刑沖合會 × 西盤行運相位交叉印證',
      '事業、財務與重要關係的關鍵止損與加碼節點',
    ],
  },
  'career-pivot': {
    sku: 'career-pivot',
    badgeEn: 'EXECUTIVE TIMING DOSSIER',
    badgeZh: '現實重大抉擇專案',
    titleEn: 'Offer, Career Jump & Venture Timing Dossier',
    titleZh: 'Offer／跳槽／創業擇時深度專案報告',
    price: '$6.99',
    periodEn: 'One-time unlock · Instant access',
    periodZh: '一次性買斷 · 即刻解鎖',
    bulletsEn: [
      'Momentum score, prime strike months, and structural blind-spot audit',
      'Negotiation leverage & downside protection tailored to your dilemma',
      'Full Career + Relationship + Period-9 Spatial Studio unlock',
    ],
    bulletsZh: [
      '個人破局動能評分、最佳拍板月份與結構性風險盲區',
      '針對你面臨的真實 Offer 或創業分岔口給出談判籌碼與底線',
      '同步解鎖重大抉擇專案台完整深度判詞',
    ],
  },
  'naming-atelier': {
    sku: 'naming-atelier',
    badgeEn: 'BESPOKE ATELIER',
    badgeZh: '喜用神雙語賜名館',
    titleEn: 'Favorable-Element Bilingual Naming Atelier',
    titleZh: '喜用神中英雙語賜名館全案',
    price: '$8.99',
    periodEn: 'One-time unlock · 8 curated candidates',
    periodZh: '一次性買斷 · 8 組典藏方案',
    bulletsEn: [
      'Balanced strictly against your True Solar natal elemental deficiency',
      'Classical poetic Chinese names, executive English names, or Period-9 brand names',
      'Phonetic cadence, stroke harmony, and cultural resonance breakdown',
    ],
    bulletsZh: [
      '嚴格按真太陽時本命盤喜用神補益五行失衡',
      '涵蓋新生兒雅名、高管英文名與九運品牌命名三大場景',
      '附完整字義出處、音律平仄與氣場契合度解析',
    ],
  },
  'sanctuary-month': {
    sku: 'sanctuary-month',
    badgeEn: 'SANCTUARY MEMBERSHIP',
    badgeZh: '聖殿月度會員',
    titleEn: 'Daimon Sanctuary · Monthly',
    titleZh: 'Daimon 聖殿會員 · 月度陪伴',
    price: '$7.99',
    periodEn: 'per month · Cancel anytime in 1 tap',
    periodZh: '每月自動續訂 · 隨時一鍵取消',
    isSub: true,
    bulletsEn: [
      'Unlimited deep East × West Daimon conversations (Sanctuary & Uncut modes)',
      'All Dual-Bond synastry reports, 80-year timeline details & Decision Dossiers included',
      'Daily 12-Shichen personal timing alerts & closed-loop check-in memory',
    ],
    bulletsZh: [
      '無限次守護靈深度推演對話（自由切換溫潤陪伴／不留情面真話模式）',
      '全站雙人合盤深解、80 年大運流月細節與重大抉擇專案全部免費暢享',
      '每日十二時辰氣機提醒與個人應驗記憶庫持續進化',
    ],
  },
  'sanctuary-year': {
    sku: 'sanctuary-year',
    badgeEn: 'MOST CHOSEN · SAVE 37%',
    badgeZh: '最高留存首選 · 立省 37%',
    titleEn: 'Daimon Sanctuary · Annual Pass',
    titleZh: 'Daimon 聖殿年卡 · 全年擇時陪伴',
    price: '$59.99',
    periodEn: 'per year ($4.99/mo) · Cancel anytime',
    periodZh: '每年（折合 $4.99/月）· 隨時可取消',
    isSub: true,
    bulletsEn: [
      'Everything in Monthly: unlimited Daimon conversations & every Dossier unlocked',
      'Full 80-year Decade Luck × Annual × Monthly timing scrubber & blind-test memory',
      'Unlimited Dual-Chart Bond synastry + Bilingual Naming Atelier included',
    ],
    bulletsZh: [
      '包含月卡全部權益：無限次深度推演 + 全站所有單次專卷全部解鎖',
      '完整開放十年大運 × 流年流月交互時間軸與長期應驗記憶反哺',
      '雙人合盤全關係模式與喜用神雙語賜名館全年無限使用',
    ],
  },
};

export const OFFER_ALIASES: Record<string, string> = {
  'unlock-bond-synastry': 'bond-deep',
  'report-relationship': 'bond-deep',
  'unlock-turning-point': 'annual-pivot',
  'report-annual': 'annual-pivot',
  trial: 'annual-pivot',
  'unlock-decision-dossier': 'career-pivot',
  deep: 'career-pivot',
  timing: 'career-pivot',
  'unlock-bilingual-naming': 'naming-atelier',
  naming: 'naming-atelier',
  pro: 'sanctuary-month',
  'member-month': 'sanctuary-month',
  chat: 'sanctuary-month',
  master: 'sanctuary-year',
  'member-year': 'sanctuary-year',
};
