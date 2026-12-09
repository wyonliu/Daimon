export interface LuckPillarGuide {
  slug: string;
  hanzi: string;
  pinyin: string;
  english: string;
  phaseBadgeZh: string;
  phaseBadgeEn: string;
  titleZh: string;
  titleEn: string;
  seoDescription: string;
  signalZh: string;
  signalEn: string;
  moveZh: string;
  moveEn: string;
  trapZh: string;
  trapEn: string;
  recommendedSku: 'annual-pivot' | 'career-pivot' | 'relationship-crossroads';
  promoPrice: string;
}

export const LUCK_PILLAR_GUIDES: LuckPillarGuide[] = [
  {
    slug: 'dayun-handover',
    hanzi: '大運換運',
    pinyin: 'Da Yun Handover',
    english: '10-Year Great Luck Pillar Transition (Jiao Yun / Tuo Yun)',
    phaseBadgeZh: '交運脫運前兩年',
    phaseBadgeEn: '2-Year Handover Window',
    titleZh: '大運換運（交運脫運）全解：為什麼換大運前後 18 個月最容易推翻重來？',
    titleEn: 'BaZi 10-Year Luck Pillar Handover (Jiao Yun): Signs, Timing & How to Pivot Cleanly',
    seoDescription:
      'Decode the 18-month BaZi 10-Year Luck Pillar handover (大運交運脫運): why jobs, cities, and relationships reset simultaneously, and how to time your exit.',
    signalZh:
      '進入交運前 12–18 個月，舊大運的慣性開始失靈：你原本做得順手的業務突然增長見頂、長期關係露出底層價值觀分歧，內心反覆出現「換賽道或換城市」的強烈直覺。',
    signalEn:
      '12–18 months before a new 10-year Luck Pillar clicks in, your previous decade’s momentum stalls: once-effortless channels plateau, latent relationship mismatches surface, and an unmistakable urge to relocate or reinvent takes over.',
    moveZh:
      '用真太陽時精算精確到「月份」的交運節點：在脫運最後一年主動收縮低效承諾、留足 6–12 個月現金緩衝，把大動作留到新大運落位後的第一個有利流月啟動。',
    moveEn:
      'Calculate your exact month-level handover using True Solar Time: prune dead-weight commitments in the final year of the outgoing pillar, build a 6–12 month cash buffer, and launch your major move in the first aligned solar month of the incoming decade.',
    trapZh:
      '最忌諱在交運前夕因焦慮「病急亂投醫」，簽下長達三年的鎖定合約或倉促閃婚——新舊能量交替時的衝動決定，往往在新大運穩定後成為最大包袱。',
    trapEn:
      'Avoid signing multi-year lock-in contracts or rushing life commitments out of handover anxiety; impulsive choices made in the turbulence zone often become dead weight once the new decade stabilizes.',
    recommendedSku: 'annual-pivot',
    promoPrice: '$4.79',
  },
  {
    slug: 'suiyun-binglin',
    hanzi: '歲運並臨',
    pinyin: 'Sui Yun Bing Lin',
    english: 'Annual Pillar Identical to 10-Year Luck Pillar',
    phaseBadgeZh: '干支伏吟共振',
    phaseBadgeEn: 'Double-Pillar Resonance',
    titleZh: '歲運並臨一定是凶嗎？2026–2027 丙午丁未歲運並臨真實吉凶判法',
    titleEn: 'Sui Yun Bing Lin (歲運並臨) in BaZi: Myth vs. Real 2026–2027 Turning Point Math',
    seoDescription:
      'Debunking the fear around Sui Yun Bing Lin (歲運並臨): when your annual pillar mirrors your 10-year Luck Pillar, it amplifies your useful god or exposes structural debt.',
    signalZh:
      '「歲運並臨」指流年干支與當前十年大運完全相同（例如丙午大運遇 2026 丙午年、丁未大運遇 2027 丁未年），本質是同一組五行能量被瞬間放大兩倍，絕非一概而論的凶兆。',
    signalEn:
      'Sui Yun Bing Lin occurs when the current year’s stem and branch exactly match your 10-year Luck Pillar (such as Bing-Wu in 2026 or Ding-Wei in 2027). It is a 2× energy amplifier—not an automatic curse.',
    moveZh:
      '先判喜忌：若這組干支正是你的用神（如喜火暖局或喜土納財），該年往往迎來職級跳升、融資或結婚置業的大突破；若為忌神，則主動「以動制靜」——體檢、去槓桿、換環境。',
    moveEn:
      'Audit whether the doubled element helps or overloads your natal balance: when favorable, expect landmark promotions, funding, or marriage; when excessive, discharge the pressure proactively via health checks, deleveraging, and deliberate relocation.',
    trapZh:
      '切忌被江湖口訣嚇到全年躺平或花冤枉錢買符咒，也切忌在忌神並臨之年高槓桿押注單一資產或與核心合夥人情緒硬剛。',
    trapEn:
      'Do not freeze in fear over folk superstitions—nor double down with high leverage or ego battles during an unfavorable resonance year.',
    recommendedSku: 'annual-pivot',
    promoPrice: '$4.79',
  },
  {
    slug: 'tianke-dichong',
    hanzi: '天剋地沖',
    pinyin: 'Tian Ke Di Chong',
    english: 'Heavenly Clash & Earthly Collision (Stem-Branch Overhaul)',
    phaseBadgeZh: '強制換軌洗牌',
    phaseBadgeEn: 'Structural Reset',
    titleZh: '大運天剋地沖全解：當舊秩序被迫清零，如何借勢完成十年級躍遷？',
    titleEn: 'Tian Ke Di Chong (天剋地沖) in BaZi: Turning Forced Disruption into a Decade Leap',
    seoDescription:
      'Understand Tian Ke Di Chong (天剋地沖) in BaZi Luck Pillars: which natal palace is hit (Year, Month, Day, or Hour) determines whether career, marriage, or location resets.',
    signalZh:
      '大運與原局某一柱同時出現天干相剋、地支六沖（例如戊子沖甲午、壬子沖丙午），代表該宮位對應的舊結構已經無法承載下一階段成長，外部環境會推著你拆舊建新。',
    signalEn:
      'When a Luck Pillar clashes both the stem and branch of a natal pillar, that life palace has outgrown its old container—external reorganizations, breakups, or relocations push an overdue reset.',
    moveZh:
      '精準定位被沖宮位：沖月柱主事業賽道與團隊重組、沖日柱主婚姻合作與居住地變動、沖時柱主項目轉型。與其被動裁撤，不如提前 6 個月主動主導換軌。',
    moveEn:
      'Pinpoint the exact impacted palace: Month pillar signals career/team restructuring, Day pillar signals partnership or relocation, and Hour pillar signals product or legacy pivots. Lead the change 6 months early rather than reacting.',
    trapZh:
      '最怕死守已經漏水的舊船，把本該用來重建新基地的精力消耗在反覆拉扯與不甘心上。',
    trapEn:
      'The costliest mistake is clinging to a sinking structure and burning your rebuild energy on resentment instead of launching the next chapter.',
    recommendedSku: 'career-pivot',
    promoPrice: '$5.59',
  },
  {
    slug: 'wealth-breakout',
    hanzi: '財星大運',
    pinyin: 'Wealth Pillar Decade',
    english: 'Direct & Indirect Wealth (Zheng Cai / Pian Cai) 10-Year Luck Pillar',
    phaseBadgeZh: '現金流放大期',
    phaseBadgeEn: 'Monetization Window',
    titleZh: '正財／偏財大運全解：為什麼同樣走財運，有人財富自由、有人「身弱不勝財」？',
    titleEn: 'Wealth Luck Pillar (正財/偏財大運) in BaZi: Monetizing Without Burnout',
    seoDescription:
      'Decode Direct and Indirect Wealth 10-year BaZi Luck Pillars: how to distinguish a true wealth breakout from an overloaded weak-Day-Master cash crunch.',
    signalZh:
      '步入正財或偏財大運，最直觀的體感是商業嗅覺變敏銳、身邊突然冒出大量變現機會、客戶詢單或副業合作變多；但同時對體力與現金流管理的要求也直線上升。',
    signalEn:
      'Entering a Direct or Indirect Wealth decade sharpens commercial instinct and floods your calendar with monetization offers, deal flow, and side-venture openings—while demanding tighter stamina and cash discipline.',
    moveZh:
      '身強走財運宜果斷放大槓桿、定價升級與自建產品；身弱走財運則務必「以印比為盾」——找靠譜合夥人分攤執行，先拿高確定性現金流再談擴張。',
    moveEn:
      'Strong Day Masters should scale pricing, equity, and product ownership aggressively; weaker Day Masters should partner with strong operators and prioritize high-margin recurring cash flow over risky expansion.',
    trapZh:
      '切忌同時開五個戰場導致精力透支，或在財運初期因為賺錢太順而忽略稅務、合約條款與伴侶溝通。',
    trapEn:
      'Avoid splitting focus across five ventures at once or neglecting legal terms, health recovery, and partner alignment when early wins arrive easily.',
    recommendedSku: 'career-pivot',
    promoPrice: '$5.59',
  },
  {
    slug: 'seven-killings-forge',
    hanzi: '七殺大運',
    pinyin: 'Seven Killings Decade',
    english: 'Seven Killings (Qi Sha) 10-Year Luck Pillar',
    phaseBadgeZh: '高壓破局掌權期',
    phaseBadgeEn: 'High-Stakes Forge',
    titleZh: '七殺大運全解：壓力倍增的十年，如何把危機煉成最高含金量的權柄與壁壘？',
    titleEn: 'Seven Killings 10-Year Luck Pillar (七殺大運): Mastering Pressure & Authority',
    seoDescription:
      'Master the Seven Killings (七殺) 10-year BaZi decade: why high-pressure leadership, entrepreneurship, and strict fitness turn Qi Sha into unstoppable authority.',
    signalZh:
      '七殺大運是十神裡張力最強的十年：難題變大、對手變強、責任翻倍，但也往往是你人生中能級跳升最快、徹底甩開平庸同齡人的黃金淬煉期。',
    signalEn:
      'Seven Killings is the highest-voltage decade in BaZi: bigger problems, tougher rivals, and heavier stakes—yet also the fastest forge for executive authority and category-defining breakthroughs.',
    moveZh:
      '用「食神制殺」或「印星化殺」破局：把壓力轉化成明確的產品交付、專業證照或組織領導力，同時每週保持高強度體能訓練釋放過載腎上腺素。',
    moveEn:
      'Channel Qi Sha through structured output (Eating God) or deep mastery (Resource Seal): convert pressure into shipped products, leadership mandates, and disciplined physical training.',
    trapZh:
      '忌諱把七殺的緊繃感帶進親密關係變成控制欲，或因睡眠長期透支引發慢性發炎與決策失誤。',
    trapEn:
      'Do not let work intensity bleed into controlling behavior at home, and never sacrifice sleep recovery during peak operational sprints.',
    recommendedSku: 'career-pivot',
    promoPrice: '$5.59',
  },
  {
    slug: 'hurting-officer-rebel',
    hanzi: '傷官大運',
    pinyin: 'Hurting Officer Decade',
    english: 'Hurting Officer (Shang Guan) 10-Year Luck Pillar',
    phaseBadgeZh: '破框立新與作品爆發',
    phaseBadgeEn: 'Creative Breakout',
    titleZh: '傷官大運全解：厭倦體制與內耗的十年，為何最適合打造個人 IP 與獨立產品？',
    titleEn: 'Hurting Officer 10-Year Luck Pillar (傷官大運): Leaving Bureaucracy to Ship Original Work',
    seoDescription:
      'Decode the Hurting Officer (傷官) 10-year BaZi Luck Pillar: why rules feel suffocating, how to avoid Shang Guan Jian Guan friction, and how to turn rebellion into revenue.',
    signalZh:
      '走進傷官大運，你對低效會議、官僚流程與敷衍關係的容忍度會斷崖式下降；同時靈感、審美、表達欲與產品原創力迎來十年巔峰。',
    signalEn:
      'In a Hurting Officer decade, your tolerance for hollow bureaucracy and performative meetings drops to zero—while original taste, storytelling, and product creativity surge to a 10-year high.',
    moveZh:
      '把鋒芒對準市場與作品，而非上司或伴侶：用「傷官生財」把犀利洞察做成內容 IP、獨立 SaaS、諮詢或設計品牌，讓市場直接為你的不可替代性買單。',
    moveEn:
      'Aim your sharp edge at the market, not your boss or partner: channel Hurting Officer into Wealth via original products, independent media, advisory, or design brands.',
    trapZh:
      '若原局已有正官（傷官見官），切忌在未備好退路前公開撕破臉或口無遮攔，先用作品建立籌碼再優雅轉身。',
    trapEn:
      'If Direct Officer sits prominently in your natal chart, avoid burning bridges publicly before your independent revenue bridge is live.',
    recommendedSku: 'career-pivot',
    promoPrice: '$5.59',
  },
  {
    slug: 'eating-god-harvest',
    hanzi: '食神大運',
    pinyin: 'Eating God Decade',
    english: 'Eating God (Shi Shen) 10-Year Luck Pillar',
    phaseBadgeZh: '順流深耕與複利收穫',
    phaseBadgeEn: 'Compounding Harvest',
    titleZh: '食神大運全解：鬆弛感與好運並行的十年，如何避免過度安逸錯失大複利？',
    titleEn: 'Eating God 10-Year Luck Pillar (食神大運): Compounding Taste, Craft & Sustainable Wealth',
    seoDescription:
      'Explore the Eating God (食神) 10-year BaZi Luck Pillar: the decade of creative flow, loyal audiences, and sustainable health—plus how to avoid coasting.',
    signalZh:
      '食神大運是公認最滋養身心的福氣十年：人際氛圍轉暖、作品與服務更容易獲得自然口碑，生活品質與審美品味顯著提升。',
    signalEn:
      'Eating God is widely prized as BaZi’s most nourishing decade: warmer alliances, organic word-of-mouth for your craft, and a tangible upgrade in lifestyle and emotional ease.',
    moveZh:
      '把「好品味」做成可複製的長期資產（專欄、品牌、訂閱服務或核心技術棧），在順流裡悄悄搭好下一個十年的護城河。',
    moveEn:
      'Package your taste and craft into repeatable assets—brands, memberships, or signature methodologies—building a durable moat while conditions are favorable.',
    trapZh:
      '食神太旺易貪圖舒適、拖延關鍵談判，或在 2026–2027 旺火年忽略體重與代謝管理。',
    trapEn:
      'Excess comfort can breed procrastination on high-leverage negotiations or lax metabolic habits during intense Fire years.',
    recommendedSku: 'annual-pivot',
    promoPrice: '$4.79',
  },
  {
    slug: 'seal-sanctuary',
    hanzi: '印星大運',
    pinyin: 'Resource Seal Decade',
    english: 'Direct & Indirect Resource (Zheng Yin / Pian Yin) 10-Year Luck Pillar',
    phaseBadgeZh: '築底深造與貴人托底',
    phaseBadgeEn: 'Mastery & Sanctuary',
    titleZh: '正印／偏印大運全解：慢下來不是倒退，而是用知識、置業與貴人重塑底盤的十年',
    titleEn: 'Resource Seal 10-Year Luck Pillar (正印/偏印大運): Mentors, Mastery & Sovereign Base',
    seoDescription:
      'Understand Direct and Indirect Resource (正印/偏印) BaZi Luck Pillars: why stepping back to study, acquire property, or master a niche unlocks lifelong leverage.',
    signalZh:
      '進入印星大運，外界喧囂自動退後，你開始渴望深度閱讀、系統進修、玄學哲學或擁有一個真正安穩的居住與精神基地，長輩與資深導師的托舉明顯增加。',
    signalEn:
      'During a Resource Seal decade, external noise recedes and you crave deep mastery, credentials, mentors, and a grounded home base—with stronger backing from senior allies.',
    moveZh:
      '正印大運適合考取高壁壘資質、買房置業、沉澱方法論；偏印大運適合切入 AI、心理、設計、研究等小眾高溢價賽道。',
    moveEn:
      'Direct Resource favors flagship credentials, real estate, and durable IP; Indirect Resource excels in frontier niches like AI, psychology, strategy, and original research.',
    trapZh:
      '印重無財易陷入「永遠在準備、遲遲不發布」的完美主義內耗，務必給每個研究週期設死線並定期對外交付。',
    trapEn:
      'Heavy Resource without Wealth output risks endless preparation without shipping—enforce strict publish deadlines for every learning sprint.',
    recommendedSku: 'annual-pivot',
    promoPrice: '$4.79',
  },
  {
    slug: 'peer-rivalry',
    hanzi: '比劫大運',
    pinyin: 'Peer & Rivalry Decade',
    english: 'Friend & Rob Wealth (Bi Jian / Jie Cai) 10-Year Luck Pillar',
    phaseBadgeZh: '擴圈合夥與防範分財',
    phaseBadgeEn: 'Alliances & Boundaries',
    titleZh: '比肩／劫財大運全解：人脈暴漲與競爭加劇的十年，合夥分錢該守哪三條底線？',
    titleEn: 'Bi Jian & Jie Cai 10-Year Luck Pillar (比劫大運): Scaling Teams Without Losing Equity',
    seoDescription:
      'Navigate Friend and Rob Wealth (比肩/劫財) 10-year BaZi Luck Pillars: how strong networks fuel growth for weak Day Masters while clear contracts protect strong charts from cash leaks.',
    signalZh:
      '走進比劫大運，社交圈、同行交流與合夥邀約會成倍增加；你會明顯感到賽道更擁擠，但同時也更容易找到並肩作戰的戰友。',
    signalEn:
      'A Peer/Rivalry decade multiplies your network, co-founder pitches, and industry visibility—bringing both loyal teammates and sharper competition for the same pie.',
    moveZh:
      '身弱喜比劫者，這十年是靠團隊、社群與聯合創辦人實現從 0 到 1 的黃金期；身強忌比劫者，則改用「股權白紙黑字 + 輕資產產品」鎖住利潤，不靠純人情做生意。',
    moveEn:
      'Weak Day Masters thrive by building communities and co-founder alliances; strong Day Masters must lock equity in writing, favor scalable products, and keep personal cash reserves ring-fenced.',
    trapZh:
      '最忌諱替朋友擔保借貸、口頭承諾分潤，或在同行攀比心驅動下盲目加槓桿跟風。',
    trapEn:
      'Never co-sign loans for friends, rely on handshake profit splits, or over-leverage out of peer comparison.',
    recommendedSku: 'relationship-crossroads',
    promoPrice: '$3.99',
  },
  {
    slug: 'direct-officer-crown',
    hanzi: '正官大運',
    pinyin: 'Direct Officer Decade',
    english: 'Direct Officer (Zheng Guan) 10-Year Luck Pillar',
    phaseBadgeZh: '名望定錨與長期晉級',
    phaseBadgeEn: 'Status & Recognition',
    titleZh: '正官大運全解：升職掌舵、名聲確立與穩定良緣的十年上升通道',
    titleEn: 'Direct Officer 10-Year Luck Pillar (正官大運): Executive Ascent & Long-Term Commitment',
    seoDescription:
      'Decode the Direct Officer (正官) 10-year BaZi Luck Pillar: how discipline, institutional trust, and clear reputation compound into promotions and lasting partnerships.',
    signalZh:
      '步入正官大運，你的專業信用開始變現：大平台邀約、管理職位、行業頭銜或穩定踏實的長期伴侶關係更容易在這一輪落袋。',
    signalEn:
      'Entering a Direct Officer decade turns your track record into formal recognition: executive mandates, marquee platforms, industry prestige, and grounded long-term partnerships align more naturally.',
    moveZh:
      '順應「先立信譽、再拿溢價」的節奏，主動承接能見度高的關鍵項目，並用清晰透明的溝通建立跨團隊信任。',
    moveEn:
      'Lean into visible, high-trust mandates where reliability and governance command a premium over short-term hacks.',
    trapZh:
      '忌諱過度在意他人評價而壓抑真實需求，或在規則邊界打擦邊球——正官十年最看重清白紀錄與長期口碑。',
    trapEn:
      'Avoid people-pleasing at the cost of your own priorities, and never cut compliance corners during a decade ruled by reputation.',
    recommendedSku: 'annual-pivot',
    promoPrice: '$4.79',
  },
];

export function getLuckPillarGuideBySlug(slug: string): LuckPillarGuide | undefined {
  return LUCK_PILLAR_GUIDES.find((g) => g.slug === slug);
}
