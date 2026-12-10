export interface NamingFaqItem {
  qZh: string;
  qEn: string;
  aZh: string;
  aEn: string;
}

export interface ElementNamingGuide {
  slug: 'wood' | 'fire' | 'earth' | 'metal' | 'water';
  elementZh: string;
  elementEn: string;
  hanzi: string;
  toneZh: string;
  toneEn: string;
  titleZh: string;
  titleEn: string;
  summaryZh: string;
  summaryEn: string;
  whoNeedsZh: string;
  whoNeedsEn: string;
  radicalsZh: string[];
  sampleCharsZh: string[];
  englishArchetypes: string[];
  brandDomainsZh: string;
  period9FireRuleZh: string;
  period9FireRuleEn: string;
  avoidTrapsZh: string;
  avoidTrapsEn: string;
  faq: NamingFaqItem[];
}

export const ELEMENT_NAMING_GUIDES: ElementNamingGuide[] = [
  {
    slug: 'wood',
    elementZh: '喜用木',
    elementEn: 'Useful God: Wood',
    hanzi: '木',
    toneZh: '角音 · 生發與破局',
    toneEn: 'Jue Tone · Growth & Expansion',
    titleZh: '八字喜用神補木起名指南：個人、新生兒與九運品牌雙語命名',
    titleEn: 'BaZi Useful God Wood Naming Guide: Personal, Baby & Period-9 Brand Identity',
    summaryZh:
      '命盤真太陽時喜用為木者，取名重「條達舒展、根深葉茂」而非堆砌木字旁。選對角音韻律、東方意象與成長型英文音節，能替丙午丁未火旺之年穩住持續輸出。',
    summaryEn:
      'When True Solar Time BaZi designates Wood as your Useful God, naming should evoke vertical vitality and structured growth rather than mechanically stacking tree radicals. Pairing upward phonetics with organic English roots sustains momentum through 2026–2027.',
    whoNeedsZh:
      '常見於金旺剋木、土重埋根，或冬生水寒急需木來疏土通關、引水生火的真太陽時命局；切忌單憑五行個數「缺木」便盲目補木。',
    whoNeedsEn:
      'Common in charts with excessive Metal cutting Wood, heavy Earth stifling initiative, or winter Water needing Wood as a bridge to spark Fire. Never add Wood blindly just because a naive count shows zero Wood.',
    radicalsZh: ['木', '艸（艹）', '竹', '禾', '東', '乙'],
    sampleCharsZh: ['林', '楚', '蘇', '茗', '筠', '禾', '柏', '蓁', '策', '梓'],
    englishArchetypes: ['Rowan', 'Sylvan', 'Linden', 'Clara', 'Arbor', 'Verdant', 'Bryn', 'Oliver'],
    brandDomainsZh: '適合教育出版、設計建築、健康長壽、AI 創作工具與永續消費品牌。',
    period9FireRuleZh:
      '2024–2043 九紫離火運與 2026–2027 丙午丁未雙火峰期間，木生火勢極快；喜木者宜採「帶水潤根」的濕木結構（如艸、禾配微水意象），防枯木自焚、透支心力。',
    period9FireRuleEn:
      'During Period-9 Fire (2024–2043) and the 2026–2027 Fire peak, Wood rapidly fuels Fire. Favor hydrated Wood imagery (bamboo, tea leaf, morning grove) over dry timber to avoid burnout.',
    avoidTrapsZh:
      '避免一口氣連用三個帶木偏旁（如「森、桂、柏」疊加）造成字形擁擠且與金旺流年硬碰；英文名避開過於銳利金屬爆破尾音。',
    avoidTrapsEn:
      'Avoid stacking heavy triple-Wood characters in a row or harsh clipped metallic endings that create friction in Metal-dominant months.',
    faq: [
      {
        qZh: '八字五行顯示「缺木」，名字一定要補木嗎？',
        qEn: 'If my BaZi chart has zero Wood, must my name add Wood?',
        aZh: '不一定。真正決定取名方向的是真太陽時校正後的「喜用神」而非缺項；若木為忌神，強補反而引動破財或人際摩擦。',
        aEn: 'Not necessarily. Naming follows your True Solar Time Useful God (Xi Yong Shen), not missing-element counts. Adding an unfavorable element amplifies friction.',
      },
      {
        qZh: '雙語起名時，英文名如何對應木元素？',
        qEn: 'How can an English name carry Wood energy?',
        aZh: '透過字源意象（森林、新芽、晨光、長青）與開放流動的聲母（L、R、S、V）來建立跨語言一致的生長氣場。',
        aEn: 'Through botanical/dawn etymology and open, flowing consonants (L, R, S, V) that project clarity, curiosity, and upward reach.',
      },
    ],
  },
  {
    slug: 'fire',
    elementZh: '喜用火',
    elementEn: 'Useful God: Fire',
    hanzi: '火',
    toneZh: '徵音 · 顯化與號召',
    toneEn: 'Zhi Tone · Radiance & Visibility',
    titleZh: '八字喜用神補火起名指南：個人、新生兒與九運品牌雙語命名',
    titleEn: 'BaZi Useful God Fire Naming Guide: Personal, Baby & Period-9 Brand Identity',
    summaryZh:
      '命盤喜用為火者，取名首重「溫潤明朗、照亮他人」的定光感，在九紫離火大運與 2026–2027 丙午丁未年尤能放大影響力與變現能見度。',
    summaryEn:
      'For Fire Useful-God charts, great names radiate composed brilliance rather than chaotic heat. Anchoring clear vowel resonance and solar imagery unlocks high visibility across Period-9 Fire and 2026–2027.',
    whoNeedsZh:
      '常見於秋冬寒局（亥子丑月水冷金寒）、土濕不生萬物，或木旺急需吐秀成名的命格；火能瞬間點亮表達力、貴人緣與商業轉化。',
    whoNeedsEn:
      'Ideal for winter-born charts (cold Water or frozen Metal), damp Earth needing warmth, or abundant Wood seeking expressive output, leadership, and public visibility.',
    radicalsZh: ['日', '火', '灬', '光', '心', '南'],
    sampleCharsZh: ['明', '昭', '暄', '昱', '昕', '煦', '朗', '景', '寧', '曦'],
    englishArchetypes: ['Lucia', 'Soren', 'Aurelia', 'Cyrus', 'Elena', 'Sol', 'Kieran', 'Phoebe'],
    brandDomainsZh: '適合傳媒內容、AI 互動、精品美學、演講顧問、能量療癒與社群品牌。',
    period9FireRuleZh:
      '九運離火當令，喜火者迎來二十年順風，但 2026–2027 雙火過烈時，宜選「日、昕、昭、煦」等晨光燭照意象，避免「炎、烈、烽」等過燥字眼引發急躁與口舌。',
    period9FireRuleEn:
      'Period-9 gives Fire charts a 20-year tailwind, yet in the intense 2026–2027 double-Fire peak, choose dawn and lantern warmth over scorching imagery to protect composure.',
    avoidTrapsZh:
      '切忌選用過度張揚灼熱的字根（如多火疊字）或音調急促刺耳的英文名，以免流年逢午未時情緒過載、決策失準。',
    avoidTrapsEn:
      'Avoid overly aggressive blaze imagery or abrupt staccato English names that overheat temperament during Fire-peak summer months.',
    faq: [
      {
        qZh: '2026–2027 已經是火年，喜火的人取名還要補火嗎？',
        qEn: 'Since 2026–2027 are already Fire years, should a Fire-useful chart still use Fire in a name?',
        aZh: '需要，因為名字伴隨數十年大運流轉。關鍵在於選用「文明之火、晨光之火」而非烈焰之火，兼顧長遠與流年平衡。',
        aEn: 'Yes—names accompany decades of Luck Pillars. Use refined, illuminating Fire imagery (dawn, clarity, warmth) rather than wildfire intensity.',
      },
      {
        qZh: '品牌名或藝名也能用八字喜用火來設計嗎？',
        qEn: 'Can a studio, brand, or pen name use Useful-God Fire principles?',
        aZh: '非常適合。創辦人命盤喜火時，將日、光、明朗開音融入主視覺與英文商標，能顯著提升辨識度與傳播記憶點。',
        aEn: 'Absolutely. Aligning a founder’s Fire Useful God with luminous brand semantics and open phonetic syllables boosts recall and authority.',
      },
    ],
  },
  {
    slug: 'earth',
    elementZh: '喜用土',
    elementEn: 'Useful God: Earth',
    hanzi: '土',
    toneZh: '宮音 · 承載與聚財',
    toneEn: 'Gong Tone · Grounding & Wealth Vault',
    titleZh: '八字喜用神補土起名指南：個人、新生兒與九運品牌雙語命名',
    titleEn: 'BaZi Useful God Earth Naming Guide: Personal, Baby & Period-9 Brand Identity',
    summaryZh:
      '命盤喜用為土者，取名關鍵在「厚德載物、山嶽定心與財庫落袋」。選對渾厚宮音、山石玉器意象與沉穩英文音節，能將漂浮靈感轉化為長久資產。',
    summaryEn:
      'When Earth is your Useful God, a strong name creates gravitational trust, emotional stability, and a container that holds wealth. Grounded phonetics and mountain/jade semantics turn fleeting ideas into enduring equity.',
    whoNeedsZh:
      '常見於水勢氾濫無堤防、火旺急需洩秀轉財庫，或木盛根浮缺乏落地執行力的命局；土是守成、信用與長線複利之本。',
    whoNeedsEn:
      'Vital for charts flooded by uncontained Water, blazing Fire needing a vessel to store gains, or restless Wood needing execution discipline and long-term compounding.',
    radicalsZh: ['土', '山', '玉（王）', '石', '田', '辰'],
    sampleCharsZh: ['安', '嵐', '嶼', '衡', '硯', '珪', '培', '宥', '岑', '城'],
    englishArchetypes: ['Terra', 'Gideon', 'Nora', 'Atlas', 'Petra', 'Owen', 'Hannah', 'Mason'],
    brandDomainsZh: '適合資產管理、空間建築、法務信託、精品旅宿、企業服務與家族品牌。',
    period9FireRuleZh:
      '火生土為九運天然財庫通關。2026–2027 丙午丁未年火氣充沛，喜土者宜取「潤土、玉石、山嵐」字義，既承接九運紅利又不至焦乾板結。',
    period9FireRuleEn:
      'Fire generates Earth, making Period-9 a natural wealth-vault cycle for Earth Useful-God charts. Favor fertile valley, jade, and misted-mountain imagery over arid desert dryness.',
    avoidTrapsZh:
      '避免過於笨重老氣或字義偏「荒漠、塵埃」的選字；英文名避開過於輕飄短促、缺乏重量感的暱稱式拼寫。',
    avoidTrapsEn:
      'Avoid archaic, overly rigid characters or dusty imagery, and skip overly diminutive nicknames that undercut executive gravitas.',
    faq: [
      {
        qZh: '喜用土的人取名，一定要帶「土」字旁嗎？',
        qEn: 'Must an Earth-useful name literally contain the Earth radical?',
        aZh: '不需要。玉（王）、山、石、安、宥、衡等皆具極佳的厚重承載與貴氣土性，審美更雋永且不易撞名。',
        aEn: 'No. Jade, mountain, stone, sanctuary, and balance characters carry refined Earth energy with timeless elegance and higher distinction.',
      },
      {
        qZh: '九運火旺時，補土如何避免變「燥土」？',
        qEn: 'How do I prevent Earth names from feeling parched during Period-9 Fire?',
        aZh: '優先挑選帶有玉澤、山嵐、良田等含微潤意象的字，讓土既能聚財納福，又保有靈動與親和力。',
        aEn: 'Choose fertile, misty, or jade-like semantics that retain suppleness while still anchoring stability and trust.',
      },
    ],
  },
  {
    slug: 'metal',
    elementZh: '喜用金',
    elementEn: 'Useful God: Metal',
    hanzi: '金',
    toneZh: '商音 · 決斷與秩序',
    toneEn: 'Shang Tone · Precision & Authority',
    titleZh: '八字喜用神補金起名指南：個人、新生兒與九運品牌雙語命名',
    titleEn: 'BaZi Useful God Metal Naming Guide: Personal, Baby & Period-9 Brand Identity',
    summaryZh:
      '命盤喜用為金者，取名首重「清越斷事、化繁為簡與稀缺質感」。在九運火剋金的大背景下，精準的商音結構與冷峻優雅的雙語識別能守住邊界與定價權。',
    summaryEn:
      'Metal Useful-God names embody surgical clarity, high standards, and unmistakable authority. Under Period-9 Fire, refined metallic resonance protects personal boundaries and pricing power.',
    whoNeedsZh:
      '常見於木旺無修剪導致方向分散、土厚埋光急需金來吐秀成器，或火局偏燥需金水相濟的真太陽時命格。',
    whoNeedsEn:
      'Essential for overgrown Wood charts needing focus and pruning, heavy Earth needing refinement into value, or heated charts requiring crisp structure and discipline.',
    radicalsZh: ['金（釒）', '玉', '刀（刂）', '酉', '辛', '白'],
    sampleCharsZh: ['銘', '鈞', '錦', '書', '序', '琤', '銳', '素', '西', '鍾'],
    englishArchetypes: ['Sterling', 'Claire', 'Julian', 'Vesper', 'Celine', 'Arthur', 'Iris', 'Maximus'],
    brandDomainsZh: '適合金融量化、硬體工藝、精密醫療、高級腕錶珠寶、法務與精品軟體。',
    period9FireRuleZh:
      '2026–2027 雙火剋金壓力顯著，喜金者取名最忌裸金硬扛烈火，宜結合「濕土生金」或「金水相生」的清朗字義（如書、序、銘、素），化火為煉金成器之勢。',
    period9FireRuleEn:
      'Because 2026–2027 Fire tests Metal, avoid brittle, overly aggressive blades. Pair crisp Metal clarity with grounding Earth or cooling Water nuances so Fire forges rather than melts.',
    avoidTrapsZh:
      '避免過於冷硬孤傲、帶有「刑剋殺伐」意味的生僻字，以免削弱親和與合作磁場。',
    avoidTrapsEn:
      'Avoid overly austere or harsh martial characters that alienate collaborators or feel cold in everyday speech.',
    faq: [
      {
        qZh: '為什麼「書、序、素」沒有金字旁卻適合喜用金？',
        qEn: 'Why do characters like Shu, Xu, or Su work for Metal without the metal radical?',
        aZh: '傳統命理兼重字義、象意與五音（商音清越）；秩序、典籍、純粹白色與秋肅收斂皆屬高階金性，比堆砌偏旁更顯高級。',
        aEn: 'Classical naming weighs semantics, imagery, and Shang-tone acoustics—order, precision, clarity, and autumn refinement embody elevated Metal energy.',
      },
      {
        qZh: '喜金的人英文名有什麼挑選原則？',
        qEn: 'What makes a strong English name for a Metal Useful-God chart?',
        aZh: '首選結構俐落、母音清脆、自帶經典秩序感的拉丁或法語系詞根，避免冗長拖沓的拼寫。',
        aEn: 'Favor crisp silhouettes, clear vowels, and timeless Latin/French roots that communicate precision without clutter.',
      },
    ],
  },
  {
    slug: 'water',
    elementZh: '喜用水',
    elementEn: 'Useful God: Water',
    hanzi: '水',
    toneZh: '羽音 · 智謀與調候',
    toneEn: 'Yu Tone · Wisdom & Fluidity',
    titleZh: '八字喜用神補水起名指南：個人、新生兒與九運品牌雙語命名',
    titleEn: 'BaZi Useful God Water Naming Guide: Personal, Baby & Period-9 Brand Identity',
    summaryZh:
      '2026–2027 丙午丁未雙火峰下，水是最稀缺的「調候救應之神」。喜水者取名重「深潭靜流、潤物無聲與跨界洞察」，以羽音柔韌化躁為智。',
    summaryEn:
      'In the 2026–2027 double-Fire peak, Water is the rarest cooling and strategic element. Water Useful-God names channel calm depth, adaptability, and cross-border intelligence.',
    whoNeedsZh:
      '常見於夏生（巳午未月）火炎土燥、九運急需降溫調候，或金白需水淘洗生輝、木枯需水滋養的真太陽時命盤。',
    whoNeedsEn:
      'Crucial for summer-born Fire/Earth charts needing thermal balance, Metal charts seeking polish and flow, or strategic thinkers thriving in global liquidity.',
    radicalsZh: ['水（氵）', '雨', '子', '亥', '北', '魚'],
    sampleCharsZh: ['清', '汐', '涵', '沐', '霖', '瀾', '澄', '溪', '潤', '淵'],
    englishArchetypes: ['Marina', 'Adrian', 'Mira', 'Dylan', 'Naomi', 'River', 'Caspian', 'Lyra'],
    brandDomainsZh: '適合跨境貿易、資本流動、數據情報、心理洞察、航旅海洋與靈感創作。',
    period9FireRuleZh:
      '九運火旺與 2026–2027 雙火峰最易「水火激盪」。喜水者取名宜取「清泉、甘霖、澄淵」等有源頭活水意象，避免「濤、洪、漫」等失控大水，方能水火既濟、越忙越清醒。',
    period9FireRuleEn:
      'To create Water-Fire harmony (Ji Ji) rather than steamy clash in 2026–2027, select clear springs, gentle rain, and deep tranquil pools over turbulent flood imagery.',
    avoidTrapsZh:
      '避免選用意味漂泊無定或過於冰冷晦暗的水字，以免強化情緒內耗或人際疏離。',
    avoidTrapsEn:
      'Avoid imagery of drifting fog, storm surges, or bleak chill that can subtly amplify overthinking or restlessness.',
    faq: [
      {
        qZh: '2026–2027 火這麼旺，是不是每個人起名都要補水？',
        qEn: 'Because 2026–2027 are intense Fire years, should everyone add Water to their name?',
        aZh: '絕對不是。若本命生於寒冬水旺、喜用為火土，盲目補水只會雪上加霜；務必先排真太陽時四柱確認喜用神。',
        aEn: 'Definitely not. Winter charts already heavy in Water need Fire or Earth; adding Water would worsen stagnation. Always verify your True Solar chart first.',
      },
      {
        qZh: '如何用 Daimon 一次生成中英文雙語喜用名？',
        qEn: 'How does Daimon generate bilingual Useful-God names?',
        aZh: '在 /naming 工作室輸入出生時間地點，系統自動以真太陽時校準喜用神與九運調候，輸出兼顧字義、音律、英文對應與書法美感的客製方案。',
        aEn: 'Enter your birth time and city in the /naming Atelier; Daimon calibrates your True Solar Useful God and crafts matched Chinese + English names with phonetic and Period-9 rationale.',
      },
    ],
  },
];

export function getElementNamingGuide(slug: string): ElementNamingGuide | undefined {
  return ELEMENT_NAMING_GUIDES.find((g) => g.slug === slug);
}
