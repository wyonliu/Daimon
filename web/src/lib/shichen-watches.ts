export interface ShichenWatch {
  id: string;
  zh: string;
  en: string;
  span: string;
  repHour: number;
  hours: [number, number];
  auraZh: string;
  auraEn: string;
}

export const MONTHS_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export const SHICHEN_WATCHES: ShichenWatch[] = [
  { id: 'zi', zh: '子時', en: 'Zi · Midnight', span: '23:00–00:59', repHour: 0, hours: [23, 0], auraZh: '夜水初生 · 外靜內敏，擅在無人處看穿全局', auraEn: 'Deep midnight water — still on the surface, radar-sharp in silence' },
  { id: 'chou', zh: '丑時', en: 'Chou · Late Night', span: '01:00–02:59', repHour: 2, hours: [1, 2], auraZh: '寒土蓄藏 · 韌性極強，越在逆境越沉得住氣', auraEn: 'Tempered winter earth — quiet endurance that outlasts louder rivals' },
  { id: 'yin', zh: '寅時', en: 'Yin · Pre-Dawn', span: '03:00–04:59', repHour: 4, hours: [3, 4], auraZh: '破曉蒼木 · 骨子裡有開疆破局的孤勇與先機感', auraEn: 'First-light timber — built to initiate, allergic to stagnation' },
  { id: 'mao', zh: '卯時', en: 'Mao · Sunrise', span: '05:00–06:59', repHour: 6, hours: [5, 6], auraZh: '晨露柔木 · 審美與分寸感極佳，柔中帶骨', auraEn: 'Dawn willow — refined aesthetic instinct backed by quiet steel' },
  { id: 'chen', zh: '辰時', en: 'Chen · Morning', span: '07:00–08:59', repHour: 8, hours: [7, 8], auraZh: '春澤濕土 · 善於整合格局，能容人亦能定規矩', auraEn: 'Spring reservoir — architectural mind that holds complex moving parts' },
  { id: 'si', zh: '巳時', en: 'Si · Forenoon', span: '09:00–10:59', repHour: 10, hours: [9, 10], auraZh: '騰蛇暖火 · 思維鋒利、洞察人心，出牌極講時機', auraEn: 'Focused morning flame — strategic warmth with surgical timing' },
  { id: 'wu', zh: '午時', en: 'Wu · High Noon', span: '11:00–12:59', repHour: 12, hours: [11, 12], auraZh: '日正純火 · 光明磊落、感染力強，最忌委曲求全', auraEn: 'Zenith sun — magnetic presence that wilts in half-hearted rooms' },
  { id: 'wei', zh: '未時', en: 'Wei · Afternoon', span: '13:00–14:59', repHour: 14, hours: [13, 14], auraZh: '暖園燥土 · 溫厚細膩卻有暗線野心，重實質兌現', auraEn: 'Sun-warmed orchard — gracious exterior guarding high inner standards' },
  { id: 'shen', zh: '申時', en: 'Shen · Late Day', span: '15:00–16:59', repHour: 16, hours: [15, 16], auraZh: '鍛劍剛金 · 決斷快、邏輯冷峻，天生的問題終結者', auraEn: 'Forged blade — crisp execution that cuts straight through fog' },
  { id: 'you', zh: '酉時', en: 'You · Sunset', span: '17:00–18:59', repHour: 18, hours: [17, 18], auraZh: '雕琢珠金 · 極致挑剔的品味控，對虛假零容忍', auraEn: 'Cut-jewel precision — exacting taste with zero patience for pretense' },
  { id: 'xu', zh: '戌時', en: 'Xu · Dusk', span: '19:00–20:59', repHour: 20, hours: [19, 20], auraZh: '暮山火庫 · 邊界感極強，對認定之人護短到底', auraEn: 'Ember mountain — fierce loyalty behind an unshakeable perimeter' },
  { id: 'hai', zh: '亥時', en: 'Hai · Nightfall', span: '21:00–22:59', repHour: 22, hours: [21, 22], auraZh: '江海歸藏 · 共情深邃而通透，直覺在入夜後最準', auraEn: 'Oceanic nightfall — philosophical depth whose clearest sight wakes at dusk' },
];
