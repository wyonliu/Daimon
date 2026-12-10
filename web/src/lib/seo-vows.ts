export interface ElementVowGuide {
  slug: string;
  elementEn: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
  elementZh: string;
  hz: number;
  soundscapeZh: string;
  soundscapeEn: string;
  titleZh: string;
  titleEn: string;
  summaryZh: string;
  summaryEn: string;
  shadowTrapZh: string;
  shadowTrapEn: string;
  strikeCueZh: string;
  strikeCueEn: string;
}

export const ELEMENT_VOW_GUIDES: ElementVowGuide[] = [
  {
    slug: 'wood',
    elementEn: 'Wood',
    elementZh: '木',
    hz: 432,
    soundscapeZh: '晨林松風 · 432 Hz 生發諧波',
    soundscapeEn: 'Pine Breeze & 432 Hz Growth Chimes',
    titleZh: '喜木命主心願顯化與天時立願指南（寅卯時破局法）',
    titleEn: 'Wood-Element Vow Timing & 432 Hz Manifestation Guide',
    summaryZh: '本命喜木者最忌在枯竭焦慮中硬推結果。以 432 Hz 晨林松風舒展肝膽氣機，在寅時（03–05）與卯時（05–07）或甲乙木流日播下新事業與破局種子。',
    summaryEn: 'Seekers whose natal chart favors Wood thrive on organic expansion rather than rigid force. Entrain with 432 Hz pine-wind harmonics and execute key career or creative vows on Jia/Yi Wood days.',
    shadowTrapZh: '凌晨兩點容易因「進度不如預期」而否定整棵正在紮根的樹。',
    shadowTrapEn: 'Uprooting a healthy seed at 2 AM simply because early growth happens underground.',
    strikeCueZh: '首選甲、乙流日之卯時（05:00–07:00）或巳時（09:00–11:00）發出關鍵提案。',
    strikeCueEn: 'Launch proposals or creative pitches during Mao (05:00–07:00) or Si (09:00–11:00) hours on Wood days.',
  },
  {
    slug: 'fire',
    elementEn: 'Fire',
    elementZh: '火',
    hz: 396,
    soundscapeZh: '子夜爐火 · 396 Hz 琥珀暖頻',
    soundscapeEn: 'Midnight Hearth & 396 Hz Amber Drone',
    titleZh: '喜火命主九紫離火運心願迴響與曝光破局指南',
    titleEn: 'Fire-Element Period-9 Vow Timing & 396 Hz Presence Guide',
    summaryZh: '喜火命主借九紫離火大運之勢，核心在於「敢於被看見」。以 396 Hz 爐火暖頻釋放羞怯與冒名頂替感，於巳午火旺吉時公開亮劍。',
    summaryEn: 'Fire-favorable charts align naturally with Period-9 Li-Fire visibility. Use 396 Hz hearth warmth to dissolve visibility fear and step onto stage during Si/Wu daytime peaks.',
    shadowTrapZh: '三分鐘熱度後在深夜陷入「怕被評判」的退縮迴路。',
    shadowTrapEn: 'Oscillating between bold inspiration and sudden 2 AM fear of public judgment.',
    strikeCueZh: '首選丙、丁流日之巳時（09:00–11:00）或午時（11:00–13:00）公開發聲、路演與表白。',
    strikeCueEn: 'Publish, pitch, or initiate heart-to-heart conversations during Si (09:00–11:00) or Wu (11:00–13:00).',
  },
  {
    slug: 'earth',
    elementEn: 'Earth',
    elementZh: '土',
    hz: 256,
    soundscapeZh: '陶缽微雨 · 256 Hz 大地定錨頌缽',
    soundscapeEn: 'Terracotta Bowl & 256 Hz Grounding Rain',
    titleZh: '喜土命主居所置業、資產定錨與心願還願指南',
    titleEn: 'Earth-Element Sanctuary, Wealth & 256 Hz Grounding Vow Guide',
    summaryZh: '喜土者以「厚載與信用」顯化長期複利。256 Hz 陶缽微雨能迅速平息懸浮焦慮，在辰戌丑未四季土旺窗口敲定居所、契約與長期承諾。',
    summaryEn: 'Earth-favorable charts manifest through compounding trust and physical containers. Ground your nervous system at 256 Hz before signing leases, equity deals, or long-term commitments.',
    shadowTrapZh: '過度承擔他人情緒與責任，導致自己的心願被無限期推遲。',
    shadowTrapEn: 'Carrying everyone else’s emergencies while postponing your own sanctuary.',
    strikeCueZh: '首選戊、己流日之辰時（07:00–09:00）或未時（13:00–15:00）落實簽約與置業決策。',
    strikeCueEn: 'Finalize contracts, property decisions, and foundational routines during Chen (07:00–09:00) or Wei (13:00–15:00).',
  },
  {
    slug: 'metal',
    elementEn: 'Metal',
    elementZh: '金',
    hz: 528,
    soundscapeZh: '空谷清磬 · 528 Hz 晶透斷捨泛音',
    soundscapeEn: 'Alpine Singing Bell & 528 Hz Clarity',
    titleZh: '喜金命主精準決斷、談判籌碼與言靈刻印指南',
    titleEn: 'Metal-Element Precision Negotiation & 528 Hz Vow Guide',
    summaryZh: '喜金命主的心願往往在「砍掉冗餘」的那一刻成真。528 Hz 空谷清磬幫你澄明邊界，於申酉金旺時辰乾淨定價、談判與止損。',
    summaryEn: 'Metal-favorable charts unlock breakthroughs through subtraction and crisp boundaries. Let 528 Hz crystalline harmonics clear mental fog before pricing, negotiating, or cutting dead weight.',
    shadowTrapZh: '完美主義導致遲遲不肯發出第一版，在腦內反覆自我審判。',
    shadowTrapEn: 'Perfectionist paralysis that delays shipping or asking for your true worth.',
    strikeCueZh: '首選庚、辛流日之申時（15:00–17:00）或酉時（17:00–19:00）拍板定價與關鍵談判。',
    strikeCueEn: 'Execute negotiations, pricing Terms, and decisive boundaries during Shen (15:00–17:00) or You (17:00–19:00).',
  },
  {
    slug: 'water',
    elementEn: 'Water',
    elementZh: '水',
    hz: 288,
    soundscapeZh: '深海潮汐 · 0.08 Hz 迷走神經慢呼吸',
    soundscapeEn: 'Deep Ocean Swell & 0.08 Hz Vagal Entrainment',
    titleZh: '喜水命主子夜潛意識迴響（SATS）與跨界破局指南',
    titleEn: 'Water-Element SATS Night Echo & Vagal Tidal Vow Guide',
    summaryZh: '喜水者擁有極強的直覺與滲透力。0.08 Hz（每分鐘 6 次呼吸）深海潮汐專為睡前 SATS 臨睡狀態設計，讓本我言靈在亥子水旺之夜直達潛意識。',
    summaryEn: 'Water-favorable charts move like deep currents around rigid obstacles. Our 0.08 Hz (6 breaths/min) ocean swell entrains SATS pre-sleep calm during Hai and Zi night windows.',
    shadowTrapZh: '思慮過載與深夜反芻，把直覺耗散在無邊際的假設裡。',
    shadowTrapEn: 'Over-rumination at night that scatters intuition across ten competing what-ifs.',
    strikeCueZh: '於亥時（21:00–23:00）聽本我言靈入眠養神，並於壬、癸流日申時（15:00–17:00）順勢破局。',
    strikeCueEn: 'Imprint your own-voice vow during Hai (21:00–23:00) before sleep and strike smoothly on Ren/Gui Water afternoons.',
  },
];
