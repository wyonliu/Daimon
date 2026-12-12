export interface AspectEastWestGuide {
  slug: string;
  angle: string;
  aspectZh: string;
  aspectEn: string;
  baziMirrorZh: string;
  baziMirrorEn: string;
  titleZh: string;
  titleEn: string;
  summaryZh: string;
  summaryEn: string;
  synastryDynamicZh: string;
  synastryDynamicEn: string;
  timing2027Zh: string;
  timing2027En: string;
  actionPlaybookZh: string;
  actionPlaybookEn: string;
  pitfallGuardZh: string;
  pitfallGuardEn: string;
  peakWindowZh: string;
  peakWindowEn: string;
}

export const ASPECT_EAST_WEST_GUIDES: AspectEastWestGuide[] = [
  {
    slug: 'conjunction',
    angle: '0°',
    aspectZh: '合相（0° 能量疊加）',
    aspectEn: 'Conjunction (0° Fusion)',
    baziMirrorZh: '伏吟 × 比和共振',
    baziMirrorEn: 'Fu Yin (Mirror Resonance) & Same-Element Amplification',
    titleZh: '占星合相（0°）× 八字伏吟比和：2027 丁未年能量倍增與同頻引爆指南',
    titleEn: 'Astrology Conjunction (0°) × BaZi Fu Yin: 2027 Resonance & Amplification Guide',
    summaryZh: '西盤 0° 合相把兩股行星力量焊成一體，東盤伏吟與比和則在流年把你的核心特質瞬間放大十倍——順用成王，逆用成執念。',
    summaryEn: 'A 0° Conjunction fuses two planetary drives into one unmistakable beam; Eastern Fu Yin and same-element resonance multiply your core signature tenfold in 2027.',
    synastryDynamicZh: '雙人合盤出現太陽/月亮/金星合相，往往一拍即合、磁場極強；但若同質能量過重，吵架時也會互相放大盲區。',
    synastryDynamicEn: 'Sun, Moon, or Venus conjunctions in synastry create instant magnetism and shared instinct, yet amplify shared blind spots whenever stress spikes.',
    timing2027Zh: '2027 丁未火羊年對原局帶「丁未」伏吟或火土成片者，是徹底聚焦單一長板、打透個人標籤的關鍵年；2 月水瓶日環食與 8 月獅子日全食都會直接觸發合相爆發點。',
    timing2027En: 'For charts holding Ding-Wei Fu Yin or concentrated Fire-Earth, 2027 demands going all-in on one signature strength—especially around the Feb Aquarius and Aug Leo eclipses.',
    actionPlaybookZh: '主動把時間與資源壓在最能代表你的單一旗艦項目上，用「高辨識度作品」承接流年放大的聚光燈。',
    actionPlaybookEn: 'Concentrate time and capital on one unmistakable flagship project so the amplified spotlight converts into durable authority.',
    pitfallGuardZh: '切忌在情緒上頭時與同頻對象硬碰硬，伏吟年份最忌自我重複與鑽牛角尖。',
    pitfallGuardEn: 'Avoid stubborn ego loops or repeating outdated habits; Fu Yin years punish tunnel vision just as fast as they reward focus.',
    peakWindowZh: '2027 年 2 月立春後、5–7 月火旺期與 8 月 2 日獅子日全食前後',
    peakWindowEn: 'Post-Feb Lichun, May–July Fire peak, and around the Aug 2 Leo Solar Eclipse',
  },
  {
    slug: 'trine',
    angle: '120°',
    aspectZh: '三分相（120° 順流拱相）',
    aspectEn: 'Trine (120° Effortless Flow)',
    baziMirrorZh: '三合局 × 六合貴人成局',
    baziMirrorEn: 'Three-Harmony (San He) & Six-Harmony (Liu He) Alliances',
    titleZh: '占星三分相（120°）× 八字三合六合：2027 丁未年借勢成局與資源複利指南',
    titleEn: 'Astrology Trine (120°) × BaZi San He & Liu He: 2027 Effortless Momentum Guide',
    summaryZh: '西盤 120° 三分相是天生的順風跑道，東盤「亥卯未三合木局」與「午未六合」則是 2027 丁未年最省力的借力成局密碼。',
    summaryEn: 'The 120° Trine offers frictionless natural flow; Eastern Hai-Mao-Wei Three-Harmony and Wu-Wei Six-Harmony form 2027’s highest-leverage alliance corridors.',
    synastryDynamicZh: '合盤中的三分相與三合局代表極低的溝通成本與天然默契，是長跑伴侶與十年合夥人最珍貴的緩衝墊。',
    synastryDynamicEn: 'Trines and San-He / Liu-He links in synastry deliver low-friction trust and effortless coordination—the ultimate cushion for decade-long bonds and partnerships.',
    timing2027Zh: '2027 丁未直接與日支「午」六合、與「亥卯」構成三合木局；凡命盤帶亥、卯、午者，今年人脈引薦、團隊協同與感情推進明顯順水推舟。',
    timing2027En: '2027 Ding-Wei locks Six-Harmony with Wu and Three-Harmony with Hai and Mao—accelerating warm introductions, smooth team execution, and committed bonds.',
    actionPlaybookZh: '別把順風當理所當然：趁阻力最小時主動敲定長期合約、擴大團隊合作並完成高價值產品上線。',
    actionPlaybookEn: 'Never coast on easy weather—lock in multi-year partnerships, scale distribution, and ship ambitious launches while friction is lowest.',
    pitfallGuardZh: '三分相與三合局最大的隱患是「過度安逸、拖延收網」，若不設明確交付死線，紅利容易悄悄流走。',
    pitfallGuardEn: 'The hidden trap of Trines and Harmony cycles is complacency; without hard deadlines, effortless tailwinds slip away unharvested.',
    peakWindowZh: '2027 年 3–4 月卯辰月、6 月午月與 11 月亥月合局旺期',
    peakWindowEn: 'March–April (Mao/Chen), June (Wu), and November 2027 (Hai) harmony peaks',
  },
  {
    slug: 'sextile',
    angle: '60°',
    aspectZh: '六分相（60° 機會啟發）',
    aspectEn: 'Sextile (60° Active Opportunity)',
    baziMirrorZh: '地支暗合 × 食傷生財相生',
    baziMirrorEn: 'Hidden Harmony (An He) & Productive Five-Element Flow',
    titleZh: '占星六分相（60°）× 八字暗合相生：2027 丁未年隱藏商機與跨界破圈指南',
    titleEn: 'Astrology Sextile (60°) × BaZi Hidden Harmony: 2027 Hidden Opportunity Playbook',
    summaryZh: '西盤 60° 六分相只給「敲門才開的機會」，東盤暗合與相生同理——2027 主動跨出半步的人，才能拿到暗流裡的超額回報。',
    summaryEn: 'A 60° Sextile unlocks only when you reach for it; paired with Eastern Hidden Harmony and productive generation, proactive movers capture 2027’s quietest upside.',
    synastryDynamicZh: '六分相與暗合常出現在「不同背景卻彼此欣賞」的跨界搭檔或低調升溫的關係裡，越一起共事越有火花。',
    synastryDynamicEn: 'Sextiles and Hidden Harmonies shine in cross-disciplinary duos and slow-burn romances whose chemistry deepens through shared creation.',
    timing2027Zh: '2027 下半年木星入處女與天王星雙子交織出大量細分技術與內容紅利，八字走相生運或帶暗合者極利副業變現、海外冷啟動與跨領域合作。',
    timing2027En: 'H2 2027 Jupiter in Virgo plus Uranus in Gemini opens niche craft and media arbitrage—ideal for side-project monetization and cross-border pilots.',
    actionPlaybookZh: '每週主動發出 3 封高質量破冰訊息或合作提案，用最小可行產品把靈感變成可收款的真實入口。',
    actionPlaybookEn: 'Send 3 high-signal outreach notes or collaboration pitches every week and turn raw ideas into live checkout pages fast.',
    pitfallGuardZh: '六分相不會自動掉餡餅，只停在收藏夾和腦內推演而不發球，機會視窗會在 60 天內關閉。',
    pitfallGuardEn: 'Sextiles never pay out passively—leaving ideas in bookmarks instead of shipping closes the window within 60 days.',
    peakWindowZh: '2027 年 4–5 月與 8 月下旬至 10 月金秋落地期',
    peakWindowEn: 'April–May and late August through October 2027 execution windows',
  },
  {
    slug: 'square',
    angle: '90°',
    aspectZh: '四分相（90° 刑克張力）',
    aspectEn: 'Square (90° Friction & Breakthrough)',
    baziMirrorZh: '地支三刑（丑未戌無恩之刑）× 官殺克身',
    baziMirrorEn: 'Three Punishments (Chou-Wei-Xu) & Pressure-Forged Mastery',
    titleZh: '占星四分相（90°）× 八字三刑破局：2027 丁未年高壓升級與防內耗化解指南',
    titleEn: 'Astrology Square (90°) × BaZi Three Punishments: 2027 Pressure-to-Breakthrough Guide',
    summaryZh: '西盤 90° 刑相與東盤「丑未戌三刑」都帶來無法忽視的摩擦，但史上幾乎所有躍遷與高薪換道，都是被這股張力逼出來的。',
    summaryEn: 'Both the 90° Square and the BaZi Chou-Wei-Xu Three Punishments create unmistakable friction—the exact torque that forces career leaps and structural upgrades.',
    synastryDynamicZh: '合盤帶四分相或三刑代表強烈吸引力伴隨控制與節奏拉扯，必須靠清晰分工與冷靜期把摩擦力轉成推進力。',
    synastryDynamicEn: 'Squares and Punishments in synastry mix magnetic intensity with pacing friction; clear domains and cool-off rules turn conflict into shared drive.',
    timing2027Zh: '2027 丁未年對原局已帶「丑」與「戌」者直接湊齊「丑未戌三刑」（土旺偏燥），直指權責重劃、合夥清算與健康作息警訊；用真太陽時鎖定食神制殺或金水降溫流月最為關鍵。',
    timing2027En: 'Charts already carrying Chou and Xu complete the Chou-Wei-Xu Earth Punishment in 2027—triggering contract renegotiation and burnout warnings unless cooled with Metal-Water timing.',
    actionPlaybookZh: '把所有模糊的口頭承諾改成書面 SLA 與里程碑，主動砍掉消耗最大的一項低效業務或關係，把摩擦轉為制度升級。',
    actionPlaybookEn: 'Replace verbal expectations with written milestones, cut your single biggest energy drain, and channel friction into system upgrades.',
    pitfallGuardZh: '嚴禁在盛夏火土最燥的 6–7 月與人正面翻臉或衝動辭職，先談好下家與退路再掀桌。',
    pitfallGuardEn: 'Never burn bridges or resign impulsively during the June–July Fire-Earth peak; secure your next runway before forcing a showdown.',
    peakWindowZh: '2027 年 8 月立秋後金水轉涼期（9–12 月化刑為權）',
    peakWindowEn: 'Post-Aug 2027 autumn cooling (Sept–Dec turns friction into authority)',
  },
  {
    slug: 'opposition',
    angle: '180°',
    aspectZh: '對分相（180° 正沖鏡像）',
    aspectEn: 'Opposition (180° Polarity & Breakthrough)',
    baziMirrorZh: '地支六沖（丑未正沖開財庫）',
    baziMirrorEn: 'Six Clashes (Chou-Wei Vault-Opening Clash)',
    titleZh: '占星對分相（180°）× 八字丑未正沖：2027 丁未年開庫進財、換城換道與止損指南',
    titleEn: 'Astrology Opposition (180°) × BaZi Chou-Wei Clash: 2027 Vault-Opening Guide',
    summaryZh: '西盤 180° 沖相逼你在兩極之間做選擇，東盤 2027「丑未正沖」則是典型的「不動則耗、順動開庫」大轉折窗口。',
    summaryEn: 'A 180° Opposition forces decisive polarity choices; in 2027, the Chou-Wei Clash is the classic “stagnate and drain, or move boldly and unlock the vault” pivot.',
    synastryDynamicZh: '合盤對分相像兩塊互相吸引的磁鐵，對方往往擁有你最缺的另一半能力，成敗取決於能否承認差異而非試圖改造對方。',
    synastryDynamicEn: 'Oppositions in synastry magnetize complementary strengths; longevity depends on honoring polarity instead of trying to convert your partner into yourself.',
    timing2027Zh: '2027 丁未對生肖牛、日支丑或大運在丑者構成「丑未正沖」：對身強喜土財者是「沖開財庫」的大額結算、換跑道與搬遷大年；對身弱者則提醒主動以小變動化解大震盪。',
    timing2027En: 'Ox zodiac and Chou Day-Branch charts hit the direct Chou-Wei Clash in 2027—opening wealth vaults, relocations, and pivots for strong charts while calling for proactive risk-capping for weaker ones.',
    actionPlaybookZh: '主動發起可控的「正沖式升級」——換城市、換業務模型、清倉舊庫存或重簽核心合約，搶在被動變局前掌握主導權。',
    actionPlaybookEn: 'Initiate deliberate change—relocate, pivot offers, liquidate dead inventory, or renegotiate flagship contracts—before external shifts force your hand.',
    pitfallGuardZh: '正沖之年最忌「既要又要、原地硬扛」，也忌在 2 月與 8 月日月食軸線上做情緒化決裂。',
    pitfallGuardEn: 'Avoid trying to cling to both sides of a contradiction or making reactive breakups directly on the Feb or Aug eclipse axes.',
    peakWindowZh: '2027 年 3 月卯月定調、8 月日食後破局與 12 月子月結算',
    peakWindowEn: 'March strategy lock, post-Aug eclipse pivot, and Dec 2027 settlement',
  },
  {
    slug: 'quincunx',
    angle: '150°',
    aspectZh: '梅花相（150° 錯頻微調）',
    aspectEn: 'Quincunx / Inconjunct (150° Recalibration)',
    baziMirrorZh: '地支相害（子未穿害）× 隱性損耗校正',
    baziMirrorEn: 'Six Harms (Zi-Wei Harm) & Precision Recalibration',
    titleZh: '占星梅花相（150°）× 八字子未相害：2027 丁未年防小人暗耗與精細調參指南',
    titleEn: 'Astrology Quincunx (150°) × BaZi Zi-Wei Harm: 2027 Anti-Friction Recalibration',
    summaryZh: '西盤 150° 梅花相與東盤 2027「子未相害」都不是驚天巨雷，而是最容易被忽略的「低頻錯位與情緒暗耗」——校準一次就能省下整年力氣。',
    summaryEn: 'Neither the 150° Quincunx nor 2027’s Zi-Wei Harm is a dramatic explosion; both are subtle misalignment leaks that drain energy until you recalibrate the interface.',
    synastryDynamicZh: '合盤出現梅花相或子未相害時，兩個人明明都想對彼此好，卻常因表達方式與作息節拍錯頻而互相委屈。',
    synastryDynamicEn: 'Quincunx and Zi-Wei Harm bonds often involve genuine care misfiring over mismatched timing, expectations, or unspoken assumptions.',
    timing2027Zh: '2027 丁未對生肖鼠、日支子者構成「子未相害」，容易在合作細節、售後口碑、睡眠節律或熟人溝通上出現「說者無心、聽者有意」的暗耗；7 月底木星入處女後最適合做精細流程排查。',
    timing2027En: 'Rat zodiac and Zi Day-Branch charts experience Zi-Wei Harm in 2027—flagging quiet leaks in handoffs, communication, or sleep until refined under H2 Jupiter in Virgo.',
    actionPlaybookZh: '每月底做一次 20 分鐘「暗耗清單審計」：把反覆出錯的對接環節寫成檢核表，並用清晰的邊界取代隱忍猜測。',
    actionPlaybookEn: 'Run a 20-minute monthly friction audit—turn recurring handoff glitches into checklists and replace silent resentment with explicit boundaries.',
    pitfallGuardZh: '切忌因小摩擦積怨不說最後突然爆發，也忌輕信未經核實的口頭傳話。',
    pitfallGuardEn: 'Never bottle up minor misalignments until they boil over, and verify third-party rumors directly at the source.',
    peakWindowZh: '2027 年 4 月流程校準期與 8–9 月處女座精修升級期',
    peakWindowEn: 'April workflow tune-up and Aug–Sept 2027 Virgo precision upgrade window',
  },
];

export function getAspectEastWestGuide(slug: string): AspectEastWestGuide | undefined {
  return ASPECT_EAST_WEST_GUIDES.find((g) => g.slug === slug);
}
