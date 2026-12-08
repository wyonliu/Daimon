export interface TimingGuideEntry {
  slug: string;
  categoryEn: string;
  categoryZh: string;
  titleEn: string;
  titleZh: string;
  summaryEn: string;
  summaryZh: string;
  ctaHref: string;
  ctaLabelEn: string;
  ctaLabelZh: string;
  sections: Array<{
    headingEn: string;
    headingZh: string;
    bodyEn: string;
    bodyZh: string;
  }>;
  faqs: Array<{
    qEn: string;
    qZh: string;
    aEn: string;
    aZh: string;
  }>;
}

export const TIMING_GUIDES: TimingGuideEntry[] = [
  {
    slug: 'true-solar-time-bazi',
    categoryEn: 'ASTRONOMICAL PRECISION · 真太陽時校準',
    categoryZh: '天文精度 · 真太陽時校準',
    titleEn: 'Why Standard Clock Time Breaks Your BaZi Chart (True Solar Time & Honest 3-Pillar Mode)',
    titleZh: '為何用標準時間排八字常錯一柱？真太陽時、早晚子時與誠實三柱模式全解',
    summaryEn:
      'Longitude offset, historical Daylight Saving Time, and the Equation of Time routinely shift solar time by 35–90 minutes—flipping your Hour Pillar or Day Pillar completely.',
    summaryZh:
      '經度偏差、歷史夏令時與均時差經常讓當地太陽時偏移 35 至 90 分鐘——只要跨過兩小時的時辰邊界，整張命盤的時柱甚至日柱都會徹底翻轉。',
    ctaHref: '/',
    ctaLabelEn: 'Calibrate My Exact True Solar Chart Free →',
    ctaLabelZh: '立即免費校準我的真太陽時本命盤 →',
    sections: [
      {
        headingEn: '1. The Hidden 45-Minute Drift in Standard Timezones',
        headingZh: '一、標準時區裡隱藏的 45 分鐘太陽時偏移',
        bodyEn:
          'Modern civil timezones are political rectangles, not solar meridians. Someone born in Chengdu (104°E) on Beijing Time (120°E) is already 64 minutes behind true local sun time—before even adding the Earth’s elliptical Equation of Time (±16 minutes).',
        bodyZh:
          '現代標準時區是行政劃分而非太陽子午線。以成都（東經 104°）為例，單是經度差就比東經 120° 的北京時間慢了 64 分鐘，再疊加地球公轉橢圓軌道造成的均時差（±16 分鐘），極易把原本的巳時誤排成午時。',
      },
      {
        headingEn: '2. Why Daimon Never Fakes 12:00 Noon When Birth Time Is Unknown',
        headingZh: '二、為什麼不知道出生時辰時，絕不能偷填「中午 12:00」',
        bodyEn:
          'Many horoscope apps silently substitute 12:00 Noon (Wu Hour · Fire) when a user leaves birth time blank—corrupting 25% of the natal chart and fabricating false elemental strengths. Daimon switches cleanly to an honest 6-character 3-Pillar mode whenever your birth hour is unknown.',
        bodyZh:
          '許多排盤工具在用戶留空出生時間時，會偷偷預設為中午 12:00（午時強火），這等於直接偽造了 25% 的本命結構。Daimon 堅持「誠實三柱模式」：未知時辰絕不編造時柱干支，只基於確定的年月日時真值推演。',
      },
    ],
    faqs: [
      {
        qEn: 'Does True Solar Time change my Western Sun sign too?',
        qZh: '真太陽時會影響西洋本命星盤嗎？',
        aEn: 'Western planetary longitudes depend on exact UTC instant plus geographic latitude/longitude for the Ascendant and Placidus houses—Daimon computes both simultaneously.',
        aZh: '西洋星盤的上升星座與宮位高度依賴精準 UTC 時刻與出生地經緯度，Daimon 在同一套天文引擎裡同步校準東西雙盤。',
      },
    ],
  },
  {
    slug: 'career-pivot-2026-2027',
    categoryEn: 'CAREER & VENTURE TIMING · 跳槽創業擇時',
    categoryZh: '職涯決斷 · 2026–2027 跳槽創業擇時',
    titleEn: 'Should You Switch Jobs, Negotiate, or Launch a Venture in 2026–2027?',
    titleZh: '2026–2027 丙午丁未雙火年，到底該留守、接新 Offer 還是辭職創業？',
    summaryEn:
      'Western astrology reveals your leadership style; Eastern Ten-God cycles reveal whether 2026–2027 is your strike window for equity and expansion or a consolidation phase.',
    summaryZh:
      '性格測試無法回答「今年動身順不順風」。透過本命十神與未來 6 個月流月動能表，拆解你在丙午丁未雙火年的談判籌碼與換道窗口。',
    ctaHref: '/decisions?tab=career',
    ctaLabelEn: 'Open My 6-Month Career & Offer Timing Studio →',
    ctaLabelZh: '開啟我的未來 6 個月跳槽／Offer 擇時台 →',
    sections: [
      {
        headingEn: '1. Distinguishing Output/Wealth Years from Resource/Consolidation Years',
        headingZh: '一、分辨「食傷／財星出擊年」與「印綬蓄力年」',
        bodyEn:
          'When 2026–2027 Fire activates your Output (Shi-Shang) or Wealth (Cai) channel, market visibility and asymmetric upside favor bold launches and external offers. When Fire activates Resource (Yin) or Rival (Bi-Jie), leverage comes from institutional titles, IP compounding, and strict downside protection.',
        bodyZh:
          '當丙午丁未之火對應你命盤的「食傷」或「財星」時，外部曝光與非對稱紅利大開，適合主動接新 Offer、談股權或啟動新盤；若對應「印星」或「比劫」，則宜借大平台背書、鎖定實權與現金安全墊，忌盲目燒錢擴張。',
      },
      {
        headingEn: '2. Month-by-Month Execution Beats Generic Annual Horoscopes',
        headingZh: '二、逐月流月節奏表，比泛泛的年度運勢更值錢',
        bodyEn:
          'Even in a peak year, two specific months carry Day-Branch clashes where signing rushed contracts backfires. Daimon’s Decision Studio scores your next 6 solar months individually so you pitch on peaks and hold cash during clashes.',
        bodyZh:
          '哪怕在上升大年裡，也有一兩個流月會沖克你的日支或事業宮，貿然簽約極易踩坑。Daimon 重大抉擇台逐月排演未來 6 個月氣機分值，讓你在順風月拍板、在沖克月守界線。',
      },
    ],
    faqs: [
      {
        qEn: 'Can I test two real competing job offers inside Daimon?',
        qZh: '可以把我手裡正在糾結的兩個真實 Offer 輸入進去推演嗎？',
        aEn: 'Yes—inside the Career & Venture Decision Studio you can enter your exact dilemma and receive a bespoke East × West strategic verdict anchored in your current Decade and Monthly pillars.',
        aZh: '可以。在「跳槽／創業擇時專案台」直接輸入你的真實處境（例如大廠留守 vs 新創合夥人），系統會結合你當下大運與流月生成專屬決斷判詞。',
      },
    ],
  },
  {
    slug: 'period-9-li-fire-compass',
    categoryEn: 'PERIOD-9 SPATIAL COMPASS · 離火九運方位',
    categoryZh: '空間擇時 · 離火九運（2024–2043）指南',
    titleEn: 'Period 9 Li Fire Era (2024–2043): Desk Facing, Sleep Sectors & Wealth Orientation',
    titleZh: '離火九運（2024–2043）空間與書桌方位全指南：如何借勢九紫旺位？',
    summaryEn:
      'From 2024 to 2043, classical Xuan Kong enters Period 9 (Li Trigram · Fire). Align your workspace desk and recovery headboard with both Period-9 stars and your personal Favorable Element.',
    summaryZh:
      '2024 至 2043 年正式步入三元九運的「離火九運」。結合你個人的本命喜用神方位與九運星盤，用手機實景陀螺儀校準書桌朝向與安神床頭位。',
    ctaHref: '/decisions?tab=compass',
    ctaLabelEn: 'Launch Live Phone Gyro Period-9 Compass →',
    ctaLabelZh: '開啟手機實景九運空間羅盤 →',
    sections: [
      {
        headingEn: '1. Why Period 9 Rewards Visibility, AI, Aesthetics, and Mental Clarity',
        headingZh: '一、離火九運的核心氣場：洞見、文化、審美與高維心智',
        bodyEn:
          'Unlike Period 8 (Gen Earth, 2004–2023) which rewarded heavy real estate and physical accumulation, Period 9 (Li Fire) accelerates software, creative IP, visual design, personal brands, and spiritual-psychological clarity.',
        bodyZh:
          '相較於八運艮土（2004–2023）紅利集中在重資產與基建，九運離火將未來二十年的勢能推向 AI、精神文化、高奢審美、個人品牌與心智洞察領域。',
      },
      {
        headingEn: '2. Personal Favorable Element × Universal South Peak',
        headingZh: '二、九紫正南旺位 × 個人喜用神方位交叉校準',
        bodyEn:
          'South (180°) holds the universal Period-9 Purple Star peak, while North (0°) anchors the Water-Fire balance. Daimon merges Period-9 Flying Stars with your natal Day Master’s Favorable Element so you don’t overheat a Fire-heavy chart.',
        bodyZh:
          '正南（180°）是九運通用當旺位，但若命盤本身火炎土燥，盲目坐火反而失眠急躁。Daimon 空間羅盤將九運星盤與你個人的喜用神方向加權疊加，直接給出最適合你的書桌與床頭角度。',
      },
    ],
    faqs: [
      {
        qEn: 'Does the Period-9 Compass work directly in mobile Safari?',
        qZh: '手機網頁版可以直接調用陀螺儀測房間朝向嗎？',
        aEn: 'Yes—tap Enable Phone Gyro Compass on /decisions?tab=compass or slide the 0°–359° dial manually to audit any room or desk orientation.',
        aZh: '支援。打開 /decisions?tab=compass 點擊開啟陀螺儀即可實時讀取手機朝向，亦可手動滑動 0°–359° 羅盤刻度勘察任意房間。',
      },
    ],
  },
  {
    slug: 'bazi-vs-western-astrology',
    categoryEn: 'EAST × WEST METHODOLOGY · 東西合參方法論',
    categoryZh: '底層邏輯 · 西方星盤 vs 東方四柱八字',
    titleEn: 'BaZi Four Pillars vs. Western Astrology: Why Combining Both Changes Everything',
    titleZh: '西方星盤 vs 東方八字：為什麼「西盤看你是誰，東盤看何時出擊」才是終極解法？',
    summaryEn:
      'Western natal charts excel at psychological depth and inner archetypes; Eastern Four Pillars excel at deterministic 10-year and annual timing cycles. Here is how Daimon braids both.',
    summaryZh:
      '西洋占星極擅長拆解心理防衛、依戀模式與深層慾望；東方子平八字極擅長鎖定十年大運與流年流月的攻守節拍。拆解 Daimon 的雙盤交叉印證架構。',
    ctaHref: '/',
    ctaLabelEn: 'Generate My Unified East × West Astrolabe →',
    ctaLabelZh: '免費生成我的東西合參全息本命盤 →',
    sections: [
      {
        headingEn: '1. WHO You Are (Western) vs. WHEN to Move (Eastern)',
        headingZh: '一、西盤解構「你是誰」，東盤鎖定「何時進退」',
        bodyEn:
          'A Scorpio Moon / Capricorn Sun explains why you guard your vulnerability behind high standards. Your Eastern 10-Year Decade Pillar explains why 2026–2027 suddenly forces that armor open and presents a rare career leap.',
        bodyZh:
          '月亮天蠍與太陽摩羯能精準描繪你為何習慣用高標準武裝脆弱；而你的東方十年大運與丙午流年，則會精準標出為何偏偏在 2026–2027 這兩年，這層鎧甲會被現實機遇強行撬開。',
      },
      {
        headingEn: '2. Zero Jargon, Two-Signal Verification',
        headingZh: '二、拒絕黑話堆砌，堅持雙盤獨立信號交叉印證',
        bodyEn:
          'Daimon runs deterministic astronomical calculations first (Stage-1 Evidence Graph) before synthesizing plain, contemporary prose—never inventing stems, degrees, or fake certainty.',
        bodyZh:
          'Daimon 採用兩階段架構：第一階段由確定性天文與子平演算法產出《當下氣機證據圖譜》，第二階段再將跨東西方信號翻譯成現代人一秒共鳴的行動洞見。',
      },
    ],
    faqs: [
      {
        qEn: 'Which zodiac system does Daimon use for the Western chart?',
        qZh: 'Daimon 的西洋星盤採用什麼星曆演算法？',
        aEn: 'Daimon uses an 11-body Jean Meeus astronomical ephemeris with live transits and geographic Placidus / Whole Sign house calculation.',
        aZh: '採用 11 天體 Jean Meeus 天文星曆演算法，結合出生地經緯度即時計算本命相位與當下實時行運。',
      },
    ],
  },
  {
    slug: 'bilingual-auspicious-naming',
    categoryEn: 'NAMING ATELIER · 喜用神雙語賜名',
    categoryZh: '賜名美學 · 喜用神雙語賜名指南',
    titleEn: 'How to Choose an Executive English Name, Brand Name, or Chinese Name by Favorable Element',
    titleZh: '喜用神雙語賜名全解：高管英文名、九運創業品牌名與新生兒雅名怎麼選？',
    summaryEn:
      'A name is a daily phonetic anchor. Learn how balancing your True Solar natal elemental deficiency shapes resonant English, classical Chinese, and Period-9 venture names.',
    summaryZh:
      '名字是每天被呼喚數十次的音律與氣場錨點。拆解如何依據真太陽時本命喜用神，挑選兼具國際高級感與五行補益的英文名、九運品牌名與古雅中文名。',
    ctaHref: '/decisions?tab=naming',
    ctaLabelEn: 'Explore My Favorable-Element Naming Atelier →',
    ctaLabelZh: '進入我的喜用神雙語賜名館 →',
    sections: [
      {
        headingEn: '1. Why Counting Missing Elements Alone Is a Rookie Mistake',
        headingZh: '一、最常見的誤區：「缺什麼五行就補什麼」其實常常補錯',
        bodyEn:
          'Classical Zi Ping naming never blindly adds whichever element has zero count—it audits your Day Master’s seasonal strength and identifies the true Favorable Element (Xi Yong Shen) that restores dynamic flow.',
        bodyZh:
          '正統子平取名絕不是機械的「缺金補金、缺木補木」，而是先判別日主在月令中的強弱寒暖，找出真正能讓全盤流通平衡的「喜用神」，否則盲目補忌神反而適得其反。',
      },
      {
        headingEn: '2. Three Modern Scenarios: Executive English, Period-9 Brand & Classical Chinese',
        headingZh: '二、三大現代高頻場景：職場英文名、創業品牌與新生兒命名',
        bodyEn:
          'Whether you are stepping into a global VP role, naming a Period-9 AI or design studio, or choosing a poetic Chinese name, Daimon scores phonetic cadence, cultural depth, and elemental balance together.',
        bodyZh:
          '無論是赴海外履新挑選高管英文名、為新創公司或個人 IP 定名，還是為新生兒甄選古雅中文名，Daimon 均將喜用神五行、平仄音律與當代審美融為一體。',
      },
    ],
    faqs: [
      {
        qEn: 'Can I preview naming candidates before unlocking the full 8-name dossier?',
        qZh: '解鎖賜名館前可以先免費預覽嗎？',
        aEn: 'Yes—Daimon shows your top 2 favorable-element candidates free across Executive English, Brand, and Classical Chinese modes before you choose to unlock all 8.',
        aZh: '可以，三大場景均提供前 2 組喜用神定製方案免費預覽，確認契合後再單次解鎖全部 8 組典藏全案。',
      },
    ],
  },
  {
    slug: 'ten-year-decade-luck-pillars',
    categoryEn: '80-YEAR LIFE TIMELINE · 十年大運時間軸',
    categoryZh: '生命節律 · 80 年大運與流年時間軸',
    titleEn: 'How 10-Year Decade Luck Pillars (Da Yun) Map Your 80-Year Life Trajectory',
    titleZh: '十年大運怎麼看？比星座運勢更精準的人生 80 年攻守時鐘',
    summaryEn:
      'Every ten years your environmental wind shifts. Learn how Decade Luck Pillars interact with Annual Pillars to explain past turning points and pinpoint your next peak window.',
    summaryZh:
      '每十年換一陣大風。看懂大運干支與流年干支如何聯動引動過去的轉折劇震，以及如何在 80 年時間軸上提前鎖定下一個順風破局大運。',
    ctaHref: '/',
    ctaLabelEn: 'Scrub My 80-Year Timeline & Past Blind Test →',
    ctaLabelZh: '開啟我的 80 年大運時間軸與過往盲測 →',
    sections: [
      {
        headingEn: '1. Audit the Past Before Trusting Any Future Forecast',
        headingZh: '一、先驗證過去，再談預測未來：過往三年時光盲測',
        bodyEn:
          'Before offering advice on your future, Daimon runs a 3-card Past Blind Test—highlighting exact past years where your natal chart experienced major branch clashes or Decade transitions so you can judge accuracy against your own memory.',
        bodyZh:
          'Daimon 拒絕空口畫餅：排盤完成後先以「時光盲測三連擊」直接標出你過去三年裡命盤發生劇烈刑沖或交運的真實年份，讓你用自己的記憶先校準系統精度。',
      },
      {
        headingEn: '2. Tap Any Year to Interrogate Strategy Instantly',
        headingZh: '二、80 年可滑動時間軸，點中任意一年直接追問攻守策略',
        bodyEn:
          'Inside your Daimon Atlas, tapping any single year across your 80-year curve opens a 1-tap interrogation button directly connected to your streaming East × West Guardian.',
        bodyZh:
          '在 Daimon 本命圖譜中，手指滑過 80 年大運流年曲線點選任意一年，即可一鍵拉起守護靈深度拆解該年的事業、財富與關係攻守策略。',
      },
    ],
    faqs: [
      {
        qEn: 'Is the 80-Year Decade Luck Timeline free to explore?',
        qZh: '80 年大運與流年時間軸需要付費才能看嗎？',
        aEn: 'Your deterministic True Solar chart, 80-Year Decade Luck scrubber, and 3-Hit Past Blind Test are completely free.',
        aZh: '確定性的真太陽時四柱、80 年大運流年滑動時間軸與過往三年盲測均永久免費開放。',
      },
    ],
  },
];

export function getTimingGuideBySlug(slug: string): TimingGuideEntry | undefined {
  return TIMING_GUIDES.find((g) => g.slug === slug);
}
