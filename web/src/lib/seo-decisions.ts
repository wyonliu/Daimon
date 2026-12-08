export interface DecisionCrossroadsDossier {
  slug: string;
  sku: 'career-pivot' | 'relationship-crossroads' | 'bond-deep' | 'annual-pivot' | 'naming-atelier';
  priceUsd: string;
  promoPriceUsd: string;
  appHref: string;
  categoryEn: string;
  categoryZh: string;
  titleEn: string;
  titleZh: string;
  seoDescription: string;
  hookEn: string;
  hookZh: string;
  westernWhoEn: string;
  westernWhoZh: string;
  easternWhenEn: string;
  easternWhenZh: string;
  greenSignals: Array<{ en: string; zh: string }>;
  redFlags: Array<{ en: string; zh: string }>;
  faq: Array<{ qEn: string; qZh: string; aEn: string; aZh: string }>;
}

export const DECISION_CROSSROADS: DecisionCrossroadsDossier[] = [
  {
    slug: 'stay-or-leave-job-2027',
    sku: 'career-pivot',
    priceUsd: '$6.99',
    promoPriceUsd: '$5.59',
    appHref: '/decisions?tab=career',
    categoryEn: 'CAREER & OFFER TIMING',
    categoryZh: '跳槽與 Offer 擇時',
    titleEn: 'Should You Leave Your Job in 2026–2027? East × West Career Pivot Timing',
    titleZh: '2026–2027 該不該跳槽換工作？西盤天賦 × 東盤官殺流年擇時指南',
    seoDescription:
      'Deciding whether to stay, negotiate, or jump ship in 2026–2027? Combine Western Midheaven transits with Eastern BaZi Seven Killings & Official stars to time your career move.',
    hookEn: 'Leaving six months too early burns your leverage; staying six months too late drains your Qi.',
    hookZh: '早走半年容易把籌碼燒乾，晚走半年則會把自己的心氣耗盡。',
    westernWhoEn:
      'Your Western Midheaven (MC), Saturn house, and 10th-house ruler define the kind of authority and autonomy you actually thrive under—whether corporate leadership, independent advisory, or creative direction.',
    westernWhoZh:
      '西方本命星盤的天頂（MC）、土星落宮與十宮主星，決定你天生適合在哪種權力結構裡綻放——是體系內掌舵、獨立顧問，還是創意主導。',
    easternWhenEn:
      'In Eastern Four Pillars, career breakthroughs hinge on whether the 2026 Bing-Wu and 2027 Ding-Wei Fire pillars activate your Favorable Official/Authority star (Zheng Guan / Qi Sha) or clash your Month Pillar (Career Palace).',
    easternWhenZh:
      '在東方八字大運中，跳槽成敗取決於 2026 丙午與 2027 丁未雙火流年，是引動了你的喜用官殺（升遷掌權），還是直接沖克了代表事業宮的月柱。',
    greenSignals: [
      {
        en: 'Your 2027 Ding-Wei year brings Favorable Resource (Yin) or Output (Shi-Shang) that feeds your Day Master without overheating.',
        zh: '2027 丁未流年為命局帶來喜用印星或食傷，能在不燥熱的前提下放大你的專業聲量與話語權。',
      },
      {
        en: 'Jupiter or Uranus forms a supportive trine/conjunction to your Western Midheaven while your Eastern Luck Pillar enters an ascending decade.',
        zh: '西盤木星或天王星與天頂成吉相，同時東盤大運正處於換運上行期，跨界或升維成功率極高。',
      },
      {
        en: 'An inbound offer arrives during a Water or Metal solar month (Aug–Jan) that cools excessive Fire in your chart.',
        zh: '關鍵 Offer 落在申酉金月或亥子水月（8月至次年1月），能有效調候流年燥火，談薪籌碼更穩。',
      },
    ],
    redFlags: [
      {
        en: 'Impulsive resignation during a Month-Pillar Clash (Chong) without a signed contract in hand.',
        zh: '在月柱受沖之年憑一時情緒裸辭，手中卻沒有已經落袋的書面 Offer。',
      },
      {
        en: 'Jumping solely for a 10% title bump into a volatile team when your Rob Wealth (Jie Cai) star is unchecked.',
        zh: '比劫奪財流年裡，僅為微薄漲薪就跳進架構動盪的新團隊，極易背鍋或遭遇內部傾軋。',
      },
    ],
    faq: [
      {
        qEn: 'Can BaZi tell me the best month to sign a new job offer?',
        qZh: '八字擇時真的能鎖定最適合簽約入職的月份嗎？',
        aEn: 'Yes. By overlaying the 12 solar-term months onto your True Solar Time natal chart, Daimon identifies which months strengthen your Favorable Element (Yong Shen) for negotiation and contract signing.',
        aZh: '可以。透過將十二節氣流月疊加在你的真太陽時本命盤上，Daimon 能精準標出哪幾個月份最旺你的喜用神，讓談薪與入職順勢而為。',
      },
    ],
  },
  {
    slug: 'relationship-stay-or-breakup',
    sku: 'relationship-crossroads',
    priceUsd: '$4.99',
    promoPriceUsd: '$3.99',
    appHref: '/decisions?tab=relationship',
    categoryEn: 'RELATIONSHIP CROSSROADS',
    categoryZh: '關係去留與冷戰破局',
    titleEn: 'Stay or Let Go? Decoding Relationship Crossroads with East × West Synastry',
    titleZh: '這段關係該堅持還是放手？西盤依戀心理 × 東盤夫妻宮流年破局指南',
    seoDescription:
      'Stuck in a hot-and-cold relationship or quiet burnout? Separate temporary transit friction from structural incompatibility using Western Venus/Moon synastry and Eastern Spouse Palace timing.',
    hookEn: 'Not every painful season means the bond is broken—and not every intense spark is meant to last.',
    hookZh: '不是每一段煎熬期都代表緣分已盡，也不是每一次強烈心動都經得起十年大運考驗。',
    westernWhoEn:
      'Western Venus, Mars, and Moon aspects reveal why you trigger each other’s attachment wounds—explaining anxious-avoidant loops, unspoken expectations, and emotional pacing.',
    westernWhoZh:
      '西盤金星、火星與月亮相位，能一針見血地揭開你們為何反覆踩中彼此的依戀傷口——看清焦慮與迴避的拉扯本質。',
    easternWhenEn:
      'Eastern BaZi inspects whether the tension stems from a single-year Spouse Palace clash (transient weather) or a multi-decade Luck Pillar divergence (structural drift).',
    easternWhenZh:
      '東盤八字則負責區分：眼前的冷戰與撕扯，究竟只是單一年份的夫妻宮逢沖（過境風暴），還是雙方未來十年大運徹底背道而馳（結構性分岔）。',
    greenSignals: [
      {
        en: 'Friction peaks strictly during a single clashing solar year while both charts share complementary Five-Element nutrition.',
        zh: '衝突高度集中在單一沖克流年，但兩人本命五行依然互為喜用、底層彼此滋養，熬過風口即可修復。',
      },
      {
        en: 'Both partners enter supportive Wood or Water months together, opening a natural window for honest repair.',
        zh: '雙方即將同步進入水木調候的流月窗口，是進行深度溝通、重建邊界的黃金時機。',
      },
    ],
    redFlags: [
      {
        en: 'Repeated trust or boundary breaches occurring during calm transit years—indicating character, not timing.',
        zh: '在流年平穩期依然反覆出現越界與消耗，這已無關運勢，而是核心價值觀與人品結構錯位。',
      },
      {
        en: 'One partner’s upcoming 10-year Luck Pillar demands rapid outward expansion while the other contracts into isolation.',
        zh: '一方即將步入大幅向外擴張的十年大運，另一方卻進入深度內縮守成期，步調長期錯頻。',
      },
    ],
    faq: [
      {
        qEn: 'What if I do not know my partner’s exact birth hour?',
        qZh: '如果我不知道對方的準確出生時辰，還能做關係去留診斷嗎？',
        aEn: 'Daimon supports Honest 3-Pillar mode (Year, Month, Day) without faking a 12:00 Noon hour. Your partner’s Day Branch (Spouse Palace) and Day Master still provide high-precision synastry.',
        aZh: '可以。Daimon 支援誠實三柱模式（年、月、日），絕不偽造正午十二點。僅憑對方的日柱夫妻宮與日主五行，即可完成高精準度的關係進退診斷。',
      },
    ],
  },
  {
    slug: 'startup-launch-timing-2027',
    sku: 'career-pivot',
    priceUsd: '$6.99',
    promoPriceUsd: '$5.59',
    appHref: '/decisions?tab=career',
    categoryEn: 'FOUNDER & VENTURE TIMING',
    categoryZh: '創業啟動與融資擇時',
    titleEn: 'When to Launch a Startup or Side Venture in Period 9 (2026–2027)?',
    titleZh: '九紫離火運（2026–2027）適合創業或做副業嗎？創始人擇時與破局指南',
    seoDescription:
      'Timing a company launch, fundraising, or solo business in Period 9? Align your natal Wealth & Output stars with 2026–2027 Fire-peak macro cycles.',
    hookEn: 'Great founders rarely fail from lack of talent; they fail from launching a Water business in a scorching Fire quarter without cash-flow insulation.',
    hookZh: '優秀的創業者很少敗給能力，大多敗給在錯的節氣裡押錯了槓桿節奏。',
    westernWhoEn:
      'Your Western Sun, Mars, and 2nd/8th house axis show whether you build wealth better through solo IP leverage, technical product depth, or capital-backed team scaling.',
    westernWhoZh:
      '西盤太陽、火星與二宮／八宮軸線，揭示你天生更適合靠個人 IP 輕資產變現、硬核產品深耕，還是融資擴張帶團隊。',
    easternWhenEn:
      'Eastern Four Pillars checks whether your chart can hold Direct/Indirect Wealth (Zheng Cai / Pian Cai) during 2026–2027—separating profitable expansion from cash-burn traps.',
    easternWhenZh:
      '東盤八字則直擊核心：你的身強身弱格局在 2026–2027 能否扛得住正偏財，分辨這是「食傷生財的紅利期」，還是「財多身弱的燒錢坑」。',
    greenSignals: [
      {
        en: 'Strong Output-generates-Wealth (Shi-Shang Sheng Cai) flow active in your current 10-year Luck Pillar.',
        zh: '當前十年大運正走「食傷生財」順流，產品創意與市場現金流能形成正向飛輪。',
      },
      {
        en: 'Period 9 Li-Fire macro tailwinds align with AI, media, optics, wellness, aesthetics, or independent digital products.',
        zh: '賽道順應九紫離火大勢（AI、內容美學、身心靈、獨立數位產品），自帶低成本自然流量槓桿。',
      },
    ],
    redFlags: [
      {
        en: 'Taking heavy personal debt during a Rob Wealth (Bi-Jie) year with weak Earth/Metal containment.',
        zh: '在比劫奪財流年盲目加槓桿、壓重資產或無協議口頭合夥，極易引發資金鏈斷裂。',
      },
    ],
    faq: [
      {
        qEn: 'Should I quit my full-time job immediately or build a side venture first?',
        qZh: '我該直接辭職全職創業，還是先保留主業跑通副業？',
        aEn: 'Daimon’s Career & Venture Timing Dossier compares your natal stability against 2026–2027 risk windows, giving a clear Go / Dual-Track / Wait verdict with exact quarterly milestones.',
        aZh: 'Daimon 的創業擇時專案會對比你的本命承壓結構與 2026–2027 風險窗口，給出明確的「全速出擊／雙軌驗證／蓄勢等待」結論與季度節點。',
      },
    ],
  },
  {
    slug: 'cofounder-compatibility-bazi',
    sku: 'bond-deep',
    priceUsd: '$3.99',
    promoPriceUsd: '$3.19',
    appHref: '/bond',
    categoryEn: 'CO-FOUNDER & PARTNER SYNC',
    categoryZh: '合夥人與聯合創始人合盤',
    titleEn: 'Co-Founder Compatibility: Avoiding Equity Fallout with Dual-Chart Timing Sync',
    titleZh: '找合夥人前必看：用東西方雙人合盤避開股權內耗與大運錯頻',
    seoDescription:
      'Evaluating a business partner or co-founder? Run a dual-chart East × West compatibility audit to inspect complementary elements, decision friction, and 10-year Luck Pillar alignment.',
    hookEn: 'Skills can be hired, but complementary Five-Element timing and synchronized 10-year cycles cannot be faked.',
    hookZh: '技能可以花錢招，但互補的五行底氣與同頻的十年大運無法靠簽協議裝出來。',
    westernWhoEn:
      'Western Mercury and Saturn synastry reveals whether two founders debate constructively or talk past each other under fundraising and shipping stress.',
    westernWhoZh:
      '西盤水星與土星合盤，能提前暴露兩人在高壓交付與融資分歧時，是能高效互補，還是會陷入無休止的溝通內耗。',
    easternWhenEn:
      'Eastern BaZi checks whether your partner’s dominant Element supplies your missing Favorable Element (Yong Shen) and whether your 10-year Luck Pillars peak in complementary waves.',
    easternWhenZh:
      '東盤八字檢驗對方最旺的五行是否正好補齊你的喜用神，以及未來十年兩人的大運是否形成「你攻我守」的接力節奏。',
    greenSignals: [
      {
        en: 'Mutual Five-Element rescue: one founder’s excess Fire is grounded by the other’s Earth/Metal execution.',
        zh: '五行互救：一方火旺善於破局造勢，另一方土金厚重擅長落地風控與財務閉環。',
      },
      {
        en: 'Non-overlapping trough years so one partner carries momentum when the other enters a consolidation year.',
        zh: '低谷年份錯峰分佈，當一方流年承壓時，另一方正好走上行運扛起大局。',
      },
    ],
    redFlags: [
      {
        en: 'Both founders share the exact same unchecked Rob Wealth element—creating ego battles over credit and equity.',
        zh: '兩人同屬過旺的比劫忌神格局，早期激情四射，一旦見錢或見名極易爆發股權與主導權之爭。',
      },
    ],
    faq: [
      {
        qEn: 'Does Daimon have a dedicated Co-Founder / Business Partner mode?',
        qZh: 'Daimon 有專門針對商業合夥人的合盤模式嗎？',
        aEn: 'Yes. In /bond, select Business Partner mode to unlock role division, cash-flow risk guardrails, and a 10-year Decade Timing Sync map.',
        aZh: '有。在「合盤」頁面切換至「合夥／共事」模式，即可一鍵解鎖分工定位、資金風控紅線與雙方十年大運同頻曲線。',
      },
    ],
  },
  {
    slug: 'marriage-timing-2026-2027',
    sku: 'annual-pivot',
    priceUsd: '$5.99',
    promoPriceUsd: '$4.79',
    appHref: '/reading',
    categoryEn: 'MARRIAGE & COMMITMENT TIMING',
    categoryZh: '正緣與婚戀節點擇時',
    titleEn: '2026–2027 Marriage & True Love Timing: Reading Red Phoenix & Spouse Palace Cycles',
    titleZh: '2026–2027 紅鸞星動與正緣婚期：八字夫妻宮流年解碼',
    seoDescription:
      'Wondering when genuine partnership or marriage commitment arrives in 2026–2027? Decode Hong Luan (Red Phoenix), Tian Xi, and Spouse Palace activation in your True Solar Time chart.',
    hookEn: 'Real commitment rarely arrives by forcing the calendar; it clicks when your Spouse Palace opens and your Western Venus/Jupiter transits align.',
    hookZh: '真正穩固的親密關係從不靠硬催，而是在夫妻宮被引動、西盤金木流年對齊的那個季節自然落位。',
    westernWhoEn:
      'Western 7th-house ruler, Juno, and Venus transits highlight the emotional archetype you are ready to build a lasting home with.',
    westernWhoZh:
      '西盤七宮主星、婚神星與金星過境，描繪你此刻真正能接住、且願意長久共處的靈魂伴侶畫像。',
    easternWhenEn:
      'Eastern BaZi pinpoints exact years when your Spouse Star enters the chart or forms a Six-Harmony (Liu He) with your Day Branch—distinguishing fleeting Peach Blossom from lasting commitment.',
    easternWhenZh:
      '東盤八字精準鎖定配偶星透出、或流年地支與日支夫妻宮成「六合／三合」的年份，一眼區分短暫爛桃花與可落地成家的正緣。',
    greenSignals: [
      {
        en: 'Day Branch forms Harmony (He) with 2026 Wu or 2027 Wei while Red Phoenix (Hong Luan) or Heavenly Joy (Tian Xi) lights up.',
        zh: '2026 午火或 2027 未土與日支夫妻宮成合，同時引動紅鸞或天喜吉星，戀愛落地與婚約成功率極高。',
      },
    ],
    redFlags: [
      {
        en: 'Mistaking high-adrenaline Peach Blossom friction during a Punishment (Xing) year for long-term domestic compatibility.',
        zh: '在流年刑沖之年把高多巴胺的情緒拉扯誤認為宿命正緣，忽略了日常生活節奏的相容度。',
      },
    ],
    faq: [
      {
        qEn: 'Can I see my next 10 years of relationship & turning-point windows?',
        qZh: '我能一次看清未來十年的正緣與人生關鍵轉折年份嗎？',
        aEn: 'Yes. Daimon’s 80-Year Life Timeline lets you tap any year from 2026 onward to inspect exact Spouse Palace and career activations.',
        aZh: '可以。在 Daimon 的 80 年人生大運時間軸中，輕點任意年份即可即時調閱該年的感情、事業與大運轉折詳解。',
      },
    ],
  },
  {
    slug: 'relocation-fengshui-period-9',
    sku: 'annual-pivot',
    priceUsd: '$5.99',
    promoPriceUsd: '$4.79',
    appHref: '/decisions?tab=fengshui',
    categoryEn: 'RELOCATION & PERIOD-9 COMPASS',
    categoryZh: '跨城遷徙與九紫離火方位',
    titleEn: 'Relocation & Period-9 Direction Guide: Choosing the Right City & Desk Orientation',
    titleZh: '換城市發展還是留守原地？九紫離火運遷徙與工位方位實戰指南',
    seoDescription:
      'Planning a cross-city move, overseas relocation, or home-office reset in Period 9 (2024–2043)? Align your BaZi Favorable Element directions with live Period-9 Li-Fire compass geometry.',
    hookEn: 'Sometimes you are not stuck—you are simply sitting in a geography and compass sector that starves your Favorable Element.',
    hookZh: '很多時候你並不是不夠努力，而是長期身處一個持續消耗你喜用神的地理方位與空間磁場裡。',
    westernWhoEn:
      'Your Western IC (4th house) and 9th house indicate whether deep local roots or cross-border/overseas mobility unlocks your highest creativity and wealth.',
    westernWhoZh:
      '西盤天底（四宮）與九宮格局，揭示你天生更適合深耕本土積累，還是跨城出海才能打開格局與財庫。',
    easternWhenEn:
      'Eastern Five-Element geography maps North (Water), South (Fire), East (Wood), West (Metal), and Center (Earth) directly to your Yong Shen—paired with Period 9 (2024–2043) South-North wealth axes.',
    easternWhenZh:
      '東盤五行方位將北水、南火、東木、西金、中土直接對應你的喜用神，並結合九紫離火二十年大運的南北財氣軸線，精準校準遷徙與書桌朝向。',
    greenSignals: [
      {
        en: 'Moving toward your Favorable Element’s cardinal direction (e.g., coastal North/East for Fire-heavy charts) during a Traveling Horse (Yi Ma) year.',
        zh: '在驛馬星動流年裡，順勢遷往喜用神所對應的方位城市（如火燥命局往北或靠海發展），往往一動生財。',
      },
    ],
    redFlags: [
      {
        en: 'Signing a multi-year lease or mortgage in a clashing Tai Sui sector without checking annual spatial balance.',
        zh: '未核對本命喜用方位與流年太歲氣場，便倉促簽下多年重資產租約或房貸。',
      },
    ],
    faq: [
      {
        qEn: 'How does Daimon’s Period-9 Compass work on mobile?',
        qZh: 'Daimon 手機端的九紫離火方位羅盤怎麼用？',
        aEn: 'Open /decisions?tab=fengshui on your phone to use the real-time gyroscope compass calibrated to your personal Favorable Element and Period-9 Li-Fire wealth sectors.',
        aZh: '在手機打開「決斷 -> 九紫方位」分頁，即可啟用即時陀螺儀羅盤，直接對照你個人的本命喜用神與九紫離火旺位。',
      },
    ],
  },
  {
    slug: 'bilingual-baby-brand-naming',
    sku: 'naming-atelier',
    priceUsd: '$8.99',
    promoPriceUsd: '$7.19',
    appHref: '/decisions?tab=naming',
    categoryEn: 'BILINGUAL NAMING ATELIER',
    categoryZh: '喜用神中英雙語賜名館',
    titleEn: 'Bilingual Naming Atelier: Balancing BaZi Favorable Elements, Wuge Strokes & Global Phonetics',
    titleZh: '如何起一個兼具八字喜用神與高級英文音韻的名字？中英雙語賜名實戰',
    seoDescription:
      'Naming a newborn, personal brand, or startup? Combine True Solar Time BaZi Favorable Elements (Yong Shen), Kangxi Wuge stroke harmonics, and refined English phonetics.',
    hookEn: 'A great modern name should nourish your Five-Element balance in Chinese while sounding effortlessly authoritative in English.',
    hookZh: '一個真正頂級的當代好名，既能在中文五格與喜用神上補益命局，又能在英文語境裡自帶高級質感與記憶點。',
    westernWhoEn:
      'Your Western Ascendant and Sun archetype guide the aesthetic cadence—minimalist, scholarly, bold, or luminous—so the English name matches your lived persona.',
    westernWhoZh:
      '西盤上升點與太陽原型決定名字的氣質底色——克制極簡、溫潤書卷，還是鋒芒畢露，讓英文名與真實靈魂高度統一。',
    easternWhenEn:
      'Eastern BaZi rejects naive "missing element" counting and instead calculates your true Favorable Element (Yong Shen) alongside Kangxi dictionary radicals and San-Cai Wu-Ge harmonics.',
    easternWhenZh:
      '東盤八字摒棄粗暴的「缺什麼補什麼」，而是先精算格局真正的喜用神，再結合康熙字典正體筆畫、三才五格與字義雅韻完成定名。',
    greenSignals: [
      {
        en: 'Radicals and tonal cadence reinforce your Favorable Element without feeling dated or overly esoteric.',
        zh: '字根五行與平仄音律精準補益喜用神，同時兼顧現代審美，絕不老氣或生僻難認。',
      },
    ],
    redFlags: [
      {
        en: 'Blindly adding Water or Gold radicals because a free calculator said "0 Water", even when Water is actually your unfavorable element.',
        zh: '輕信粗糙軟體「缺水補水」的誤導，在命局忌水的情況下硬塞三點水字根，反而越補越失衡。',
      },
    ],
    faq: [
      {
        qEn: 'Does the Naming Atelier work for both newborns and English/Chinese brand names?',
        qZh: '雙語賜名館既支援新生兒起名，也支援個人改名與品牌命名嗎？',
        aEn: 'Yes. You can specify newborn, personal alias, or studio/brand naming inside /decisions?tab=naming and receive curated bilingual proposals with full Five-Element & stroke rationale.',
        aZh: '完全支援。在「決斷 -> 雙語賜名」中選擇新生兒、個人藝名／英文名或品牌命名，即可獲得帶完整喜用神與音韻解析的雙語定製方案。',
      },
    ],
  },
  {
    slug: 'burnout-recovery-timing-2027',
    sku: 'annual-pivot',
    priceUsd: '$5.99',
    promoPriceUsd: '$4.79',
    appHref: '/daily',
    categoryEn: 'ENERGY & BURNOUT RECOVERY',
    categoryZh: '內耗修復與能量節律',
    titleEn: 'Recovering from High-Achiever Burnout: Reading 2026–2027 Fire-Peak Nervous System Cycles',
    titleZh: '高敏與高成就者為何在 2026–2027 特別容易內耗？雙火流年能量修復指南',
    seoDescription:
      'Feeling mysteriously exhausted or overstimulated in 2026–2027? Learn how double-Fire solar years overload Water/Metal charts and how to pace work using daily solar-term rhythms.',
    hookEn: 'Burnout is not a moral failure—it is an uncalibrated mismatch between your natal Water/Wood reserves and a scorching double-Fire macro cycle.',
    hookZh: '深度內耗從來不是你意志力薄弱，而是你本命的水木底氣，撞上了六十年一遇的雙火極燥流年。',
    westernWhoEn:
      'Your Western Moon sign, 6th house, and 12th house reveal what genuinely restores your nervous system—solitude, tactile craft, movement, or structured stillness.',
    westernWhoZh:
      '西盤月亮星座、六宮與十二宮，精準標記什麼方式才能真正讓你的神經系統回血——是獨處靜思、身體律動，還是有邊界的秩序感。',
    easternWhenEn:
      'Eastern BaZi shows exactly which days and solar months overheat your chart (excess Fire) and which Water/Metal hours provide immediate cognitive cooling.',
    easternWhenZh:
      '東盤八字則能按日、按時辰標出哪些節氣會加劇命局燥火，以及何時是最適合斷網休整、重新蓄能的「調候回血窗」。',
    greenSignals: [
      {
        en: 'Scheduling deep creative sprints on your Favorable Element days while deliberately protecting low-Qi clash days for recovery.',
        zh: '把高難度創造與關鍵談判安排在喜用神旺日，在沖克低谷日主動降低社交密度，能量效率立刻翻倍。',
      },
    ],
    redFlags: [
      {
        en: 'Forcing 14-hour grind schedules during consecutive Fire-peak months when your natal Water is already dry.',
        zh: '在本命水氣枯竭的燥熱月份裡硬撐高強度連軸轉，極易引發失眠、焦慮與情緒潰堤。',
      },
    ],
    faq: [
      {
        qEn: 'How can I check my daily high-energy vs. recovery windows?',
        qZh: '我每天要怎麼快速查看今天的旺時與避險休整窗？',
        aEn: 'Open Daimon’s /daily Ritual page every morning for a 0ms personalized daily energy score, auspicious Shichen hours, and a calming grounding prompt.',
        aZh: '每天清晨打開 Daimon「今日」頁面，即可 0 延遲獲取你的專屬流日能量值、今日吉時與低耗能行動節律。',
      },
    ],
  },
];

export function getDecisionCrossroadsBySlug(slug: string): DecisionCrossroadsDossier | undefined {
  return DECISION_CROSSROADS.find((item) => item.slug === slug);
}
