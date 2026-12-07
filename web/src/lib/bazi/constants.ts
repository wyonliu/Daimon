// 天干 Heavenly Stems
export const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
export const STEMS_PINYIN = ['Jiǎ', 'Yǐ', 'Bǐng', 'Dīng', 'Wù', 'Jǐ', 'Gēng', 'Xīn', 'Rén', 'Guǐ'] as const;
export const STEMS_EN = ['Yang Wood', 'Yin Wood', 'Yang Fire', 'Yin Fire', 'Yang Earth', 'Yin Earth', 'Yang Metal', 'Yin Metal', 'Yang Water', 'Yin Water'] as const;

// 地支 Earthly Branches
export const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;
export const BRANCHES_PINYIN = ['Zǐ', 'Chǒu', 'Yín', 'Mǎo', 'Chén', 'Sì', 'Wǔ', 'Wèi', 'Shēn', 'Yǒu', 'Xū', 'Hài'] as const;
export const BRANCHES_ANIMAL = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'] as const;
export const BRANCHES_ANIMAL_CN = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'] as const;

// 五行 Five Elements — Quiet-Luxury Palette & Geometric Glyphs (zero cheap emojis)
export const FIVE_ELEMENTS = ['木', '火', '土', '金', '水'] as const;
export const ELEMENTS_EN = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'] as const;
export const ELEMENTS_COLOR = ['#4A8B71', '#C85A48', '#B8955A', '#D4BA82', '#4F759B'] as const;
// Kept as `ELEMENTS_EMOJI` export name for backward compatibility, using refined geometric/classical glyphs instead of cartoon emojis
export const ELEMENTS_EMOJI = ['◈', '△', '□', '○', '≈'] as const;

// 天干对应五行
export const STEM_ELEMENT: Record<string, number> = {
  '甲': 0, '乙': 0,  // 木 Wood
  '丙': 1, '丁': 1,  // 火 Fire
  '戊': 2, '己': 2,  // 土 Earth
  '庚': 3, '辛': 3,  // 金 Metal
  '壬': 4, '癸': 4,  // 水 Water
};

// 天干阴阳
export const STEM_POLARITY: Record<string, 'yang' | 'yin'> = {
  '甲': 'yang', '乙': 'yin',
  '丙': 'yang', '丁': 'yin',
  '戊': 'yang', '己': 'yin',
  '庚': 'yang', '辛': 'yin',
  '壬': 'yang', '癸': 'yin',
};

// 地支对应五行
export const BRANCH_ELEMENT: Record<string, number> = {
  '寅': 0, '卯': 0,  // 木 Wood
  '巳': 1, '午': 1,  // 火 Fire
  '辰': 2, '未': 2, '丑': 2, '戌': 2,  // 土 Earth
  '申': 3, '酉': 3,  // 金 Metal
  '亥': 4, '子': 4,  // 水 Water
};

// 地支藏干 (Hidden Stems in Branches: [本气, 中气, 余气]) & 权重比例
export const BRANCH_HIDDEN_STEMS: Record<string, string[]> = {
  '子': ['癸'],
  '丑': ['己', '癸', '辛'],
  '寅': ['甲', '丙', '戊'],
  '卯': ['乙'],
  '辰': ['戊', '乙', '癸'],
  '巳': ['丙', '庚', '戊'],
  '午': ['丁', '己'],
  '未': ['己', '丁', '乙'],
  '申': ['庚', '壬', '戊'],
  '酉': ['辛'],
  '戌': ['戊', '辛', '丁'],
  '亥': ['壬', '甲'],
};

export const BRANCH_HIDDEN_WEIGHTS: Record<string, number[]> = {
  '子': [1.0],
  '丑': [0.6, 0.25, 0.15],
  '寅': [0.6, 0.25, 0.15],
  '卯': [1.0],
  '辰': [0.6, 0.25, 0.15],
  '巳': [0.6, 0.25, 0.15],
  '午': [0.7, 0.3],
  '未': [0.6, 0.25, 0.15],
  '申': [0.6, 0.25, 0.15],
  '酉': [1.0],
  '戌': [0.6, 0.25, 0.15],
  '亥': [0.7, 0.3],
};

// 十二长生 (Twelve Life Stages — 阴阳顺逆真法)
export const CHANGSHENG_CN = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'] as const;
export const CHANGSHENG_EN = [
  'Birth', 'Bathing', 'Crowning', 'Officialdom', 'Peak', 'Decline',
  'Fragility', 'Stillness', 'Vault', 'Renewal', 'Conception', 'Nurturing',
] as const;

// Starting branch index in EARTHLY_BRANCHES for each stem's 长生 (Yang forward +1, Yin backward -1)
export const CHANGSHENG_START_BRANCH: Record<string, { startIdx: number; dir: 1 | -1 }> = {
  '甲': { startIdx: 11, dir: 1 },  // 亥顺行
  '乙': { startIdx: 6, dir: -1 },  // 午逆行
  '丙': { startIdx: 2, dir: 1 },   // 寅顺行
  '丁': { startIdx: 9, dir: -1 },  // 酉逆行
  '戊': { startIdx: 2, dir: 1 },   // 寅顺行（火土同宫）
  '己': { startIdx: 9, dir: -1 },  // 酉逆行
  '庚': { startIdx: 5, dir: 1 },   // 巳顺行
  '辛': { startIdx: 0, dir: -1 },  // 子逆行
  '壬': { startIdx: 8, dir: 1 },   // 申顺行
  '癸': { startIdx: 3, dir: -1 },  // 卯逆行
};

export function getChangSheng(stem: string, branch: string): { cn: string; en: string; index: number } {
  const rule = CHANGSHENG_START_BRANCH[stem];
  const bIdx = (EARTHLY_BRANCHES as readonly string[]).indexOf(branch);
  if (!rule || bIdx < 0) return { cn: '养', en: 'Nurturing', index: 11 };
  const idx = ((bIdx - rule.startIdx) * rule.dir + 120) % 12;
  return { cn: CHANGSHENG_CN[idx], en: CHANGSHENG_EN[idx], index: idx };
}

// 十神 Ten Gods — Classical Labels + Jargon-Free Native Dual-Track Archetypes
export const TEN_GODS_CN = ['比肩', '劫财', '食神', '伤官', '偏财', '正财', '七杀', '正官', '偏印', '正印'] as const;
export const TEN_GODS_EN = [
  'Companion', 'Rob Wealth', 'Eating God', 'Hurting Officer',
  'Indirect Wealth', 'Direct Wealth', 'Seven Killings', 'Direct Officer',
  'Indirect Resource', 'Direct Resource',
] as const;
export const TEN_GODS_SHORT = ['比', '劫', '食', '伤', '偏财', '正财', '七杀', '正官', '偏印', '正印'] as const;

/** Native contemporary English archetypes (The Pattern / CHANI register — zero awkward literalisms) */
export const TEN_GODS_ARCHETYPE_EN: Record<string, { title: string; subtitle: string }> = {
  '比肩': { title: 'Sovereign Autonomy', subtitle: 'Self-directed spine, equal footing, boundary clarity' },
  '劫财': { title: 'Catalyst & Contender', subtitle: 'Competitive magnetism, resource leverage, bold alliance' },
  '食神': { title: 'Effortless Craft', subtitle: 'Sensory intelligence, generous creation, unhurried mastery' },
  '伤官': { title: 'The Iconoclast', subtitle: 'Incisive critique, convention-breaking expression, electric originality' },
  '偏财': { title: 'Asymmetric Venture', subtitle: 'Pattern-spotting, fluid capital, wide-horizon timing' },
  '正财': { title: 'Compounding Stewardship', subtitle: 'Tangible Craft, durable commitment, grounded execution' },
  '七杀': { title: 'Crucible Drive', subtitle: 'Grace under high-stakes pressure, decisive command, instinct' },
  '正官': { title: 'Architectural Order', subtitle: 'Institutional trust, principled structure, long-arc authority' },
  '偏印': { title: 'Oblique Perception', subtitle: 'X-ray intuition, solitary synthesis, non-linear breakthroughs' },
  '正印': { title: 'Sanctuary & Lineage', subtitle: 'Deep intellectual grounding, protective mentorship, inner calm' },
};

/** 去黑话现代心理与气机转译（中文主视图使用） */
export const TEN_GODS_ARCHETYPE_ZH: Record<string, { title: string; subtitle: string }> = {
  '比肩': { title: '定力與主場感', subtitle: '獨立判斷、平視同儕、不輕易讓渡個人邊界' },
  '劫财': { title: '破局與爭鋒力', subtitle: '高能量博弈、資源調度敏銳、須防情緒性透支' },
  '食神': { title: '鬆弛感與造物力', subtitle: '審美直覺豐沛、自然流淌的才華與生活質感' },
  '伤官': { title: '鋒芒與重構者', subtitle: '一眼看穿結構漏洞、拒絕平庸規則的創造張力' },
  '偏财': { title: '風口嗅覺與流動局', subtitle: '跨界資源整合、果斷捕捉非對稱機會' },
  '正财': { title: '長期複利與掌控感', subtitle: '重承諾、講實效、一步一印積累確定性資產' },
  '七杀': { title: '高壓破陣的決斷力', subtitle: '越到險境越清醒、把外部重壓鍛造成執行鋒刃' },
  '正官': { title: '秩序感與公信力', subtitle: '自帶章法與分寸、在規則體系內贏得長期主導權' },
  '偏印': { title: '側翼洞察與孤高直覺', subtitle: '跳出常規路徑、在獨處沉潛中打通底層邏輯' },
  '正印': { title: '底氣與精神護城河', subtitle: '厚積薄發的涵養力、內在安定感與貴人承托' },
};

export const TEN_GODS_MEANING: Record<string, string> = {
  '比肩': 'Autonomous agency, peer resonance, boundary integrity',
  '劫财': 'Competitive leverage, bold resource allocation, high-energy drive',
  '食神': 'Creative flow, sensory refinement, sustainable output',
  '伤官': 'Incisive originality, structural critique, expressive edge',
  '偏财': 'Asymmetric opportunity, network fluidity, decisive risk-taking',
  '正财': 'Compounding stewardship, tangible reliability, measured craft',
  '七杀': 'High-stakes execution, pressure transmutation, strategic command',
  '正官': 'Principled order, earned authority, long-horizon responsibility',
  '偏印': 'Non-linear intuition, solitary depth, pattern synthesis',
  '正印': 'Foundational wisdom, restorative sanctuary, enduring support',
};

// 纳音 Nayin (60 Jiazi cycle sounds)
export const NAYIN: Record<string, string> = {
  '甲子': '海中金', '乙丑': '海中金',
  '丙寅': '炉中火', '丁卯': '炉中火',
  '戊辰': '大林木', '己巳': '大林木',
  '庚午': '路旁土', '辛未': '路旁土',
  '壬申': '剑锋金', '癸酉': '剑锋金',
  '甲戌': '山头火', '乙亥': '山头火',
  '丙子': '涧下水', '丁丑': '涧下水',
  '戊寅': '城头土', '己卯': '城头土',
  '庚辰': '白蜡金', '辛巳': '白蜡金',
  '壬午': '杨柳木', '癸未': '杨柳木',
  '甲申': '泉中水', '乙酉': '泉中水',
  '丙戌': '屋上土', '丁亥': '屋上土',
  '戊子': '霹雳火', '己丑': '霹雳火',
  '庚寅': '松柏木', '辛卯': '松柏木',
  '壬辰': '长流水', '癸巳': '长流水',
  '甲午': '砂石金', '乙未': '砂石金',
  '丙申': '山下火', '丁酉': '山下火',
  '戊戌': '平地木', '己亥': '平地木',
  '庚子': '壁上土', '辛丑': '壁上土',
  '壬寅': '金箔金', '癸卯': '金箔金',
  '甲辰': '覆灯火', '乙巳': '覆灯火',
  '丙午': '天河水', '丁未': '天河水',
  '戊申': '大驿土', '己酉': '大驿土',
  '庚戌': '钗钏金', '辛亥': '钗钏金',
  '壬子': '桑柘木', '癸丑': '桑柘木',
  '甲寅': '大溪水', '乙卯': '大溪水',
  '丙辰': '沙中土', '丁巳': '沙中土',
  '戊午': '天上火', '己未': '天上火',
  '庚申': '石榴木', '辛酉': '石榴木',
  '壬戌': '大海水', '癸亥': '大海水',
};

export const NAYIN_EN: Record<string, string> = {
  '海中金': 'Submerged Gold',
  '炉中火': 'Kiln Flame',
  '大林木': 'Ancient Canopy Wood',
  '路旁土': 'Pathside Earth',
  '剑锋金': 'Tempered Blade Metal',
  '山头火': 'Summit Ember',
  '涧下水': 'Ravine Spring Water',
  '城头土': 'Rampart Earth',
  '白蜡金': 'Refined Ore Metal',
  '杨柳木': 'Supple Willow Wood',
  '泉中水': 'Artesian Well Water',
  '屋上土': 'Ridge Tile Earth',
  '霹雳火': 'Lightning Fire',
  '松柏木': 'Heartwood Pine',
  '长流水': 'Perennial River Water',
  '砂石金': 'Alluvial Gold',
  '山下火': 'Foothill Dusk Fire',
  '平地木': 'Meadow Timber',
  '壁上土': 'Plastered Wall Earth',
  '金箔金': 'Gilded Leaf Metal',
  '覆灯火': 'Lantern Hearth Fire',
  '天河水': 'Celestial Current',
  '大驿土': 'Highroad Earth',
  '钗钏金': 'Filigree Gold',
  '桑柘木': 'Mulberry Hardwood',
  '大溪水': 'Mountain Torrent Water',
  '沙中土': 'Dune Silt Earth',
  '天上火': 'Solar Zenith Fire',
  '石榴木': 'Pomegranate Wood',
  '大海水': 'Abyssal Ocean Water',
};
