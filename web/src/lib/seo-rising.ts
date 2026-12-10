export interface RisingSignGuide {
  slug: string;
  signEn: string;
  signZh: string;
  rulerEn: string;
  rulerZh: string;
  titleZh: string;
  titleEn: string;
  seoDescription: string;
  personaZh: string;
  personaEn: string;
  eastWestLinkZh: string;
  eastWestLinkEn: string;
  timing2026Zh: string;
  timing2026En: string;
  recommendedSku: 'annual-pivot' | 'career-pivot' | 'bond-deep';
  promoPrice: string;
}

export const RISING_SIGN_GUIDES: RisingSignGuide[] = [
  {
    slug: 'aries',
    signEn: 'Aries Rising',
    signZh: '上升白羊',
    rulerEn: 'Mars',
    rulerZh: '火星守護',
    titleZh: '上升白羊 × 真太陽時東盤：第一眼開拓氣場與 2026–2027 雙火破局窗口',
    titleEn: 'Aries Rising (Ascendant) × Eastern BaZi: True Solar Time Calibration & 2026–2027 Timing',
    seoDescription:
      'Decode Aries Rising (上升白羊) with Eastern Four Pillars: why your Mars-ruled Ascendant demands exact True Solar Time and how to steer 2026–2027 Fire-Horse momentum.',
    personaZh:
      '上升白羊把「先動起來再修正」寫在第一印象裡：反應極快、敢於接手從 0 到 1 的硬骨頭，最怕被冗長審批磨光銳氣。',
    personaEn:
      'Aries Rising projects immediate initiative and pioneer energy: you move first, learn in motion, and thrive on 0-to-1 launches rather than slow committees.',
    eastWestLinkZh:
      '上升星座與八字時柱同樣高度依賴出生分鐘與經度真太陽時——差 30 分鐘就可能從雙魚滑入白羊。看清西盤上升的出擊風格後，再用東盤大運鎖定哪一年該全力衝刺。',
    eastWestLinkEn:
      'Both your Western Ascendant and Eastern Hour Pillar hinge on exact birth minutes and longitude—a 30-minute clock error can shift you out of Aries Rising entirely.',
    timing2026Zh:
      '2026 丙午、2027 丁未雙火高能年放大你的開創慾；若東盤喜火木，宜大膽推旗艦產品或獨立創業；若原局火過旺，則先立現金流護城河再擴張。',
    timing2026En:
      'The 2026–2027 double-Fire cycle supercharges Aries Rising ambition; pair high speed with clear financial guardrails if your Eastern chart already runs hot.',
    recommendedSku: 'career-pivot',
    promoPrice: '$5.59',
  },
  {
    slug: 'taurus',
    signEn: 'Taurus Rising',
    signZh: '上升金牛',
    rulerEn: 'Venus',
    rulerZh: '金星守護',
    titleZh: '上升金牛 × 真太陽時東盤：高質感慢熱氣場與 2026–2027 資產變現節律',
    titleEn: 'Taurus Rising (Ascendant) × Eastern BaZi: Building Durable Wealth in 2026–2027',
    seoDescription:
      'Explore Taurus Rising (上升金牛) alongside Eastern Four Pillars: Venus-ruled craft, True Solar Time Ascendant precision, and 2026–2027 career & asset timing.',
    personaZh:
      '上升金牛自帶沉穩、講究質感與邊界感的外殼：不輕易表態，但一旦看準方向便具備極強的複利耐力與審美變現能力。',
    personaEn:
      'Taurus Rising radiates grounded calm, tactile taste, and quiet staying power—slow to commit, yet nearly unstoppable once a high-value direction locks in.',
    eastWestLinkZh:
      '西盤上升金牛解釋了你為何偏好長期主義與實打實的回報，東盤財星與食神大運則精準標出哪幾個流月最適合調價、置業或簽下長期合約。',
    eastWestLinkEn:
      'Western Taurus Rising explains your preference for tangible quality; Eastern Wealth and Eating-God timing pinpoints the exact months to raise rates or acquire assets.',
    timing2026Zh:
      '2026–2027 火生土的能量讓你在波動市場裡成為「稀缺穩定錨」，適合把專業口碑打包成高客單產品或長期顧問服務。',
    timing2026En:
      'Fire feeding Earth across 2026–2027 turns your steadiness into a premium moat—ideal for packaging expertise into high-ticket or recurring offers.',
    recommendedSku: 'annual-pivot',
    promoPrice: '$4.79',
  },
  {
    slug: 'gemini',
    signEn: 'Gemini Rising',
    signZh: '上升雙子',
    rulerEn: 'Mercury',
    rulerZh: '水星守護',
    titleZh: '上升雙子 × 真太陽時東盤：跨界連結天賦與 2026–2027 聚焦變現指南',
    titleEn: 'Gemini Rising (Ascendant) × Eastern BaZi: Turning Curiosity into 2026–2027 Leverage',
    seoDescription:
      'Decode Gemini Rising (上升雙子) with Eastern BaZi timing: how Mercury-ruled agility avoids scattered energy during the 2026–2027 Fire peak.',
    personaZh:
      '上升雙子思維跳躍、語言穿透力強，能瞬間聽懂不同圈層的潛台詞，是天生的內容策展人、產品橋樑與跨界破冰者。',
    personaEn:
      'Gemini Rising moves with crisp verbal agility and pattern-spotting speed—effortlessly translating across industries, teams, and audiences.',
    eastWestLinkZh:
      '上升雙子最怕「點子太多、收口太慢」；疊加東盤真太陽時四柱，能直接看清哪條賽道踩在你的用神大運上，幫你砍掉 80% 噪音。',
    eastWestLinkEn:
      'Gemini Rising’s main leak is chasing five tracks at once; overlaying your Eastern Luck Pillar exposes which single lane carries true 10-year tailwinds.',
    timing2026Zh:
      '2026–2027 離火傳播大年極度利好內容 IP、AI 工具與雙語品牌，切記把靈感收斂成一個可複購的核心載體。',
    timing2026En:
      'The 2026–2027 Period-9 media surge favors content IP, AI products, and bilingual brands—consolidate your sharpest idea into one flagship vessel.',
    recommendedSku: 'career-pivot',
    promoPrice: '$5.59',
  },
  {
    slug: 'cancer',
    signEn: 'Cancer Rising',
    signZh: '上升巨蟹',
    rulerEn: 'Moon',
    rulerZh: '月亮守護',
    titleZh: '上升巨蟹 × 真太陽時東盤：高敏直覺保護殼與 2026–2027 關係與事業定錨',
    titleEn: 'Cancer Rising (Ascendant) × Eastern BaZi: Emotional Radar & 2026–2027 Timing',
    seoDescription:
      'Understand Cancer Rising (上升巨蟹) through East × West astrolabe timing: lunar intuition, home-base security, and relationship/career pivots in 2026–2027.',
    personaZh:
      '上升巨蟹對環境氣場與人心冷暖極為敏銳：外柔內剛，一旦認定「自己人」或真正熱愛的事業，護盤與深耕能力極強。',
    personaEn:
      'Cancer Rising reads the emotional temperature of every room immediately—protective, deeply loyal, and formidable when defending a mission or home base.',
    eastWestLinkZh:
      '月亮守護讓你極受環境節奏影響；用東盤真太陽時看清夫妻宮與印星大運，能分辨哪些人值得深度綁定、哪些情緒消耗必須果斷止損。',
    eastWestLinkEn:
      'Ruled by the Moon, your energy mirrors your environment; Eastern spouse-palace and Resource timing clarifies which alliances nourish you and which drain you.',
    timing2026Zh:
      '2026–2027 適合建立真正屬於自己的財務與居住主權，把共情力轉化為高信任度的品牌、顧問或社群產品。',
    timing2026En:
      'Use 2026–2027 to fortify your personal sanctuary and turn emotional intelligence into high-trust advisory, community, or design work.',
    recommendedSku: 'bond-deep',
    promoPrice: '$3.19',
  },
  {
    slug: 'leo',
    signEn: 'Leo Rising',
    signZh: '上升獅子',
    rulerEn: 'Sun',
    rulerZh: '太陽守護',
    titleZh: '上升獅子 × 真太陽時東盤：天生主角氣場與 2026–2027 九運登台指南',
    titleEn: 'Leo Rising (Ascendant) × Eastern BaZi: Stepping onto the 2026–2027 Period-9 Stage',
    seoDescription:
      'Decode Leo Rising (上升獅子) with Eastern Four Pillars: Sun-ruled leadership, exact Ascendant True Solar Time, and 2026–2027 visibility breakthroughs.',
    personaZh:
      '上升獅子自帶定場氣場與美學號召力：你天生適合站在台前定義標準、主導敘事，越藏拙越容易憋出內耗。',
    personaEn:
      'Leo Rising carries natural stage gravity and creative warmth—you perform best when setting standards in the open rather than shrinking behind the scenes.',
    eastWestLinkZh:
      '西盤太陽上升給你舞台張力，東盤官殺與傷官大運決定何時適合自立門戶、何時宜借大平台放大聲量。',
    eastWestLinkEn:
      'Western Leo Rising supplies magnetic visibility; Eastern Officer and Output Luck Pillars show when to lead inside a platform versus launch under your own name.',
    timing2026Zh:
      '2026–2027 丙午丁未與太陽守護形成強共振，適合公開發布代表作、升級個人品牌視覺，同時留意別因面子硬扛低回報承諾。',
    timing2026En:
      'The 2026–2027 Fire peak resonates strongly with your solar ruler—ship your signature work publicly while guarding against pride-driven overcommitment.',
    recommendedSku: 'annual-pivot',
    promoPrice: '$4.79',
  },
  {
    slug: 'virgo',
    signEn: 'Virgo Rising',
    signZh: '上升處女',
    rulerEn: 'Mercury',
    rulerZh: '水星守護',
    titleZh: '上升處女 × 真太陽時東盤：精工系統力與 2026–2027 破除完美主義內耗',
    titleEn: 'Virgo Rising (Ascendant) × Eastern BaZi: Precision Craft Without Overthinking',
    seoDescription:
      'Explore Virgo Rising (上升處女) with Eastern BaZi timing: Mercury-ruled mastery, True Solar Time calibration, and shipping faster in 2026–2027.',
    personaZh:
      '上升處女眼裡容不下粗糙與邏輯漏洞：條理清晰、極度可靠，往往是團隊裡真正把複雜交付落到實處的關鍵支柱。',
    personaEn:
      'Virgo Rising spots structural flaws before anyone else—bringing surgical clarity, craftsmanship, and operational reliability to complex work.',
    eastWestLinkZh:
      '上升處女的瓶頸常在於「準備太久、定價太保守」；對照東盤財運與食傷流年，你會清楚哪個窗口該直接上線收錢而非繼續微調。',
    eastWestLinkEn:
      'Virgo Rising often underprices or over-polishes; your Eastern Wealth and Output windows show exact dates to ship and monetize instead of endlessly refining.',
    timing2026Zh:
      '2026–2027 宜把你的方法論封裝成標準化產品或系統工具，減少用純時間換收入，同時注意腸胃與神經系統的節律修復。',
    timing2026En:
      'Convert bespoke effort into repeatable systems or software in 2026–2027, and protect nervous-system recovery during peak sprint months.',
    recommendedSku: 'career-pivot',
    promoPrice: '$5.59',
  },
  {
    slug: 'libra',
    signEn: 'Libra Rising',
    signZh: '上升天秤',
    rulerEn: 'Venus',
    rulerZh: '金星守護',
    titleZh: '上升天秤 × 真太陽時東盤：高審美協商力與 2026–2027 合夥關係擇時',
    titleEn: 'Libra Rising (Ascendant) × Eastern BaZi: Partnerships, Taste & 2026–2027 Boundaries',
    seoDescription:
      'Decode Libra Rising (上升天秤) alongside Eastern Four Pillars: Venus-ruled diplomacy, high-taste alliances, and decisive 2026–2027 partnership timing.',
    personaZh:
      '上升天秤優雅、懂分寸、審美在線，極擅長在多方利益間找到共贏解，但也容易因過度顧全體面而推遲該說的「不」。',
    personaEn:
      'Libra Rising brings refined aesthetics and effortless diplomacy—excelling at high-trust partnerships while occasionally delaying necessary boundaries to keep the peace.',
    eastWestLinkZh:
      '西盤上升天秤重視一對一合作與親密關係；配合東盤雙人十年大運同頻與日支夫妻宮，能一眼看穿合夥人或伴侶是否真的與你同頻。',
    eastWestLinkEn:
      'Partnerships sit at the center of Libra Rising; Eastern Dual-Chart 10-year sync reveals whether a co-founder or partner is actually moving in your same season.',
    timing2026Zh:
      '2026–2027 適合用清晰合約升級合作層級，把「好人緣」轉化為高溢價品牌聯名與核心聯盟。',
    timing2026En:
      'Upgrade informal goodwill into written high-value alliances and brand collaborations across 2026–2027.',
    recommendedSku: 'bond-deep',
    promoPrice: '$3.19',
  },
  {
    slug: 'scorpio',
    signEn: 'Scorpio Rising',
    signZh: '上升天蠍',
    rulerEn: 'Pluto & Mars',
    rulerZh: '冥王／火星守護',
    titleZh: '上升天蠍 × 真太陽時東盤：深水洞察氣場與 2026–2027 隱忍破局時刻',
    titleEn: 'Scorpio Rising (Ascendant) × Eastern BaZi: Strategic Depth & 2026–2027 Reinvention',
    seoDescription:
      'Decode Scorpio Rising (上升天蠍) with Eastern BaZi timing: magnetic depth, zero tolerance for superficiality, and 2026–2027 power-move windows.',
    personaZh:
      '上升天蠍自帶不動聲色的穿透力：你一眼就能看穿別人的真實動機，習慣在暗處把底牌打磨到極致，出手就要一擊定局。',
    personaEn:
      'Scorpio Rising projects quiet intensity and x-ray perception—preferring to build leverage privately and move only when the outcome is decisive.',
    eastWestLinkZh:
      '上升天蠍的每一次蛻變往往精準對應東盤「七殺、偏印或大運換運」節點；核準真太陽時能避免因時區誤差把你的上升與時柱雙雙算偏。',
    eastWestLinkEn:
      'Scorpio Rising’s signature reinventions mirror Eastern Seven-Killings or Luck Pillar handovers—making True Solar Time calibration essential for both charts.',
    timing2026Zh:
      '2026–2027 適合深耕高壁壘賽道、重組資本與核心股權，同時在親密關係中給出適度透明，避免把防禦誤解成冷漠。',
    timing2026En:
      'Focus 2026–2027 on high-moat strategy and equity leverage while offering intentional transparency to the few allies you trust.',
    recommendedSku: 'annual-pivot',
    promoPrice: '$4.79',
  },
  {
    slug: 'sagittarius',
    signEn: 'Sagittarius Rising',
    signZh: '上升射手',
    rulerEn: 'Jupiter',
    rulerZh: '木星守護',
    titleZh: '上升射手 × 真太陽時東盤：跨城出海格局與 2026–2027 遠行擴張指南',
    titleEn: 'Sagittarius Rising (Ascendant) × Eastern BaZi: Global Expansion & 2026–2027 Timing',
    seoDescription:
      'Explore Sagittarius Rising (上升射手) with Eastern Four Pillars: Jupiter-ruled vision, overseas mobility, and 2026–2027 expansion timing.',
    personaZh:
      '上升射手天生看大圖、重自由、不願被狹窄空間鎖死：跨城、出海、出版、教育與全球市場往往是你的天然放大器。',
    personaEn:
      'Sagittarius Rising operates on big-picture optimism and frontier curiosity—thriving in cross-border markets, publishing, teaching, and high-autonomy ventures.',
    eastWestLinkZh:
      '木星上升給你視野與運氣，東盤驛馬星與財庫大運則幫你把「宏大願景」落成可複利的現金流與收口節奏。',
    eastWestLinkEn:
      'Jupiter supplies reach and serendipity; Eastern Traveling-Horse and Wealth pillars ground big visions into repeatable revenue.',
    timing2026Zh:
      '2026–2027 火象能量與上升射手高度契合，非常適合出海產品、海外旅居或跨界演講發聲，記得為現金流預留安全墊。',
    timing2026En:
      'Double-Fire years harmonize with Sagittarius Rising—ideal for global launches and geographic mobility, backed by disciplined runway reserves.',
    recommendedSku: 'career-pivot',
    promoPrice: '$5.59',
  },
  {
    slug: 'capricorn',
    signEn: 'Capricorn Rising',
    signZh: '上升摩羯',
    rulerEn: 'Saturn',
    rulerZh: '土星守護',
    titleZh: '上升摩羯 × 真太陽時東盤：大器晚成結構力與 2026–2027 權柄兌現期',
    titleEn: 'Capricorn Rising (Ascendant) × Eastern BaZi: Compounding Authority in 2026–2027',
    seoDescription:
      'Decode Capricorn Rising (上升摩羯) through East × West timing: Saturn-ruled resilience, late-blooming executive authority, and 2026–2027 breakthroughs.',
    personaZh:
      '上升摩羯越往後越值錢：早年往往背負比同齡人更重的責任與現實考驗，但正是這些硬仗把你磨成能扛大局的掌舵者。',
    personaEn:
      'Capricorn Rising ages like vintage architecture: early pressure builds iron discipline, positioning you for durable executive authority and respect.',
    eastWestLinkZh:
      '土星上升的「先苦後甜」與東盤時柱、正官/印星大運完美互補——雙盤合參能精準定位你從「默默扛活」切換到「拿頭銜與股權」的轉折年。',
    eastWestLinkEn:
      'Saturn’s delayed compounding pairs cleanly with Eastern Hour-Pillar and Direct-Officer timing, pinpointing the exact year your equity and title catch up to your output.',
    timing2026Zh:
      '2026–2027 宜把過往累積的信任與資歷變現為決策權、管理層級或自主品牌，別再為低效舊體系過度自我消耗。',
    timing2026En:
      'Convert years of proven reliability into formal authority, equity, or an independent venture in 2026–2027.',
    recommendedSku: 'career-pivot',
    promoPrice: '$5.59',
  },
  {
    slug: 'aquarius',
    signEn: 'Aquarius Rising',
    signZh: '上升水瓶',
    rulerEn: 'Uranus & Saturn',
    rulerZh: '天王／土星守護',
    titleZh: '上升水瓶 × 真太陽時東盤：超前十年視角與 2026–2027 AI 九運共振指南',
    titleEn: 'Aquarius Rising (Ascendant) × Eastern BaZi: Ahead-of-Curve Innovation in 2026–2027',
    seoDescription:
      'Explore Aquarius Rising (上升水瓶) alongside Eastern BaZi timing: futuristic taste, independent networks, and Period-9 AI/tech breakthroughs in 2026–2027.',
    personaZh:
      '上升水瓶自帶疏離清醒感與未來視角：不隨大流、反感被定義，往往比大眾提前三到五年看清技術、文化與生活方式的下一波浪潮。',
    personaEn:
      'Aquarius Rising pairs cool objectivity with future-facing originality—consistently spotting technological and cultural shifts years before consensus catches up.',
    eastWestLinkZh:
      '西盤水瓶上升代表你的非共識洞察，東盤大運則告訴你何時市場終於追上你的節奏——避開「太早半步成先烈」的遺憾。',
    eastWestLinkEn:
      'Aquarius Rising gives you non-consensus foresight; Eastern Luck Pillar timing tells you when the market finally catches up so you monetize rather than arrive too early.',
    timing2026Zh:
      '2026–2027 九紫離火與冥王水瓶雙週期疊加，是 AI、獨立產品、新型社群與前沿美學的黃金十年起點。',
    timing2026En:
      'Period-9 Fire overlapping Pluto in Aquarius creates a generational tailwind for AI, indie products, and next-gen communities.',
    recommendedSku: 'annual-pivot',
    promoPrice: '$4.79',
  },
  {
    slug: 'pisces',
    signEn: 'Pisces Rising',
    signZh: '上升雙魚',
    rulerEn: 'Neptune & Jupiter',
    rulerZh: '海王／木星守護',
    titleZh: '上升雙魚 × 真太陽時東盤：靈感共情天線與 2026–2027 邊界立錨指南',
    titleEn: 'Pisces Rising (Ascendant) × Eastern BaZi: Creative Intuition & 2026–2027 Grounding',
    seoDescription:
      'Decode Pisces Rising (上升雙魚) with Eastern Four Pillars: artistic resonance, True Solar Time precision, and grounding inspiration into 2026–2027 revenue.',
    personaZh:
      '上升雙魚氣質柔和、想像力與美學感受力極強，能輕易打動人心；真正的功課是在高共情同時立起清晰的金錢與時間邊界。',
    personaEn:
      'Pisces Rising radiates luminous empathy and artistic imagination—able to move audiences effortlessly once paired with firm time and financial boundaries.',
    eastWestLinkZh:
      '上升雙魚落在黃道終點，差幾分鐘就可能滑入白羊；先用真太陽時鎖定上升與時柱，再用東盤土金用神把天馬行空的靈感落地成作品。',
    eastWestLinkEn:
      'Sitting at the final degrees of the zodiac, Pisces Rising is especially sensitive to birth-time drift; True Solar Time anchors both your Ascendant and Eastern grounding strategy.',
    timing2026Zh:
      '2026–2027 旺火年容易讓靈感過載，建議挑一個核心創作或療癒美學方向深耕，並用清晰報價單保護自己的能量。',
    timing2026En:
      'Channel 2026–2027’s high-energy Fire into one signature creative or advisory craft—and protect your bandwidth with crisp pricing and schedules.',
    recommendedSku: 'bond-deep',
    promoPrice: '$3.19',
  },
];

export function getRisingSignGuideBySlug(slug: string): RisingSignGuide | undefined {
  return RISING_SIGN_GUIDES.find((r) => r.slug === slug);
}
