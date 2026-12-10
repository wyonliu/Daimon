export interface CompassDirectionGuide {
  slug: string;
  directionZh: string;
  directionEn: string;
  trigramZh: string;
  trigramEn: string;
  elementZh: string;
  roleBadgeZh: string;
  roleBadgeEn: string;
  titleZh: string;
  titleEn: string;
  seoDescription: string;
  period9RoleZh: string;
  period9RoleEn: string;
  setupZh: string;
  setupEn: string;
  avoidZh: string;
  avoidEn: string;
  recommendedSku: 'annual-pivot' | 'career-pivot' | 'sanctuary-year';
  promoPrice: string;
}

export const COMPASS_DIRECTION_GUIDES: CompassDirectionGuide[] = [
  {
    slug: 'south',
    directionZh: '正南方',
    directionEn: 'South (Li Palace)',
    trigramZh: '離卦 · 九紫當旺',
    trigramEn: 'Li Trigram · Period-9 Sovereign',
    elementZh: '旺火名譽與核心曝光位',
    roleBadgeZh: '九運第一當旺位',
    roleBadgeEn: 'Period-9 Prime Fame & Visibility',
    titleZh: '九紫離火運「正南方」全解：2026–2027 如何佈置名譽、品牌與高溢價客源位？',
    titleEn: 'Period-9 Feng Shui South (Li Palace): Visibility, Brand & 2026–2027 Setup Guide',
    seoDescription:
      'Master the South (Li Palace · 正南方) in Period 9 (2024–2043): the prime visibility, personal brand, and executive recognition sector for desks and living rooms.',
    period9RoleZh:
      '2024–2043 九紫離火運以正南方「離宮」為當運主場，主管個人品牌聲望、AI 與內容傳播力、作品被高層或市場看見的速度。',
    period9RoleEn:
      'In Period 9 (2024–2043), the South (Li Palace) is the ruling headquarters—governing reputation, media reach, executive visibility, and creative recognition.',
    setupZh:
      '保持正南方明亮、整潔、開闊，放置常綠闊葉植物（木生火）或暖光護眼檯燈；創作者與創辦人可把鏡頭背景或作品展示架設在客廳／書房正南。',
    setupEn:
      'Keep the South bright, uncluttered, and elevated with warm lighting or healthy leafy plants (Wood feeding Fire)—ideal for a studio backdrop or trophy shelf.',
    avoidZh:
      '切忌在正南堆放大型魚缸、陰濕雜物或雜亂電線（水火相激），否則易引發口舌是非、睡眠淺或專案雷聲大雨點小。',
    avoidEn:
      'Avoid placing large water features, damp clutter, or tangled cords in the South—Water clashing with Fire triggers burnout, gossip, or stalled launches.',
    recommendedSku: 'annual-pivot',
    promoPrice: '$4.79',
  },
  {
    slug: 'north',
    directionZh: '正北方',
    directionEn: 'North (Kan Palace)',
    trigramZh: '坎卦 · 零神旺財',
    trigramEn: 'Kan Trigram · Period-9 Direct Wealth',
    elementZh: '九運第一現金流與進財位',
    roleBadgeZh: '九運正牌財位',
    roleBadgeEn: 'Period-9 Cash-Flow Sector',
    titleZh: '九紫離火運「正北方」零神財位全解：為何未來二十年見水最旺現金流？',
    titleEn: 'Period-9 Feng Shui North (Kan Palace): The Direct Cash-Flow & Wealth Sector',
    seoDescription:
      'Activate the North (Kan Palace · 正北方) in Period 9 (2024–2043): why the Ling Shen water sector governs recurring cash flow, inbound leads, and business liquidity.',
    period9RoleZh:
      '玄空九運「正神在南、零神在北」，正北方是未來二十年最核心的「催財流動位」，直接影響現金流週轉、詢單轉化與副業變現。',
    period9RoleEn:
      'By Xuan Kong Period-9 rules, North is the Zero-Spirit (Ling Shen) wealth sector—the strongest zone for liquidity, recurring cash flow, and inbound deals.',
    setupZh:
      '若客廳或辦公室正北有開闊窗景、潔淨動線、霧化加濕器或低調水景（水色清澈安靜），最利財氣流通；書桌面向正北亦利冷靜做財務決策。',
    setupEn:
      'Keep the North open with clean circulation, a quiet humidifier, or clear moving water; facing North while reviewing finances sharpens calm commercial judgment.',
    avoidZh:
      '忌諱把正北方封死堆成儲藏雜物間，或放置枯萎植物與過多厚重紅紫色塊，以免阻斷流動性。',
    avoidEn:
      'Never turn the North into a dead storage closet or leave wilted plants there—stagnation here slows invoice collection and deal velocity.',
    recommendedSku: 'career-pivot',
    promoPrice: '$5.59',
  },
  {
    slug: 'southwest',
    directionZh: '西南方',
    directionEn: 'Southwest (Kun Palace)',
    trigramZh: '坤卦 · 催官與女性主導',
    trigramEn: 'Kun Trigram · Partnerships & Matriarchal Wealth',
    elementZh: '厚土承載、置業與長期盟友位',
    roleBadgeZh: '九運資產與合夥位',
    roleBadgeEn: 'Assets & Alliances',
    titleZh: '九紫離火運「西南方」全解：置業守財、高階合夥與長期關係穩定錨',
    titleEn: 'Period-9 Feng Shui Southwest (Kun Palace): Real Estate, Alliances & Stability',
    seoDescription:
      'Optimize the Southwest (Kun Palace · 西南方) in Period 9: supporting long-term real estate value, co-founder trust, and calm partnership dynamics.',
    period9RoleZh:
      '九運火生坤土，西南方承接離火餘威，主導不動產保值、女性領導力、核心團隊穩定度與長期伴侶的安全感。',
    period9RoleEn:
      'Period-9 Fire continuously feeds Kun Earth—making the Southwest a durable anchor for real estate equity, senior partnerships, and household calm.',
    setupZh:
      '宜佈置成溫潤雅緻的會客區或主臥休憩角，選用陶瓷、原石、米白／暖陶色軟裝，強化「留得住財與人」的承載氣場。',
    setupEn:
      'Style the Southwest with warm ceramics, natural stone, and cream or terracotta tones to reinforce long-term retention and grounded dialogue.',
    avoidZh:
      '忌放尖銳金屬雕塑、大型電器噪音源或長期堆積未拆快遞紙箱，避免團隊內耗與伴侶瑣事爭執。',
    avoidEn:
      'Avoid sharp metallic clutter, noisy appliances, or stacked shipping boxes that introduce unnecessary friction into close partnerships.',
    recommendedSku: 'annual-pivot',
    promoPrice: '$4.79',
  },
  {
    slug: 'southeast',
    directionZh: '東南方',
    directionEn: 'Southeast (Xun Palace)',
    trigramZh: '巽卦 · 文昌與遠期生氣',
    trigramEn: 'Xun Trigram · Strategy & Distant Wealth',
    elementZh: '靈動巽木、文昌寫作與出海流量位',
    roleBadgeZh: '文昌與內容增長位',
    roleBadgeEn: 'Study & Organic Growth',
    titleZh: '九紫離火運「東南方」文昌增長位全解：書房工位如何擺出高產靈感與自然流量？',
    titleEn: 'Period-9 Feng Shui Southeast (Xun Palace): Deep Work, Writing & Organic Reach',
    seoDescription:
      'Arrange your Southeast (Xun Palace · 東南方) desk or study in Period 9: harnessing Wood energy for writing, SEO, research, exams, and overseas reach.',
    period9RoleZh:
      '東南巽宮屬木，正是九運離火的「源頭燃料」（木生火），主導深度寫作、產品架構、演算法與自然搜索口碑的持續滾雪球。',
    period9RoleEn:
      'Southeast Wood acts as the direct fuel for Period-9 Fire—powering deep writing, product architecture, academic exams, and compounding organic reach.',
    setupZh:
      '極適合擺放書桌、書櫃、四支水培富貴竹或清雅香薰，保持桌面只留當前正在推進的核心專案文件。',
    setupEn:
      'An ideal zone for your desk, library, or clean botanicals—keep the surface clear of old drafts so new ideas move cleanly into published output.',
    avoidZh:
      '忌放置過多白色反光金屬架或堆積過期廢紙，以免金剋木打斷專注力。',
    avoidEn:
      'Avoid heavy metallic clutter or piles of obsolete paperwork that cut off creative focus.',
    recommendedSku: 'career-pivot',
    promoPrice: '$5.59',
  },
  {
    slug: 'east',
    directionZh: '正東方',
    directionEn: 'East (Zhen Palace)',
    trigramZh: '震卦 · 破冰啟動位',
    trigramEn: 'Zhen Trigram · Launch & Breakthrough',
    elementZh: '雷霆陽木、0-1 項目啟動與長子位',
    roleBadgeZh: '項目破冰與執行位',
    roleBadgeEn: 'Launch & Momentum',
    titleZh: '九紫離火運「正東方」全解：新專案破冰、健康活力與執行推進指南',
    titleEn: 'Period-9 Feng Shui East (Zhen Palace): Launching New Ventures & Vitality',
    seoDescription:
      'Use the East (Zhen Palace · 正東方) in Period 9: igniting stalled projects, morning vitality, and decisive 0-to-1 execution.',
    period9RoleZh:
      '正東震宮代表日出與破土而出的陽木動能，為九運離火源源不斷輸送執行力，適合需要快速破冰的新業務與體能修復。',
    period9RoleEn:
      'East represents dawn and upward Wood momentum—supplying fresh execution energy to break inertia on new launches and physical vitality.',
    setupZh:
      '讓清晨自然光透入正東，可置放挺拔綠植、晨間運動器具或白板路線圖，激活每日啟動節奏。',
    setupEn:
      'Welcome morning light into the East with tall greenery, a clean project roadmap, or your morning training gear.',
    avoidZh:
      '忌將破損電器、閒置利器或厚重深灰雜櫃堵在正東，容易讓人拖延、提不起勁。',
    avoidEn:
      'Clear broken electronics, sharp clutter, or heavy dark cabinets from the East to prevent chronic procrastination.',
    recommendedSku: 'career-pivot',
    promoPrice: '$5.59',
  },
  {
    slug: 'northeast',
    directionZh: '東北方',
    directionEn: 'Northeast (Gen Palace)',
    trigramZh: '艮卦 · 八運退氣轉沉澱',
    trigramEn: 'Gen Trigram · Stillness & Deep Mastery',
    elementZh: '山岳靜土、專注沉澱與冥想位',
    roleBadgeZh: '靜心沉澱與護盤位',
    roleBadgeEn: 'Stillness & Consolidation',
    titleZh: '九紫離火運「東北方」全解：告別八運後，東北方位該如何轉型為高質沉澱角？',
    titleEn: 'Period-9 Feng Shui Northeast (Gen Palace): Repurposing the Past Decade’s Anchor',
    seoDescription:
      'Rebalance the Northeast (Gen Palace · 東北方) as Period 8 transitions to Period 9: turning it into a quiet sanctuary for research, sleep, and risk control.',
    period9RoleZh:
      '東北艮宮是過去二十年（2004–2023 八運）的主角，進入九運後轉為退氣靜土——不再適合大開大合冒進，但仍是極佳的閱讀、冥想與底層研究角。',
    period9RoleEn:
      'Northeast ruled Period 8 (2004–2023) and now shifts into quiet Earth—better suited for deep research, meditation, and risk consolidation than aggressive expansion.',
    setupZh:
      '維持簡約安靜、低飽和度原木或石材配色，用來存放核心資料或作為睡前斷網閱讀區。',
    setupEn:
      'Keep it minimal, quiet, and grounded with natural wood or stone—ideal for offline reading and strategic reflection.',
    avoidZh:
      '忌在此方位頻繁動土裝修或擺放閃爍霓虹與高分貝音響，以免擾動靜氣。',
    avoidEn:
      'Avoid disruptive construction noise, flashing lights, or high-decibel speakers in this stillness zone.',
    recommendedSku: 'annual-pivot',
    promoPrice: '$4.79',
  },
  {
    slug: 'west',
    directionZh: '正西方',
    directionEn: 'West (Dui Palace)',
    trigramZh: '兌卦 · 談判口才與收割',
    trigramEn: 'Dui Trigram · Negotiation & Harvest',
    elementZh: '悅澤陰金、簽約成交與人際魅力位',
    roleBadgeZh: '談判成交與審美位',
    roleBadgeEn: 'Deals & Expression',
    titleZh: '九紫離火運「正西方」全解：火煉真金下，如何把溝通魅力轉化成簽約溢價？',
    titleEn: 'Period-9 Feng Shui West (Dui Palace): Persuasion, Closing & Aesthetic Polish',
    seoDescription:
      'Balance the West (Dui Palace · 正西方) in Period 9: using Earth elements to bridge Fire and Metal for smoother negotiations, sales closing, and vocal charm.',
    period9RoleZh:
      '正西兌宮屬金，主管表達感染力、商務談判與高客單成交；九運火旺易剋金，需要「以土通關」讓火煉真金而不傷口舌。',
    period9RoleEn:
      'West Metal governs persuasion, client charm, and closing deals; because Period-9 Fire challenges Metal, bridging with Earth keeps negotiations crisp and lucrative.',
    setupZh:
      '用暖灰、沙色地毯、陶藝擺件或圓潤金屬燈具調和，極適合安排線上演示、客戶訪談或談判會議。',
    setupEn:
      'Bridge Fire and Metal with sand tones, ceramics, or softly rounded metallic accents—creating a poised setting for client calls and closing talks.',
    avoidZh:
      '忌在正西擺放過多刺眼正紅裝飾、蠟燭或外露尖銳鐵架，避免談判火藥味過重。',
    avoidEn:
      'Avoid excessive bright red decor, open flames, or sharp metal racks that escalate verbal tension.',
    recommendedSku: 'career-pivot',
    promoPrice: '$5.59',
  },
  {
    slug: 'northwest',
    directionZh: '西北方',
    directionEn: 'Northwest (Qian Palace)',
    trigramZh: '乾卦 · 貴人與掌舵權柄',
    trigramEn: 'Qian Trigram · Mentors & Executive Authority',
    elementZh: '天行健金、決策者與貴人背書位',
    roleBadgeZh: '貴人背書與決策位',
    roleBadgeEn: 'Mentors & Authority',
    titleZh: '九紫離火運「西北方」乾宮全解：創辦人與管理者如何在九運守住貴人與決策權？',
    titleEn: 'Period-9 Feng Shui Northwest (Qian Palace): Protecting Authority & Senior Mentors',
    seoDescription:
      'Protect the Northwest (Qian Palace · 西北方) in Period 9: essential guidance for founders, executives, and decision-makers to keep mentor backing strong.',
    period9RoleZh:
      '西北乾宮象徵掌舵者、投資人與關鍵貴人背書；九運離火剋乾金，創辦人與高管最需要維護好西北方的整潔與土金通關，避免決策疲勞與核心貴人流失。',
    period9RoleEn:
      'Northwest (Qian) represents leadership, investors, and senior mentors; since Period-9 Fire tests Qian Metal, maintaining an orderly Earth-bridged Northwest protects executive stamina.',
    setupZh:
      '保持西北方方正潔淨、無異味，可置放黃水晶、天然玉石或質感深米色擺件（火生土、土生金）化剋為生。',
    setupEn:
      'Keep the Northwest spotless and balanced with natural stone, jade, or warm beige accents (Earth bridging Fire to Metal) to steady leadership clarity.',
    avoidZh:
      '切忌在西北方堆放垃圾桶、紅色熱源電器或長期漏水，否則最容易影響核心決策判斷與合作信任。',
    avoidEn:
      'Never place trash bins, intense heat appliances, or leaking fixtures in the Northwest—it directly erodes decision clarity and senior trust.',
    recommendedSku: 'sanctuary-year',
    promoPrice: '$47.99',
  },
];

export function getCompassDirectionGuideBySlug(slug: string): CompassDirectionGuide | undefined {
  return COMPASS_DIRECTION_GUIDES.find((d) => d.slug === slug);
}
