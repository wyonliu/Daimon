export interface DayMasterAlmanacEntry {
  slug: string;
  hanzi: string;
  pinyin: string;
  elementEn: string;
  polarityEn: 'Yang' | 'Yin';
  titleEn: string;
  titleZh: string;
  archetypeEn: string;
  archetypeZh: string;
  westernParallelEn: string;
  westernParallelZh: string;
  daylightSpineEn: string;
  daylightSpineZh: string;
  twoAmShadowEn: string;
  twoAmShadowZh: string;
  fireCycle2026En: string;
  fireCycle2026Zh: string;
  strikeMoveEn: string;
  strikeMoveZh: string;
  relationalTrapEn: string;
  relationalTrapZh: string;
}

export const DAY_MASTER_ALMANAC: DayMasterAlmanacEntry[] = [
  {
    slug: 'jia-wood',
    hanzi: '甲木',
    pinyin: 'Jia Wood',
    elementEn: 'Wood',
    polarityEn: 'Yang',
    titleEn: 'Jia Canopy Wood — 2026–2027 Timing & Psychological Architecture',
    titleZh: '甲木參天棟樑 · 2026–2027 丙午丁未雙火流年擇時專刊',
    archetypeEn: 'The Old-Growth Canopy',
    archetypeZh: '破土參天的棟樑巨木',
    westernParallelEn: 'Aries Cardinal Drive × Jupiterian Architectural Vision',
    westernParallelZh: '白羊開創意志 × 木星宏觀格局',
    daylightSpineEn:
      'Built to pioneer, protect, and set structural direction. Jia Wood thrives when trusted with a blank canvas and wilts under petty micromanagement.',
    daylightSpineZh:
      '天生具備破局開荒與庇護團隊的脊樑感，寧可折斷也不願低頭討好，在擁有自主拍板權的戰場最能長成參天格局。',
    twoAmShadowEn:
      'Because bending feels like betrayal of self, you often carry dead weight three seasons too long rather than admitting a structure no longer serves you.',
    twoAmShadowZh:
      '因為把「硬撐」當成尊嚴，常在凌晨兩點獨自吞下本不該由你一個人扛的沉沒成本，把固執誤認為忠誠。',
    fireCycle2026En:
      'In the intense Fire-Horse & Fire-Goat cycle (Bing-Wu / Ding-Wei), Fire acts as your Output brilliance (Eating God & Hurting Officer). Visibility, product launches, and creative authority surge—provided Water roots prevent burnout.',
    fireCycle2026Zh:
      '逢丙午、丁未強火流年，食傷洩秀大開——這是你把多年積累轉化為作品聲量、品牌話語權與新賽道破局的黃金輸出期；唯須守住水系印星底盤，嚴防過度燃燒殆盡。',
    strikeMoveEn: 'Ship your flagship thesis publicly; delegate maintenance work that drains your root water.',
    strikeMoveZh: '果斷交出維護型雜務，把核心精力押注在能代表你個人署名的代表作與新盤開局上。',
    relationalTrapEn: 'Confusing fixing someone’s life with intimacy—step back and let partners meet you as an equal.',
    relationalTrapZh: '在親密關係裡習慣當撐傘的人卻羞於示弱，學會退後半步讓對方接住你，關係才不會失衡。',
  },
  {
    slug: 'yi-wood',
    hanzi: '乙木',
    pinyin: 'Yi Wood',
    elementEn: 'Wood',
    polarityEn: 'Yin',
    titleEn: 'Yi Vine Wood — 2026–2027 Timing & Psychological Architecture',
    titleZh: '乙木藤蘿蘭蕙 · 2026–2027 丙午丁未流年擇時專刊',
    archetypeEn: 'The Silk-Steel Vine',
    archetypeZh: '柔中帶骨的蘭蕙藤蘿',
    westernParallelEn: 'Libra Diplomatic Radar × Piscean Adaptive Resilience',
    westernParallelZh: '天秤分寸審美 × 雙魚柔韌滲透力',
    daylightSpineEn:
      'Graceful, perceptive, and strategically flexible. Where rigid oaks snap in a storm, Yi Wood bends, reads the room’s unspoken currents, and climbs higher.',
    daylightSpineZh:
      '審美挑剔、嗅覺敏銳，從不靠蠻力硬撞南牆，而是憑藉極高的共情與借勢智慧，在風暴中柔韌攀升。',
    twoAmShadowEn:
      'Over-adapting to everyone else’s emotional weather until resentment quietly calcifies behind a polite smile.',
    twoAmShadowZh:
      '白天太懂得體察別人的情緒風向，到了深夜才發現自己一退再退，把委屈藏在體面的微笑背後。',
    fireCycle2026En:
      'Blazing Fire pulls Yi Wood into full bloom—charisma, persuasion, and audience magnetism peak. Anchor your boundaries before saying yes to every stage.',
    fireCycle2026Zh:
      '木火通明之象大盛，個人魅力、審美變現與社交破圈力拉滿；關鍵在於先立邊界再給溫柔，別讓高頻社交抽乾心神。',
    strikeMoveEn: 'Leverage strategic alliances and aesthetic differentiation rather than brute-force competition.',
    strikeMoveZh: '用審美溢價與高勢能聯盟破局，絕不在低維度的體力內捲裡消耗自己。',
    relationalTrapEn: 'Testing whether someone can read your silence instead of stating your boundary in one clean sentence.',
    relationalTrapZh: '期待對方讀懂你的欲言又止，不如在第一時間溫和而堅定地亮出底線。',
  },
  {
    slug: 'bing-fire',
    hanzi: '丙火',
    pinyin: 'Bing Fire',
    elementEn: 'Fire',
    polarityEn: 'Yang',
    titleEn: 'Bing Solar Fire — 2026–2027 Timing & Psychological Architecture',
    titleZh: '丙火烈日朝陽 · 2026–2027 丙午丁未流年擇時專刊',
    archetypeEn: 'The Sovereign Sun',
    archetypeZh: '普照破霧的烈日朝陽',
    westernParallelEn: 'Leo Solar Magnetism × Sagittarian Candor',
    westernParallelZh: '獅子太陽氣場 × 射手坦蕩格局',
    daylightSpineEn:
      'Radiant, allergic to petty politics, and invigorating to everyone in orbit. Bing Fire brings instant clarity to stagnant rooms.',
    daylightSpineZh:
      '光明磊落、感染力極強，天生厭惡陰暗算計，只要站在場中央就能點燃整個團隊的推進動能。',
    twoAmShadowEn:
      'The sun illuminates everyone else yet has nowhere to hide its own exhaustion—leading to sudden cold shutdowns after weeks of over-giving.',
    twoAmShadowZh:
      '習慣照亮所有人卻不擅長處理自己的陰影，往往在透支發光後突然一秒斷電、關門冷卻。',
    fireCycle2026En:
      'Peer & Rival Fire peaks in 2026–2027. Competition intensifies alongside massive stage amplification—protect cash flow (Metal) and ground decisions in cool Water strategy.',
    fireCycle2026Zh:
      '比劫烈火疊加羊刃氣場，舞台聚光燈與同業競爭同步放大十倍——切忌情緒化衝動拍板或盲目擴張，守住現金流與冷靜軍師（水金）即能獨佔鰲頭。',
    strikeMoveEn: 'Command the narrative upfront, but insist on written terms and disciplined capital reserves.',
    strikeMoveZh: '台前大膽掌握話語權，台後嚴守財務紀律與白紙黑字條款，不為面子買單。',
    relationalTrapEn: 'Burning hot in week one, then mistaking normal calm for loss of spark.',
    relationalTrapZh: '熱度來得快、對敷衍零容忍，需分辨「平靜的深情」與「冷淡」的區別。',
  },
  {
    slug: 'ding-fire',
    hanzi: '丁火',
    pinyin: 'Ding Fire',
    elementEn: 'Fire',
    polarityEn: 'Yin',
    titleEn: 'Ding Starlight & Forge Fire — 2026–2027 Timing Guide',
    titleZh: '丁火星燭爐火 · 2026–2027 丙午丁未流年擇時專刊',
    archetypeEn: 'The Midnight Forge & Alchemist’s Candle',
    archetypeZh: '暗夜淬劍的星燭爐火',
    westernParallelEn: 'Scorpio X-Ray Depth × Mercurial Precision',
    westernParallelZh: '天蠍洞察穿透力 × 水星精密專注',
    daylightSpineEn:
      'Focused, surgical, and quietly hypnotic. Unlike the broad midday sun, Ding Fire concentrates heat onto a single point strong enough to smelt raw metal.',
    daylightSpineZh:
      '外斂內熾、洞察入微，不像烈日鋪張，卻能把所有能量聚焦在一點，於無人看懂處淬鍊出真金。',
    twoAmShadowEn:
      'Mental hyper-vigilance at 2 AM—replaying micro-expressions and future contingencies long after everyone else is asleep.',
    twoAmShadowZh:
      '直覺準得驚人卻也最容易在深夜精神內耗，反覆推演別人一個眼神背後的潛台詞。',
    fireCycle2026En:
      'Strong backing warmth elevates your stamina and leverage, yet rival Bing sunlight can temporarily steal surface credit—lock in IP ownership early.',
    fireCycle2026Zh:
      '得祿旺火助陣，底氣與執行耐力大幅躍升；唯防「丙奪丁光」（做實事被高調者搶風頭），務必提前鎖定署名權與核心資產歸屬。',
    strikeMoveEn: 'Specialize in the high-margin bottleneck nobody else has the patience to master.',
    strikeMoveZh: '深耕高門檻、高溢價的核心技術或精神產品，用不可替代性取代人情消耗。',
    relationalTrapEn: 'Silently deducting points in your head until you vanish without warning.',
    relationalTrapZh: '在心裡默默扣分直到徹底冷卻退場，對方甚至不知道哪一秒失去了你。',
  },
  {
    slug: 'wu-earth',
    hanzi: '戊土',
    pinyin: 'Wu Earth',
    elementEn: 'Earth',
    polarityEn: 'Yang',
    titleEn: 'Wu Mountain Earth — 2026–2027 Timing & Psychological Architecture',
    titleZh: '戊土高山城垣 · 2026–2027 丙午丁未流年擇時專刊',
    archetypeEn: 'The Sovereign Mountain Ridge',
    archetypeZh: '鎮守一方的高山城垣',
    westernParallelEn: 'Capricorn Institutional Gravity × Fixed Taurus Endurance',
    westernParallelZh: '摩羯結構定力 × 金牛厚重承載',
    daylightSpineEn:
      'Unshakeable under crisis, trustworthy with high stakes, and naturally gravitational. People anchor their panic against your calm.',
    daylightSpineZh:
      '沉穩厚重、信用極高，越在兵荒馬亂的危局裡越顯定海神針本色，天生適合掌管大盤與長期複利資產。',
    twoAmShadowEn:
      'Delaying necessary pivots out of loyalty to sunk cost—waiting until everything feels 100% ready while the window quietly closes.',
    twoAmShadowZh:
      '最致命的暗礁是用「穩重、負責任」包裝對改變的遲疑，總想等萬全準備才動身，卻險些錯過換道窗口。',
    fireCycle2026En:
      '2026–2027 Fire acts as powerful Resource Seal (Yin) energy feeding Wu Earth—credentials, institutional backing, and authority rise, while parched mountain earth urgently needs Wood action and Water flow so thought turns into execution.',
    fireCycle2026Zh:
      '丙午丁未強印生身，貴人背書、平台授權與品牌公信力齊聚；但火炎土燥最忌「想得太滿、動得太慢」，必須主動引入清泉與破土行動（金水流通），把思慮立刻落地為簽約成果。',
    strikeMoveEn: 'Stop over-preparing; convert your accumulated reputation into an equity or leadership seat now.',
    strikeMoveZh: '停止無止境的「再準備一下」，立刻把過去四年的口碑籌碼兌現為更高階的席位或新賽道主導權。',
    relationalTrapEn: 'Offering material reliability while keeping your vulnerable inner room locked shut.',
    relationalTrapZh: '給足了責任與安穩，卻把真實的脆弱鎖在城牆深處，讓人敬重卻難以走進。',
  },
  {
    slug: 'ji-earth',
    hanzi: '己土',
    pinyin: 'Ji Earth',
    elementEn: 'Earth',
    polarityEn: 'Yin',
    titleEn: 'Ji Garden Earth — 2026–2027 Timing & Psychological Architecture',
    titleZh: '己土田園沃壤 · 2026–2027 丙午丁未流年擇時專刊',
    archetypeEn: 'The Cultivated Orchard & Master Curator',
    archetypeZh: '孕育萬物的田園沃壤',
    westernParallelEn: 'Virgo Craftsmanship × Cancerian Nurturing Intelligence',
    westernParallelZh: '處女精細策展 × 巨蟹包容滋養',
    daylightSpineEn:
      'Fertile, detail-literate, and quietly indispensable. Ji Earth turns scattered raw talent and chaotic ideas into repeatable, thriving systems.',
    daylightSpineZh:
      '細膩周全、極擅整合與孵化，能把零散的人脈與粗糙的靈感培育成真正結果的商業與生活系統。',
    twoAmShadowEn:
      'Absorbing everyone else’s unfinished mess until your own soil grows dry and unappreciated.',
    twoAmShadowZh:
      '太習慣替別人兜底收拾殘局，深夜回神才發現自己的主線被切得支離破碎。',
    fireCycle2026En:
      'Strong Fire warms Ji Earth into high output readiness, yet excess heat dries fertile soil—guard rest rituals and prioritize projects that pay compounding equity, not thankless service.',
    fireCycle2026Zh:
      '印綬生扶有力，進修升遷與長輩貴人運走強；唯防燥土失潤，務必拒絕無回報的情緒勞動，只深耕能長出複利果實的核心田地。',
    strikeMoveEn: 'Transition from behind-the-scenes fixer to named owner of the platform or product.',
    strikeMoveZh: '從幕後兜底者走向台前持份者，讓每一分心力都沉澱在屬於你自己的資產池裡。',
    relationalTrapEn: 'Over-accommodating a partner, then feeling unseen when they take it as baseline.',
    relationalTrapZh: '過度照顧與遷就反而養出對方的理所當然，適度留白才能喚醒雙向奔赴。',
  },
  {
    slug: 'geng-metal',
    hanzi: '庚金',
    pinyin: 'Geng Metal',
    elementEn: 'Metal',
    polarityEn: 'Yang',
    titleEn: 'Geng Forged Blade Metal — 2026–2027 Timing Guide',
    titleZh: '庚金鍛劍剛鐵 · 2026–2027 丙午丁未流年擇時專刊',
    archetypeEn: 'The Unforged Ore & Tempered Broadsword',
    archetypeZh: '百煉成鋒的破局剛金',
    westernParallelEn: 'Mars Decisive Cut × Aquarian Structural Principle',
    westernParallelZh: '火星果決斬斷 × 水瓶冷峻原則',
    daylightSpineEn:
      'Crisp, loyal, and built for high-pressure turnarounds. Raw Geng Metal actually requires fire and friction to become an unforgettable blade.',
    daylightSpineZh:
      '決斷明快、重義守諾，天生為解決硬仗而生——未經烈火淬鍊只是頑鐵，越遇高壓考驗越見鋒芒。',
    twoAmShadowEn:
      'Cutting ties or speaking with surgical bluntness when hurt, leaving zero room for repair even when you still care deeply.',
    twoAmShadowZh:
      '受傷時本能亮出冷硬刀鋒一刀兩斷，明明心裡在乎，嘴上卻不留半寸轉圜餘地。',
    fireCycle2026En:
      '2026–2027 brings peak Forging Fire (Seven Killings & Direct Officer). Expect major career responsibility, executive crucible tests, and status upgrades—channel pressure into disciplined mastery rather than reactive conflict.',
    fireCycle2026Zh:
      '正迎「火煉真金」官殺大年！職權躍遷、高難度破局任務與外界審視同步壓頂——這正是庚金一生最關鍵的成器之機，扛住紀律與壓力即能一戰封神。',
    strikeMoveEn: 'Step directly into the hardest mandate in your organization; negotiate authority proportional to the heat.',
    strikeMoveZh: '主動接下別人不敢碰的硬骨頭專案，同時在談判桌上鎖定與責任對等的實權與回報。',
    relationalTrapEn: 'Treating vulnerability like a courtroom debate that has to be won.',
    relationalTrapZh: '把親密溝通當成辯論賽去贏道理，放下勝負心才能贏回溫度。',
  },
  {
    slug: 'xin-metal',
    hanzi: '辛金',
    pinyin: 'Xin Metal',
    elementEn: 'Metal',
    polarityEn: 'Yin',
    titleEn: 'Xin Cut-Jewel Metal — 2026–2027 Timing & Psychological Architecture',
    titleZh: '辛金珠玉霜刃 · 2026–2027 丙午丁未流年擇時專刊',
    archetypeEn: 'The Cut Diamond & Precision Scalpel',
    archetypeZh: '清貴挑剔的珠玉霜刃',
    westernParallelEn: 'Venusian Luxury Taste × Saturnian Exacting Standards',
    westernParallelZh: '金星高奢品味 × 土星極致標準',
    daylightSpineEn:
      'Refined, crystalline, and allergic to mediocrity. Xin Metal spots the single flawed stitch in a tapestry within three seconds.',
    daylightSpineZh:
      '品味清貴、直覺鋒利，對平庸與虛偽零容忍，一眼就能刺穿任何包裝精美的漏洞。',
    twoAmShadowEn:
      'Perfectionism acting as a velvet cage—holding back your work or heart because reality never feels pristine enough.',
    twoAmShadowZh:
      '用極致挑剔建立安全護城河，有時因為害怕「不夠完美」而遲遲不肯把自己真正推上牌桌。',
    fireCycle2026En:
      'Unlike raw Geng ore, delicate Xin jewelry dislikes excessive furnace heat without cooling Water (Ren/Gui). In 2026–2027, Bing-Xin combination brings high-profile invitations, while intense pressure demands selective boundaries—say no to chaotic rooms.',
    fireCycle2026Zh:
      '辛金珠玉最喜壬水淘洗、忌烈火過熔。丙午年逢「丙辛合」易有高規格合作、職位邀約或正緣牽引，但丁未年七殺火旺，務必遠離混亂消耗的團隊，以清涼智謀（食傷水）化解高壓。',
    strikeMoveEn: 'Accept high-prestige alliances (Bing-Xin synergy) while fiercely protecting your creative autonomy.',
    strikeMoveZh: '善用「丙辛合」借勢高階平台與貴人合約，但絕不簽署犧牲審美主導權的賣身契。',
    relationalTrapEn: 'Expecting unspoken crystalline perfection and freezing cold at the first clumsy human mistake.',
    relationalTrapZh: '對伴侶抱持水晶般無瑕的期待，一旦發現瑕疵便瞬間結冰抽離。',
  },
  {
    slug: 'ren-water',
    hanzi: '壬水',
    pinyin: 'Ren Water',
    elementEn: 'Water',
    polarityEn: 'Yang',
    titleEn: 'Ren Oceanic Water — 2026–2027 Timing & Psychological Architecture',
    titleZh: '壬水江河滄海 · 2026–2027 丙午丁未流年擇時專刊',
    archetypeEn: 'The Deep Ocean Current',
    archetypeZh: '奔湧破界的江河滄海',
    westernParallelEn: 'Uranian Strategic Speed × Neptunian Depth',
    westernParallelZh: '天王星破界思維 × 海王星深海格局',
    daylightSpineEn:
      'Expansive, fast-moving, and cross-disciplinary. Ren Water sees macroeconomic and human currents three moves ahead of static thinkers.',
    daylightSpineZh:
      '思維奔逸、格局宏大，天生擅長跨界資源調度與宏觀趨勢捕捉，絕不甘於一成不變的死水池塘。',
    twoAmShadowEn:
      'Flowing everywhere at once—keeping five escape hatches open so you never have to risk being trapped by one definitive commitment.',
    twoAmShadowZh:
      '因為害怕被困住而同時保留五條退路，深夜看似自由，實則因缺乏一道堤壩聚焦而感到漂泊。',
    fireCycle2026En:
      '2026–2027 Fire represents peak Wealth & Asset expansion for Ren Water (Oceanic Water reflecting Solar Fire). Revenue, market reach, and deal velocity surge, provided your Metal/Water roots stay strong enough to hold the prize.',
    fireCycle2026Zh:
      '逢丙午丁未雙財大年，正是古典子平最推崇的「水輔陽光、江河映日」大象！商業變現、大額交易與破圈機會迎來爆發窗口；核心判準只有一條——收攏戰線築堤蓄水，身強方能擔大財。',
    strikeMoveEn: 'Channel your ocean into ONE high-leverage commercial sluice gate rather than five scattered side bets.',
    strikeMoveZh: '砍掉分散精力的支流副線，把全部流量與籌碼收束進一條最高賠率的主航道。',
    relationalTrapEn: 'Mistaking restlessness for freedom whenever intimacy asks for an anchor.',
    relationalTrapZh: '每當關係進入深水承諾期便本能想逃向遠方，需分清「真自由」與「逃避親密」。',
  },
  {
    slug: 'gui-water',
    hanzi: '癸水',
    pinyin: 'Gui Water',
    elementEn: 'Water',
    polarityEn: 'Yin',
    titleEn: 'Gui Mist & Spring Rain Water — 2026–2027 Timing Guide',
    titleZh: '癸水雨露甘霖 · 2026–2027 丙午丁未流年擇時專刊',
    archetypeEn: 'The Morning Mist & Subterranean Spring',
    archetypeZh: '潤物通靈的雨露甘霖',
    westernParallelEn: 'Lunar Psychic Radar × Plutonian Quiet Transformation',
    westernParallelZh: '月亮通靈直覺 × 冥王星暗線翻盤力',
    daylightSpineEn:
      'Soft on the surface, unstoppable underground. Gui Water senses subtle shifts in power, mood, and market sentiment weeks before data confirms them.',
    daylightSpineZh:
      '至柔卻至深，直覺敏銳到近乎通靈，總能在數據尚未顯現之前，提前嗅到人心與局勢的暗流轉向。',
    twoAmShadowEn:
      'Evaporating into emotional fog when absorbing too much external heat—carrying unspoken intuition nobody around you is subtle enough to hear.',
    twoAmShadowZh:
      '共情力太深導致容易吸收周遭的焦慮與低氣壓，在凌晨兩點化作一場無人知曉的內心濃霧。',
    fireCycle2026En:
      'Intense 2026–2027 Fire brings asymmetric financial & career breakthroughs (Direct & Indirect Wealth), yet blazing sun can evaporate unrooted mist—lean on trustworthy partnerships and Metal systems to condense your intuition into durable wealth.',
    fireCycle2026Zh:
      '財星高照、丁癸激盪，極易出現跨界變現、副業轉正或非對稱財富機遇；但強火易熬乾無根雨露，切忌單打獨鬥硬扛高壓，借力制度系統與可靠合夥人（金印生水）方能穩穩落袋。',
    strikeMoveEn: 'Productize your intuition into a system or advisory asset so revenue does not depend on raw emotional hours.',
    strikeMoveZh: '把你最值錢的直覺與洞察封裝成可複用的產品或方法論，別用肉身情緒去換單次收入。',
    relationalTrapEn: 'Dissolving your own needs into your partner’s storyline until you feel invisible.',
    relationalTrapZh: '像雨水一樣無聲融入對方的劇本裡，記得先守住自己的容器與名字。',
  },
];

export function getDayMasterBySlug(slug: string): DayMasterAlmanacEntry | undefined {
  return DAY_MASTER_ALMANAC.find((d) => d.slug === slug);
}
